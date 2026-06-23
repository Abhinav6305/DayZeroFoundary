const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const { Resend } = require('resend');
const nodemailer = require('nodemailer');
const fs = require('fs/promises');
const { initializeApp } = require('firebase/app');
const {
  getFirestore,
  collection,
  addDoc,
  serverTimestamp,
} = require('firebase/firestore');

const app = express();
app.use(express.json({ limit: '80kb' }));
app.use('/public', express.static(path.join(__dirname, 'public')));

// Serve Vite frontend build (full-stack integration)
const frontendDistPath = path.join(__dirname, '..', 'dist');
app.use(express.static(frontendDistPath));

const DEFAULT_NOTIFY = [];

function isEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value || '');
}

function sanitize(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/<[^>]*>/g, '').trim();
}

function parseCsv(value) {
  return String(value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function configuredEnv(value) {
  const trimmed = String(value || '').trim().replace(/^['"]|['"]$/g, '');
  if (!trimmed) return '';
  if (/your|placeholder|password|change-me|changeme/i.test(trimmed)) return '';
  return trimmed;
}

const NOTIFY = parseCsv(process.env.NOTIFICATION_RECIPIENTS);
const NOTIFICATION_RECIPIENTS = NOTIFY.length ? NOTIFY : DEFAULT_NOTIFY;
const VALID_NOTIFICATION_RECIPIENTS = NOTIFICATION_RECIPIENTS.filter(isEmail);

const allowedOrigins = parseCsv(process.env.ALLOWED_ORIGIN || '*');
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error(`Origin ${origin} is not allowed by CORS`));
  },
}));

const firebaseConfig = {
  apiKey: 'AIzaSyBK1QD1SkHEZkO_XqsklTu0Bcd-Hs3jsq0',
  authDomain: 'dayzerofoundary.firebaseapp.com',
  projectId: 'dayzerofoundary',
  storageBucket: 'dayzerofoundary.firebasestorage.app',
  messagingSenderId: '967500426114',
  appId: '1:967500426114:web:bde2d2209424d86c81fd9b',
  measurementId: 'G-FVS8HYBGZE',
};

const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);
const FIRESTORE_ENABLED = process.env.FIRESTORE_ENABLED === 'true';
const DATA_DIR = path.join(__dirname, 'data');
const SUBMISSIONS_FILE = path.join(DATA_DIR, 'submissions.jsonl');

const RESEND_API_KEY = configuredEnv(process.env.RESEND_API_KEY);
const SMTP_USER = configuredEnv(process.env.SMTP_USER);
const SMTP_PASS = configuredEnv(process.env.SMTP_PASS);
const SMTP_HOST = configuredEnv(process.env.SMTP_HOST) || 'smtp.gmail.com';
const SMTP_PORT = Number(process.env.SMTP_PORT || 465);
const MAIL_FROM = process.env.MAIL_FROM || (SMTP_USER ? `DayZeroFoundry <${SMTP_USER}>` : 'DayZeroFoundry <onboarding@resend.dev>');
const TURNSTILE_SECRET_KEY = process.env.TURNSTILE_SECRET_KEY || '1x0000000000000000000000000000000AA';
const resend = RESEND_API_KEY ? new Resend(RESEND_API_KEY) : null;
const smtpTransport = SMTP_USER && SMTP_PASS
  ? nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
    })
  : null;

const rateLimits = new Map();
const LIMIT_WINDOW_MS = 10 * 60 * 1000;
const MAX_SUBMISSIONS = 5;

function getClientIp(req) {
  return String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '')
    .split(',')[0]
    .trim();
}

function rateLimiter(req, res, next) {
  const ip = getClientIp(req);
  const now = Date.now();
  const entries = rateLimits.get(ip) || [];
  const recentEntries = entries.filter((timestamp) => now - timestamp < LIMIT_WINDOW_MS);

  if (recentEntries.length >= MAX_SUBMISSIONS) {
    return res.status(429).json({ error: 'Too many submissions. Please try again later.' });
  }

  recentEntries.push(now);
  rateLimits.set(ip, recentEntries);
  return next();
}

function genCastId() {
  return `DZ-00-${Math.floor(1 + Math.random() * 9999).toString().padStart(4, '0')}`;
}

async function verifyTurnstile(turnstileToken, ip) {
  if (!TURNSTILE_SECRET_KEY) {
    const error = new Error('TURNSTILE_SECRET_KEY is not configured.');
    error.statusCode = 500;
    throw error;
  }

  const formData = new URLSearchParams();
  formData.append('secret', TURNSTILE_SECRET_KEY);
  formData.append('response', turnstileToken);
  formData.append('remoteip', ip);

  const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: formData,
  });

  if (!verifyRes.ok) {
    const error = new Error('Security check could not be verified. Please try again.');
    error.statusCode = 502;
    throw error;
  }

  const verifyData = await verifyRes.json();
  if (!verifyData.success) {
    const error = new Error('Security check failed. Please try again.');
    error.statusCode = 400;
    error.details = verifyData;
    throw error;
  }
}

async function sendEmail(message) {
  if (smtpTransport) {
    return smtpTransport.sendMail({
      from: message.from,
      to: message.to,
      replyTo: message.replyTo,
      subject: message.subject,
      text: message.text,
    });
  }

  if (!resend) {
    const error = new Error('No email provider is configured. Add SMTP_USER/SMTP_PASS or RESEND_API_KEY.');
    error.statusCode = 500;
    throw error;
  }

  const { data, error } = await resend.emails.send(message);
  if (error) {
    const sendError = new Error(error.message || 'Email provider rejected the message.');
    sendError.statusCode = 502;
    sendError.details = error;
    if (error.message && error.message.includes('You can only send testing emails')) {
      sendError.publicMessage = 'Email provider is still in test mode. Add Gmail SMTP credentials or verify a Resend domain before sending to the configured recipients.';
    }
    throw sendError;
  }

  return data;
}

