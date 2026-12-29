// Versleutelt private/stamboom.json, private/verhalen.json en private/plaatsen.json tot data/stamboom.enc.json.
// Gebruik: node scripts/versleutel.mjs
// Het wachtwoord staat in private/wachtwoord.txt. Bestaat dat bestand niet, dan wordt er een gemaakt.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { webcrypto as c, randomInt } from 'node:crypto';
import { gzipSync } from 'node:zlib';

const pad = p => new URL('../' + p, import.meta.url);
const RONDES = 1_000_000;

if (!existsSync(pad('private/wachtwoord.txt'))) {
  // 10 lettergrepen, ongeveer 63 bits, makkelijk over te typen
  const greep = () => 'bdfghjklmnprstvw'[randomInt(16)] + 'aeiou'[randomInt(5)];
  writeFileSync(pad('private/wachtwoord.txt'), Array.from({ length: 5 }, () => greep() + greep()).join('-') + '\n');
}
// Zelfde normalisatie als in js/app.js: hoofdletters, spaties en streepjes maken niet uit
const wachtwoord = readFileSync(pad('private/wachtwoord.txt'), 'utf8').toLowerCase().replace(/[^a-z0-9]/g, '');
if (!wachtwoord) throw new Error('Het wachtwoord is leeg.');
if (wachtwoord.length < 16) console.warn('Let op: dit wachtwoord is kort. Minstens 16 letters of cijfers is veiliger.');

const lees = f => JSON.parse(readFileSync(pad('private/' + f), 'utf8'));
const inhoud = gzipSync(JSON.stringify({ personen: lees('stamboom.json'), plaatsen: lees('plaatsen.json'), ...lees('verhalen.json') }), { level: 9 });

const zout = c.getRandomValues(new Uint8Array(16)), iv = c.getRandomValues(new Uint8Array(12));
const basis = await c.subtle.importKey('raw', new TextEncoder().encode(wachtwoord), 'PBKDF2', false, ['deriveKey']);
const sleutel = await c.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: zout, iterations: RONDES }, basis, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
const data = await c.subtle.encrypt({ name: 'AES-GCM', iv }, sleutel, inhoud);

const b64 = b => Buffer.from(b).toString('base64');
mkdirSync(pad('data/'), { recursive: true });
writeFileSync(pad('data/stamboom.enc.json'), JSON.stringify({ rondes: RONDES, zout: b64(zout), iv: b64(iv), data: b64(data) }));
console.log('data/stamboom.enc.json geschreven,', data.byteLength, 'bytes');
