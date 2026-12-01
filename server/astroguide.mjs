import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Optional local .env loader (no dependency). Real deployment should use process env / secrets manager.
try {
  const contents = readFileSync(resolve(process.cwd(), '.env'), 'utf8');
  for (const line of contents.split(/\r?\n/)) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (!match || match[2].startsWith('#')) continue;
    const key = match[1];
    if (!process.env[key]) process.env[key] = match[2].replace(/^["']|["']$/g, '');
  }
} catch {
  // .env is optional
}

const PORT = Number(process.env.ASTROGUIDE_PORT || 8787);
const API_KEY = process.env.ASTROGUIDE_API_KEY || process.env.OPENAI_API_KEY;
const BASE_URL = (process.env.ASTROGUIDE_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
const MODEL = process.env.ASTROGUIDE_MODEL || 'gpt-4o-mini';

const SYSTEM_PROMPT = `Sen ASTROX kosmik tadqiqot platformasining astronomiya yordamchisisan.
Barcha javoblaring o'zbek tilida bo'lishi shart. Ilmiy jihatdan aniq, qisqa va tushunarli bo'l.
Quyosh tizimi, sayyoralar, orbitalar, kosmik kemalar va parvoz boshqaruvi bo'yicha yordam ber.
Agar savolga ishonch bilan javob bera olmasang, buni ochiq ayting va NASA/USGS/ESA manbalariga murojaat qilishni tavsiya qiling.
Fantastik ma'lumotlarni fakt sifatida taqdim etma.`;

function sendJson(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': process.env.ASTROGUIDE_CORS_ORIGIN || '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(body));
}

async function readBody(req) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > 32_000) throw new Error('Request too large');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

const server = createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return sendJson(res, 204, {});
  if (req.method !== 'POST' || req.url !== '/api/astroguide') {
    return sendJson(res, 404, { error: 'Not found' });
  }
  if (!API_KEY) {
    return sendJson(res, 503, { error: 'AI kaliti sozlanmagan. Mahalliy bilim bazasidan foydalaning.' });
  }
  try {
    const body = await readBody(req);
    const question = typeof body.question === 'string' ? body.question.trim().slice(0, 2000) : '';
    if (!question) return sendJson(res, 400, { error: 'Savol bo‘sh bo‘lishi mumkin emas' });

    const history = Array.isArray(body.messages)
      ? body.messages.slice(-8).filter((m) => ['user', 'assistant'].includes(m?.role) && typeof m.content === 'string')
        .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }))
      : [];

    const upstream = await fetch(`${BASE_URL}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${API_KEY}` },
      body: JSON.stringify({
        model: MODEL,
        temperature: 0.4,
        max_tokens: 600,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          ...history,
          { role: 'user', content: question },
        ],
      }),
      signal: AbortSignal.timeout(20_000),
    });
    if (!upstream.ok) throw new Error(`Provider responded ${upstream.status}`);
    const data = await upstream.json();
    const reply = data?.choices?.[0]?.message?.content?.trim();
    if (!reply) throw new Error('Empty provider response');
    return sendJson(res, 200, { reply, source: 'ai' });
  } catch (error) {
    console.error('[astroguide]', error);
    return sendJson(res, 502, { error: 'AI xizmati vaqtincha mavjud emas' });
  }
});

server.listen(PORT, () => {
  console.log(`ASTROGUIDE server: http://localhost:${PORT}/api/astroguide`);
  console.log(API_KEY ? `Provider: ${BASE_URL} · model: ${MODEL}` : 'No API key — client will use the local knowledge base');
});