function validateNotificationSetup() {
  if (!VALID_NOTIFICATION_RECIPIENTS.length) {
    const error = new Error('No valid notification recipients are configured.');
    error.statusCode = 500;
    throw error;
  }
}

async function saveSubmission(submission) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.appendFile(SUBMISSIONS_FILE, `${JSON.stringify(submission)}\n`, 'utf8');

  if (FIRESTORE_ENABLED) {
    await addDoc(collection(db, 'submissions'), {
      ...submission,
      createdAt: serverTimestamp(),
    });
  }
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'dayzerofoundry-api',
    mailConfigured: Boolean(smtpTransport || resend),
    mailProvider: smtpTransport ? 'smtp' : (resend ? 'resend' : 'none'),
    recipientCount: VALID_NOTIFICATION_RECIPIENTS.length,
    turnstileConfigured: Boolean(TURNSTILE_SECRET_KEY),
    storage: FIRESTORE_ENABLED ? 'local-jsonl+firestore' : 'local-jsonl',
  });
});

app.post('/api/intake', rateLimiter, async (req, res) => {
  try {
    validateNotificationSetup();

    const {
      name,
      email,
      role = '',
      affiliation = '',
      company = '',
      category = '',
      idea,
      affiliation_url,
      turnstileToken,
    } = req.body || {};

    const ip = getClientIp(req);

    if (affiliation_url) {
      console.log(`[Spam Blocked] Honeypot triggered by IP: ${ip}`);
      return res.json({ ok: true, castId: genCastId() });
    }

    if (!name || !email || !idea || !turnstileToken) {
      return res.status(400).json({
        error: 'Name, email, idea, and security token are required.',
      });
    }

    await verifyTurnstile(turnstileToken, ip);

    const sanitizedName = sanitize(name);
    const sanitizedEmail = sanitize(email).toLowerCase();
    const sanitizedRole = sanitize(role);
    const sanitizedAffiliation = sanitize(affiliation || company);
    const sanitizedCategory = sanitize(category);
    const sanitizedIdea = sanitize(idea);

    if (sanitizedName.length > 120) {
      return res.status(400).json({ error: 'Name must be 120 characters or less.' });
    }
    if (sanitizedEmail.length > 200 || !isEmail(sanitizedEmail)) {
      return res.status(400).json({ error: 'Please provide a valid email under 200 characters.' });
    }
    if (sanitizedRole.length > 200) {
      return res.status(400).json({ error: 'Role must be 200 characters or less.' });
    }
    if (sanitizedAffiliation.length > 200) {
      return res.status(400).json({ error: 'Organisation must be 200 characters or less.' });
    }
    if (sanitizedCategory.length > 200) {
      return res.status(400).json({ error: 'Category must be 200 characters or less.' });
    }
    if (sanitizedIdea.length < 20) {
      return res.status(400).json({ error: 'Your idea must be at least 20 characters.' });
    }
    if (sanitizedIdea.length > 4000) {
      return res.status(400).json({ error: 'Your idea must be 4000 characters or less.' });
    }

    const castId = genCastId();
    const submission = {
      name: sanitizedName,
      email: sanitizedEmail,
      role: sanitizedRole,
      affiliation: sanitizedAffiliation,
      category: sanitizedCategory,
      idea: sanitizedIdea,
      castId,
      ip,
      createdAt: new Date().toISOString(),
    };

    saveSubmission(submission)
      .then(() => {
        console.log(`[Storage Success] Submission saved for Cast: ${castId}`);
      })
      .catch((error) => {
        console.error(`[Storage Error] Failed to save Cast ${castId}:`, error);
      });

    try {
      await sendEmail({
        from: MAIL_FROM,
        replyTo: sanitizedEmail,
        to: VALID_NOTIFICATION_RECIPIENTS,
        subject: `New idea - ${sanitizedName} (${castId})`,
        text:
`New DayZeroFoundry intake

Cast ID      : ${castId}
Name         : ${sanitizedName}
Email        : ${sanitizedEmail}
Role         : ${sanitizedRole || 'Not provided'}
Organisation : ${sanitizedAffiliation || 'Not provided'}
Category     : ${sanitizedCategory || 'Not provided'}
IP           : ${ip || 'Not available'}

Idea
----
${sanitizedIdea}
`,
      });
    } catch (err) {
      console.warn('[Email Warning] Failed to send admin notification:', err.message);
    }

    sendEmail({
      from: MAIL_FROM,
      to: [sanitizedEmail],
      subject: `We received your idea (${castId})`,
      text:
`Hi ${sanitizedName},

We have received your idea for DayZeroFoundry.

Your reference ID is: ${castId}

Our team will review it and get back to you soon at this email address.

DayZeroFoundry / Veixon
https://www.veixon.com
`,
    })
      .then((data) => console.log('Submitter confirmation sent:', data))
      .catch((error) => console.error('Submitter confirmation send error:', error.message));

    return res.json({ ok: true, castId, id: castId });
  } catch (error) {
    const status = error.statusCode || 500;
    console.error('Intake error:', error.details || error);
    return res.status(status).json({
      error: error.publicMessage || (
        status >= 500
          ? 'We could not file your idea right now. Please try again shortly.'
          : error.message
      ),
    });
  }
});

// Catch-all to serve the frontend index.html for SPA routing
app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'API route not found' });
  }
  res.sendFile(path.join(frontendDistPath, 'index.html'));
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`DayZeroFoundry API listening on http://127.0.0.1:${PORT}`);
});
