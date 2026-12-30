import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import JavaScriptObfuscator from 'javascript-obfuscator';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '..', 'dist');
const assetsDir = path.join(distDir, 'assets');

function removeSourceMaps(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) removeSourceMaps(full);
    else if (entry.name.endsWith('.map')) {
      fs.unlinkSync(full);
      console.log(`Removed sourcemap: ${entry.name}`);
    }
  }
}

function obfuscateAssets() {
  removeSourceMaps(distDir);
  if (!fs.existsSync(assetsDir)) {
    console.log('No dist/assets directory found; skipping obfuscation.');
    return;
  }

  // Only obfuscate our game code bundles — keep vendor (React, Firebase, PeerJS) untouched for reliability & speed
  const jsFiles = fs
    .readdirSync(assetsDir)
    .filter((f) => f.endsWith('.js') && !f.startsWith('vendor-') && f !== 'vendor.js');

  for (const file of jsFiles) {
    const fullPath = path.join(assetsDir, file);
    const code = fs.readFileSync(fullPath, 'utf8');
    console.log(`Obfuscating game bundle ${file} (${(code.length / 1024).toFixed(1)} KB)...`);

    const obfuscated = JavaScriptObfuscator.obfuscate(code, {
      compact: true,
      controlFlowFlattening: false,
      deadCodeInjection: false,
      debugProtection: false,
      disableConsoleOutput: false,
      identifierNamesGenerator: 'hexadecimal',
      log: false,
      numbersToExpressions: false,
      renameGlobals: false,
      selfDefending: false,
      simplify: true,
      splitStrings: false,
      stringArray: true,
      stringArrayCallsTransform: true,
      stringArrayEncoding: ['base64'],
      stringArrayIndexShift: true,
      stringArrayRotate: true,
      stringArrayShuffle: true,
      stringArrayThreshold: 0.5,
      transformObjectKeys: false,
      unicodeEscapeSequence: false,
      sourceMap: false,
    }).getObfuscatedCode();

    fs.writeFileSync(fullPath, obfuscated, 'utf8');
    console.log(`Done ${file} (${(obfuscated.length / 1024).toFixed(1)} KB)`);
  }
}

obfuscateAssets();
