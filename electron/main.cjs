const { app, BrowserWindow, Menu, ipcMain, session, shell } = require('electron');
const crypto = require('crypto');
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
  'youtube.com',
  'localhost',
  '127.0.0.1',
];

const AUTH_TTL_MS = 5 * 60 * 1000;
const MAX_AUTH_BODY_BYTES = 64 * 1024;

let mainWindow = null;
let localServer = null;
let localPort = 41739;
let pendingAuth = null;

function isAllowedAuthUrl(rawUrl) {
  if (!rawUrl || rawUrl === 'about:blank') return true;
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return false;
    const host = u.hostname.toLowerCase();
    return AUTH_HOST_ALLOWLIST.some((d) => host === d || host.endsWith(`.${d}`));
  } catch {
    return false;
  }
}

function buildCleanChromeUserAgent() {
  const chromeVer = process.versions.chrome || '130.0.0.0';
  return `Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/${chromeVer} Safari/537.36`;
}

function timingSafeMatch(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function clearPendingAuth(payload) {
  if (!pendingAuth) return;
  const current = pendingAuth;
  pendingAuth = null;
  if (current.timer) clearTimeout(current.timer);
  current.resolve(payload);
}

function focusMainWindow() {
  if (!mainWindow) return;
  try {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.show();
    mainWindow.focus();
  } catch {
    // ignore
  }
}

function handleDesktopAuthComplete(req, res, port) {
  const origin = req.headers.origin;
  const allowedOrigins = new Set([`http://localhost:${port}`, `http://127.0.0.1:${port}`]);
  if (origin && !allowedOrigins.has(origin)) {
    res.writeHead(403, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: false, error: 'Forbidden origin' }));
    return;
  }

  let bodyStr = '';
  let aborted = false;
  req.on('data', (chunk) => {
    bodyStr += chunk.toString('utf8');
    if (bodyStr.length > MAX_AUTH_BODY_BYTES) {
      aborted = true;
      res.writeHead(413, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: false, error: 'Payload too large' }));
      req.destroy();
    }
  });

  req.on('end', () => {
    if (aborted) return;
    let payload;
    try {
      payload = JSON.parse(bodyStr || '{}');
    } catch {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: false, error: 'Invalid JSON' }));
      return;
    }

    if (!pendingAuth || Date.now() > pendingAuth.expiresAt) {
      clearPendingAuth({ error: 'Phiên đăng nhập đã hết hạn. Vui lòng thử lại.', code: 'auth/timeout' });
      res.writeHead(409, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: false, error: 'No active sign-in session' }));
      return;
    }

    if (!timingSafeMatch(payload.nonce, pendingAuth.nonce)) {
      res.writeHead(403, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: false, error: 'Invalid nonce' }));
      return;
    }

    const idToken = typeof payload.idToken === 'string' && payload.idToken ? payload.idToken : null;
    const accessToken = typeof payload.accessToken === 'string' && payload.accessToken ? payload.accessToken : null;
    const errMsg = typeof payload.error === 'string' && payload.error ? payload.error : null;
    const errCode = typeof payload.code === 'string' && payload.code ? payload.code : null;

    if (idToken || accessToken) {
      res.writeHead(200, {
        'Content-Type': 'application/json',
        'Cache-Control': 'no-store',
      });
      res.end(JSON.stringify({ ok: true }));
      clearPendingAuth({ idToken, accessToken });
      focusMainWindow();
      return;
    }

    res.writeHead(200, {
      'Content-Type': 'application/json',
      'Cache-Control': 'no-store',
    });
    res.end(JSON.stringify({ ok: true }));
    clearPendingAuth({
      error: errMsg || 'Không nhận được mã xác thực Google.',
      code: errCode || 'auth/missing-credential',
    });
    focusMainWindow();
  });
}

