import express from 'express';
import cors from 'cors';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'store.json');
const DIST_DIR = path.resolve(__dirname, '..', 'dist');

const PORT = Number(process.env.PORT || 8787);
const ADMIN_PASSCODE = process.env.ADMIN_PASSCODE || 'DOOMSDAY-ADMIN';

const INITIAL_STORE = {
  config: null,
  registrations: [],
  contacts: [],
};

async function ensureStore() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(DB_FILE, 'utf8');
    return JSON.parse(raw);
  } catch {
    await fs.writeFile(DB_FILE, JSON.stringify(INITIAL_STORE, null, 2), 'utf8');
    return structuredClone(INITIAL_STORE);
  }
}

async function writeStore(store) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DB_FILE, JSON.stringify(store, null, 2), 'utf8');
}

function makeConfirmationCode() {
  const token = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `INC-${token}`;
}

function requireAdmin(req, res, next) {
  const header = req.headers['x-admin-passcode'];
  if (typeof header === 'string' && header === ADMIN_PASSCODE) {
    next();
    return;
  }
  res.status(401).json({ error: 'Unauthorized: invalid admin passcode.' });
}

export function createApp() {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', async (_req, res) => {
    const store = await ensureStore();
    res.json({
      ok: true,
      service: 'incursion-api',
      registrationsCount: store.registrations.length,
      contactsCount: store.contacts.length,
      hasCustomConfig: Boolean(store.config),
    });
  });

  app.get('/api/config', async (_req, res) => {
    const store = await ensureStore();
    res.json({ config: store.config });
  });

  app.put('/api/config', requireAdmin, async (req, res) => {
    const { config } = req.body || {};
    if (!config || typeof config !== 'object') {
      res.status(400).json({ error: 'Invalid config payload.' });
      return;
    }
    const store = await ensureStore();
    store.config = config;
    await writeStore(store);
    res.json({ ok: true, config: store.config });
  });

  app.post('/api/admin/verify', (req, res) => {
    const { passcode } = req.body || {};
    if (passcode === ADMIN_PASSCODE) {
      res.json({ ok: true });
      return;
    }
    res.status(401).json({ ok: false, error: 'Invalid command passcode.' });
  });

  app.get('/api/registrations', requireAdmin, async (_req, res) => {
    const store = await ensureStore();
    res.json({ registrations: store.registrations });
  });

  app.post('/api/registrations', async (req, res) => {
    const payload = req.body || {};
    if (!payload.leadName || !payload.leadEmail || !payload.trackId) {
      res.status(400).json({
        error: 'leadName, leadEmail, and trackId are required fields.',
      });
      return;
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(String(payload.leadEmail))) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }

    const store = await ensureStore();
    const record = {
      id: crypto.randomUUID(),
      confirmationCode: makeConfirmationCode(),
      createdAt: new Date().toISOString(),
      registrationType: payload.registrationType === 'team' ? 'team' : 'individual',
      teamName: String(payload.teamName || '').trim() || `${payload.leadName}'s Unit`,
      trackId: String(payload.trackId),
      leadName: String(payload.leadName).trim(),
      leadEmail: String(payload.leadEmail).trim().toLowerCase(),
      leadPhone: String(payload.leadPhone || '').trim(),
      institution: String(payload.institution || '').trim(),
      experienceLevel: ['Beginner', 'Intermediate', 'Advanced'].includes(
        payload.experienceLevel
      )
        ? payload.experienceLevel
        : 'Intermediate',
      cityOrTimezone: String(payload.cityOrTimezone || '').trim(),
      githubOrPortfolio: String(payload.githubOrPortfolio || '').trim(),
      projectConcept: String(payload.projectConcept || '').trim(),
      lookingForTeammates: Boolean(payload.lookingForTeammates),
      members: Array.isArray(payload.members) ? payload.members.slice(0, 3) : [],
      status: 'Confirmed',
    };

    store.registrations.unshift(record);
    await writeStore(store);
    res.status(201).json({ ok: true, registration: record });
  });

  app.patch('/api/registrations/:id', requireAdmin, async (req, res) => {
    const { id } = req.params;
    const { status } = req.body || {};
    if (!['Confirmed', 'Pending Review', 'Waitlisted'].includes(status)) {
      res.status(400).json({ error: 'Invalid status value.' });
      return;
    }
    const store = await ensureStore();
    const idx = store.registrations.findIndex((r) => r.id === id);
    if (idx === -1) {
      res.status(404).json({ error: 'Registration not found.' });
      return;
    }
    store.registrations[idx].status = status;
    await writeStore(store);
    res.json({ ok: true, registration: store.registrations[idx] });
  });

  app.delete('/api/registrations/:id', requireAdmin, async (req, res) => {
    const { id } = req.params;
    const store = await ensureStore();
    const before = store.registrations.length;
    store.registrations = store.registrations.filter((r) => r.id !== id);
    if (store.registrations.length === before) {
      res.status(404).json({ error: 'Registration not found.' });
      return;
    }
    await writeStore(store);
    res.json({ ok: true });
  });

  app.get('/api/contacts', requireAdmin, async (_req, res) => {
    const store = await ensureStore();
    res.json({ contacts: store.contacts });
  });

  app.post('/api/contacts', async (req, res) => {
    const payload = req.body || {};
    if (!payload.name || !payload.email || !payload.message) {
      res.status(400).json({ error: 'name, email, and message are required.' });
      return;
    }
    const store = await ensureStore();
    const contact = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      name: String(payload.name).trim(),
      email: String(payload.email).trim(),
      subject: String(payload.subject || 'General Inquiry').trim(),
      message: String(payload.message).trim(),
    };
    store.contacts.unshift(contact);
    await writeStore(store);
    res.status(201).json({ ok: true, contact });
  });

  // Serve built frontend in production if dist exists
  app.use(express.static(DIST_DIR));
  app.get('*', async (req, res, next) => {
    if (req.path.startsWith('/api')) {
      next();
      return;
    }
    try {
      const indexFile = path.join(DIST_DIR, 'index.html');
      await fs.access(indexFile);
      res.sendFile(indexFile);
    } catch {
      res.status(404).json({ error: 'Frontend build not found. Run npm run build first.' });
    }
  });

  return app;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const app = createApp();
  app.listen(PORT, () => {
    console.log(`[INCURSION API] Listening on http://localhost:${PORT}`);
  });
}
