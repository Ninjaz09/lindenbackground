import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { handleContactRequest } from './api/contact.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '32kb' }));

app.use((req, res, next) => {
  const blocked = [
    '/server.js',
    '/package.json',
    '/package-lock.json',
    '/metadata.json',
    '/vercel.json',
    '/.env',
    '/.env.example',
    '/api/contact.js'
  ];
  if (blocked.includes(req.path)) {
    return res.status(404).send('Not found');
  }
  next();
});

app.post('/api/contact', handleContactRequest);

app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(__dirname));

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get(['/solutions', '/solutions/'], (_req, res) => {
  res.sendFile(path.join(__dirname, 'solutions.html'));
});

app.get(['/platforms', '/platforms/'], (_req, res) => {
  res.sendFile(path.join(__dirname, 'platforms.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://0.0.0.0:${PORT}`);
});