function startLocalServer(distDir) {
  const resolvedRoot = path.resolve(distDir);
  const server = http.createServer((req, res) => {
    const reqUrl = new URL(req.url || '/', 'http://localhost');

    if (req.method === 'POST' && reqUrl.pathname === '/__desktop-auth-complete') {
      handleDesktopAuthComplete(req, res, localPort);
      return;
    }

    let relPath;
    try {
      relPath = decodeURIComponent(reqUrl.pathname);
    } catch {
      res.writeHead(400);
      res.end('Bad Request');
      return;
    }

    if (relPath === '/' || relPath === '') relPath = '/index.html';

    let filePath = path.resolve(resolvedRoot, '.' + relPath);
    if (filePath !== resolvedRoot && !filePath.startsWith(resolvedRoot + path.sep)) {
      res.writeHead(403);
      res.end('Forbidden');
      return;
    }

    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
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

  return new Promise((resolve) => {
    server.once('error', () => {
      server.listen(0, 'localhost', () => {
        const addr = server.address();
        localPort = addr.port;
        resolve({ server, port: addr.port });
      });
    });
    server.listen(41739, 'localhost', () => {
      const addr = server.address();
      localPort = addr.port;
      resolve({ server, port: addr.port });
    });
  });
}

function configureAuthSession(cleanUa) {
  const ses = session.defaultSession;
  ses.setUserAgent(cleanUa);

  ses.webRequest.onBeforeSendHeaders((details, callback) => {
    const headers = { ...details.requestHeaders };
    headers['User-Agent'] = cleanUa;
    callback({ requestHeaders: headers });
  });

  ses.webRequest.onHeadersReceived(
    {
      urls: [
        'https://*.google.com/*',
        'https://*.firebaseapp.com/*',
        'https://*.googleapis.com/*',
      ],
    },
    (details, callback) => {
      const responseHeaders = { ...(details.responseHeaders || {}) };
      for (const key of Object.keys(responseHeaders)) {
        const lk = key.toLowerCase();
        if (lk === 'cross-origin-opener-policy' || lk === 'cross-origin-opener-policy-report-only') {
          delete responseHeaders[key];
        }
      }
      callback({ responseHeaders });
    }
  );
}

function attachHardening(win, isMain, appOrigin, cleanUa) {
  win.setMenuBarVisibility(false);
  win.webContents.setUserAgent(cleanUa);

  win.webContents.on('context-menu', (e) => e.preventDefault());

  win.webContents.on('before-input-event', (event, input) => {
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

  win.webContents.on('devtools-opened', () => {
    win.webContents.closeDevTools();
  });

  win.webContents.on('will-navigate', (event, targetUrl) => {
    if (isMain) {
      if (!targetUrl.startsWith(appOrigin) && !isAllowedAuthUrl(targetUrl)) {
        event.preventDefault();
      }
    } else if (!isAllowedAuthUrl(targetUrl)) {
      event.preventDefault();
    }
  });
}

function registerDesktopAuthIpc() {
  ipcMain.handle('hwf:start-desktop-auth', async () => {
    // Cancel any previous pending login cleanly
    if (pendingAuth) {
      clearPendingAuth({ cancelled: true });
    }

    const nonce = crypto.randomBytes(24).toString('hex');
    const authUrl = `http://localhost:${localPort}/?desktop_auth=${nonce}`;

    const resultPromise = new Promise((resolve) => {
      const timer = setTimeout(() => {
        clearPendingAuth({
          error: 'Hết thời gian chờ đăng nhập Google (5 phút).',
          code: 'auth/timeout',
        });
      }, AUTH_TTL_MS);

      pendingAuth = {
        nonce,
        expiresAt: Date.now() + AUTH_TTL_MS,
        timer,
        resolve,
      };
    });

    try {
      await shell.openExternal(authUrl);
    } catch (err) {
      clearPendingAuth({
        error: err instanceof Error ? err.message : 'Không thể mở trình duyệt mặc định.',
        code: 'auth/browser-open-failed',
      });
    }

    return resultPromise;
  });

  ipcMain.handle('hwf:cancel-desktop-auth', () => {
    clearPendingAuth({ cancelled: true });
  });
}

async function createWindow() {
  Menu.setApplicationMenu(null);

  const cleanUa = buildCleanChromeUserAgent();
  app.userAgentFallback = cleanUa;
  configureAuthSession(cleanUa);

  const distDir = path.join(__dirname, '..', 'dist');
  const { server, port } = await startLocalServer(distDir);
  localServer = server;
  const appOrigin = `http://localhost:${port}`;

  registerDesktopAuthIpc();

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

  attachHardening(mainWindow, true, appOrigin, cleanUa);

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (isAllowedAuthUrl(url)) {
      return {
        action: 'allow',
        overrideBrowserWindowOptions: {
          parent: mainWindow,
          modal: false,
          width: 520,
          height: 680,
          center: true,
          autoHideMenuBar: true,
          title: 'Google Sign-In',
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

  mainWindow.webContents.on('did-create-window', (childWin) => {
    attachHardening(childWin, false, appOrigin, cleanUa);
    childWin.webContents.setWindowOpenHandler(({ url }) => {
      if (isAllowedAuthUrl(url)) return { action: 'allow' };
      return { action: 'deny' };
    });
  });

  await mainWindow.loadURL(appOrigin, { userAgent: cleanUa });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    focusMainWindow();
  });

  app.whenReady().then(createWindow);

  app.on('window-all-closed', () => {
    clearPendingAuth({ cancelled: true });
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
