import crypto from 'crypto';
import { generateProfessionalCvPdf } from './_cv-generator.js';

// Precomputed SHA-256 digest of the configured default download password so no plaintext credential exists in source code.
const DEFAULT_PASSWORD_SHA256 = '9b6557ae694bff96d7e77159afd442b115973f4f9f5096746292dfcea61a531c';
const MAX_FAILED_ATTEMPTS = 12;
const WINDOW_MS = 15 * 60 * 1000;
const attemptStore = new Map();

const sha256Buffer = (value) => crypto.createHash('sha256').update(String(value || ''), 'utf8').digest();

const getClientIp = (req) => {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
};

const parseJsonBody = async (req) => {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return new Promise((resolve) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 8192) {
        resolve({});
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
    req.on('error', () => resolve({}));
  });
};

export async function handleCvDownloadRequest(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed. Password verification via POST required.' });
  }

  const clientIp = getClientIp(req);
  const now = Date.now();
  const record = attemptStore.get(clientIp);
  if (record && now - record.windowStart < WINDOW_MS && record.count >= MAX_FAILED_ATTEMPTS) {
    return res.status(429).json({
      ok: false,
      error: 'Too many failed password attempts. Please wait 15 minutes or request access directly via email.'
    });
  }

  const body = await parseJsonBody(req);
  const submitted = typeof body.password === 'string' ? body.password.trim() : '';

  if (!submitted || submitted.length > 128) {
    return res.status(400).json({ ok: false, error: 'Please enter the CV access password.' });
  }

  const expectedDigest = process.env.CV_DOWNLOAD_PASSWORD
    ? sha256Buffer(process.env.CV_DOWNLOAD_PASSWORD.trim())
    : Buffer.from(DEFAULT_PASSWORD_SHA256, 'hex');

  const submittedDigest = sha256Buffer(submitted);
  const isMatch =
    submittedDigest.length === expectedDigest.length &&
    crypto.timingSafeEqual(submittedDigest, expectedDigest);

  if (!isMatch) {
    if (!record || now - record.windowStart >= WINDOW_MS) {
      attemptStore.set(clientIp, { count: 1, windowStart: now });
    } else {
      record.count += 1;
      attemptStore.set(clientIp, record);
    }
    return res.status(401).json({
      ok: false,
      error: 'Incorrect password. CV download remains locked.'
    });
  }

  attemptStore.delete(clientIp);

  try {
    const pdfBuffer = await generateProfessionalCvPdf();
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="Engr-Linden-Andrei-Macarangcat-CV.pdf"');
    res.setHeader('Content-Length', String(pdfBuffer.length));
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    return res.status(200).send(pdfBuffer);
  } catch (err) {
    console.error('Failed to generate CV PDF:', err?.message || err);
    return res.status(500).json({
      ok: false,
      error: 'Could not generate CV document right now. Please try again.'
    });
  }
}

export default handleCvDownloadRequest;
