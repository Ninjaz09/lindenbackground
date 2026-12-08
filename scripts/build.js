import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');

// 1. Verify JavaScript syntax
for (const relFile of ['server.js', 'api/contact.js', 'api/cv-download.js', 'api/_cv-generator.js', 'portfolio.js']) {
  execSync(`node --check "${path.join(ROOT, relFile)}"`, { stdio: 'inherit' });
}

// 2. Clean and recreate dist/
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

// 3. Copy only public web files into dist/
const PUBLIC_FILES = [
  'index.html',
  'solutions.html',
  'platforms.html',
  'portfolio.css',
  'portfolio.js',
  'ATV.jpg',
  'CV_Picture.jpg',
  'DR.jpg',
  'FC.jpg',
  'LS.jpg',
  'MSR.jpg',
  'NNS.jpg',
  'Picture.jpg',
  'CI.pdf',
  'IJ.docx'
];

for (const file of PUBLIC_FILES) {
  const src = path.join(ROOT, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(DIST, file));
  }
}

// 4. Copy public/assets -> dist/assets
const publicAssetsDir = path.join(ROOT, 'public', 'assets');
if (fs.existsSync(publicAssetsDir)) {
  fs.cpSync(publicAssetsDir, path.join(DIST, 'assets'), { recursive: true });
}

console.log('Build output prepared in dist/');
