// Folio bot's brain on Vercel. GET tells the page whether Claude is switched on; POST answers a question.
// It stays off until ANTHROPIC_API_KEY is added in the Vercel project settings, and the page then
// uses its scripted answers instead.
const Anthropic = require('@anthropic-ai/sdk');
const SYSTEM = require('./_profile');

const MODEL = process.env.CHAT_MODEL || 'claude-opus-5-5';
// Server-side refusal fallback is offered on these models; Haiku has none.
const FALLBACKS = /^claude-(opus-5|fable-5|sonnet-5-5)/.test(MODEL);

const MAX_TURNS = 9;          // last 4 exchanges plus the new question
const MAX_CHARS = 600;        // per message
const LIMIT = 15;             // questions per visitor
const WINDOW = 10 * 60 * 1000;  // per 10 minutes (per warm instance, best effort)
const hits = new Map();

const ipOf = (req) => String(req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || req.socket?.remoteAddress || '').split(',')[0].trim();
const limited = (ip) => {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < WINDOW);
  list.push(now); hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > LIMIT;
};

// Keep only well-formed, alternating text turns that start and end with the visitor.
function clean(raw) {
  if (!Array.isArray(raw)) return null;
  const out = [];
  for (const m of raw.slice(-MAX_TURNS)) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant') || typeof m.content !== 'string') continue;
    const content = m.content.trim().slice(0, MAX_CHARS);
    if (!content) continue;
    if (out.length && out[out.length - 1].role === m.role) out[out.length - 1].content = content;
    else out.push({ role: m.role, content });
  }
  while (out.length && out[0].role !== 'user') out.shift();
  return out.length && out[out.length - 1].role === 'user' ? out : null;
}

let client = null;

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const on = !!process.env.ANTHROPIC_API_KEY;

  if (req.method === 'GET') return res.status(200).json({ ai: on });
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });
  if (!on) return res.status(503).json({ error: 'off' });

  // Only this site's own pages may ask. Browsers always send Origin on a POST, so a missing one means a script, not a visitor.
  const origin = req.headers.origin, host = req.headers.host;
  const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host || '');
  if (!origin || (origin !== `https://${host}` && !(local && origin === `http://${host}`))) return res.status(403).json({ error: 'origin' });
  if (limited(ipOf(req))) return res.status(429).json({ error: 'slow down' });

  let body = req.body;
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch { body = null; } }
  const messages = clean(body?.messages);
  if (!messages) return res.status(400).json({ error: 'messages' });

  client ||= new Anthropic({ maxRetries: 1, timeout: 20_000 });
  try {
    const params = {
      model: MODEL,
      max_tokens: 1024,
      output_config: { effort: 'low' },
      system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
      messages,
    };
    const msg = FALLBACKS
      ? await client.beta.messages.create({ ...params, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' })
      : await client.messages.create(params);

    if (msg.stop_reason === 'refusal') return res.status(200).json({ reply: null });
    const reply = msg.content.filter((b) => b.type === 'text').map((b) => b.text).join('').trim();
    if (!reply || msg.stop_reason === 'max_tokens') return res.status(200).json({ reply: null });
    return res.status(200).json({ reply });
  } catch (err) {
    if (err instanceof Anthropic.RateLimitError) console.warn('chat: rate limited');
    else if (err instanceof Anthropic.AuthenticationError) console.error('chat: the API key was rejected');
    else if (err instanceof Anthropic.APIError) console.error(`chat: API error ${err.status}`, err.message);
    else console.error('chat: request failed', err?.message);
    return res.status(502).json({ reply: null });
  }
};
