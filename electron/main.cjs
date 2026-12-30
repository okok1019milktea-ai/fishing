const { app, BrowserWindow, Menu } = require('electron');
const http = require('http');
const fs = require('fs');
const path = require('path');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
};

const AUTH_HOST_ALLOWLIST = [
  'accounts.google.com',
  'firebaseapp.com',
  'google.com',
  'googleapis.com',
  'gstatic.com',
  'googleusercontent.com',
  'localhost',
  '127.0.0.1',
];

function isAllowedAuthUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return false;
    const host = u.hostname.toLowerCase();
    return AUTH_HOST_ALLOWLIST.some((d) => host === d || host.endsWith(`.${d}`));
  } catch {
    return false;
  }
}

function startLocalServer(distDir) {
  const resolvedRoot = path.resolve(distDir);
  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url || '/', 'http://localhost');
    let relPath = decodeURIComponent(reqUrl.pathname);
    if (relPath === '/' || relPath === '') relPath = '/index.html';

    let filePath = path.resolve(resolvedRoot, '.' + relPath);
    if (filePath !== resolvedRoot && !filePath.startsWith(resolvedRoot + path.sep)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      // SPA fallback
      filePath = path.join(resolvedRoot, 'index.html');
    }

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404);
        res.end('Not found');
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, {
        'Content-Type': MIME[ext] || 'application/octet-stream',
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'no-store',
      });
      res.end(data);
    });
  });

  return new Promise((resolve, reject) => {
    server.once('error', () => {
      server.listen(0, '127.0.0.1', () => {
        const addr = server.address();
        resolve({ server, port: addr.port });
      });
    });
    server.listen(41739, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

let mainWindow = null;
let localServer = null;

async function createWindow() {
  Menu.setApplicationMenu(null);

  const distDir = path.join(__dirname, '..', 'dist');
  const { server, port } = await startLocalServer(distDir);
  localServer = server;
  const appOrigin = `http://localhost:${port}`;

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 760,
    minWidth: 960,
    minHeight: 600,
    title: 'Heavyweight Fishing',
    backgroundColor: '#1C1610',
    autoHideMenuBar: true,
    icon: path.join(distDir, 'pwa-512x512.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      devTools: false,
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      spellcheck: false,
    },
  });

  // Harden: block context menu (right-click Inspect)
  mainWindow.webContents.on('context-menu', (e) => {
    e.preventDefault();
  });

  // Harden: block inspection/reload/source shortcuts
  mainWindow.webContents.on('before-input-event', (event, input) => {
    const key = (input.key || '').toLowerCase();
    const ctrlOrCmd = input.control || input.meta;
    if (
      key === 'f12' ||
      key === 'f5' ||
      (ctrlOrCmd && input.shift && (key === 'i' || key === 'j' || key === 'c')) ||
      (ctrlOrCmd && (key === 'u' || key === 'r'))
    ) {
      event.preventDefault();
    }
  });

  mainWindow.webContents.on('devtools-opened', () => {
    mainWindow.webContents.closeDevTools();
  });

  // Restrict main frame navigation to our own localhost origin
  mainWindow.webContents.on('will-navigate', (event, targetUrl) => {
    if (!targetUrl.startsWith(appOrigin) && !isAllowedAuthUrl(targetUrl)) {
      event.preventDefault();
    }
  });

  // Only allow Firebase / Google Sign-In OAuth popups
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (isAllowedAuthUrl(url)) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          autoHideMenuBar: true,
          webPreferences: {
            devTools: false,
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: true,
          },
        },
      };
    }
    return { action: 'deny' };
  });

  await mainWindow.loadURL(appOrigin);

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(createWindow);

  app.on('window-all-closed', () => {
    if (localServer) {
      try {
        if (typeof localServer.closeAllConnections === 'function') {
          localServer.closeAllConnections();
        }
        localServer.close();
      } catch {
        // ignore
      }
      localServer = null;
    }
    app.quit();
  });
}
