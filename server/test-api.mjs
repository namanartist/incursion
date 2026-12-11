import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './index.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_FILE = path.join(__dirname, 'data', 'store.json');

async function runTests() {
  let previousStore = null;
  try {
    previousStore = await fs.readFile(DB_FILE, 'utf8');
  } catch {
    previousStore = null;
  }

  const app = createApp();
  const server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${addr.port}`;
  const adminPass = process.env.ADMIN_PASSCODE || 'DOOMSDAY-ADMIN';

  try {
    // 1. Health check
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.ok, true);

    // 2. Unauthorized admin check
    const unauthRes = await fetch(`${baseUrl}/api/registrations`);
    assert.equal(unauthRes.status, 401);

    // 3. Submit Registration
    const regRes = await fetch(`${baseUrl}/api/registrations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        registrationType: 'team',
        teamName: 'Chronos Forge',
        trackId: 'trk-ai',
        leadName: 'Victor Test',
        leadEmail: 'victor@example.com',
        institution: 'Latveria Institute',
        experienceLevel: 'Advanced',
        members: [{ name: 'Reed Lab', email: 'reed@example.com', role: 'Shaders', institution: 'Latveria Institute' }],
      }),
    });
    assert.equal(regRes.status, 201);
    const regJson = await regRes.json();
    assert.equal(regJson.ok, true);
    assert.match(regJson.registration.confirmationCode, /^INC-[A-F0-9]{6}$/);

    const createdId = regJson.registration.id;

    // 4. Verify Admin list & status update
    const listRes = await fetch(`${baseUrl}/api/registrations`, {
      headers: { 'x-admin-passcode': adminPass },
    });
    assert.equal(listRes.status, 200);
    const listJson = await listRes.json();
    assert.ok(listJson.registrations.some((r) => r.id === createdId));

    const patchRes = await fetch(`${baseUrl}/api/registrations/${createdId}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        'x-admin-passcode': adminPass,
      },
      body: JSON.stringify({ status: 'Waitlisted' }),
    });
    assert.equal(patchRes.status, 200);

    // 5. Contact submission
    const contactRes = await fetch(`${baseUrl}/api/contacts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test Builder',
        email: 'builder@example.com',
        subject: 'Track Question',
        message: 'Testing encrypted relay.',
      }),
    });
    assert.equal(contactRes.status, 201);

    // 6. Delete created registration
    const delRes = await fetch(`${baseUrl}/api/registrations/${createdId}`, {
      method: 'DELETE',
      headers: { 'x-admin-passcode': adminPass },
    });
    assert.equal(delRes.status, 200);

    console.log('ALL API INTEGRATION CHECKS PASSED');
  } finally {
    await new Promise((resolve) => server.close(resolve));
    if (previousStore !== null) {
      await fs.writeFile(DB_FILE, previousStore, 'utf8');
    } else {
      await fs.rm(DB_FILE, { force: true });
    }
  }
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
