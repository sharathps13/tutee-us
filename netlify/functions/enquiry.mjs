// /api/enquiry — receives the landing page's lead form and forwards it to the Tutee Connect Apps Script
// (Google Sheet "USA Leads" + email to business@tuteeconnect.com). The Apps Script URL and the USA token live
// only in Netlify environment variables, never in the browser:
//   APPS_SCRIPT_URL    the Apps Script Web app URL (ends in /exec)
//   APPS_SCRIPT_TOKEN  the same value saved by setUSAToken() in the Apps Script
const COUNTRY = 'USA';
const LEAD_SOURCE = 'USA Landing Page';
const MAX_BODY = 20000;

const UPSTREAM_TIMEOUT_MS = 9000;   // keeps the visitor's wait short (Netlify allows synchronous functions up to 60 s)

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
const clean = (v, n = 300) => String(v == null ? '' : v).replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);

/** A browser on another site cannot forge Origin, so a foreign Origin is refused.
 * Requests without one (some privacy tools strip it) are still accepted, and the
 * per-IP rate limit in `config` applies to every request. */
export function foreignOrigin(req) {
  const origin = req.headers.get('origin');
  if (!origin) return false;
  let host;
  try { host = new URL(origin).host.toLowerCase(); } catch { return true; }
  const own = [req.headers.get('x-forwarded-host'), req.headers.get('host')];
  try { own.push(new URL(req.url).host); } catch { /* ignore */ }
  return !own.filter(Boolean).some((h) => h.toLowerCase() === host);
}

export default async (req) => {
  if (req.method !== 'POST') return json(405, { success: false, message: 'Use POST' });
  if (foreignOrigin(req)) return json(403, { success: false, message: 'Please use the form on our website.' });
  const url = process.env.APPS_SCRIPT_URL, token = process.env.APPS_SCRIPT_TOKEN;
  if (!url || !token) return json(503, { success: false, reason: 'not_configured', message: 'Lead sheet is not configured' });

  let raw;
  try { raw = await req.text(); } catch { return json(400, { success: false, message: 'Could not read the request' }); }
  if (raw.length > MAX_BODY) return json(413, { success: false, message: 'Too large' });
  let b; try { b = JSON.parse(raw || '{}'); } catch { return json(400, { success: false, message: 'Bad JSON' }); }
  // `null`, numbers, strings and arrays are valid JSON but not a form submission: refuse them instead of crashing.
  if (!b || typeof b !== 'object' || Array.isArray(b)) return json(400, { success: false, message: 'Bad JSON' });

  // honeypot: bots fill the hidden checkbox. Answer "ok" so they move on, but save nothing.
  if (b.botcheck) return json(200, { success: true, message: 'Saved' });

  const name = clean(b.name, 120), email = clean(b.email, 200);
  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json(400, { success: false, message: 'Missing name or email' });
  // Phone is optional on some forms; when given it must look like a phone number.
  const phoneDigits = clean(b.phone, 40).replace(/\D/g, '');
  if (phoneDigits && (phoneDigits.length < 7 || phoneDigits.length > 15)) return json(400, { success: false, message: 'Please enter a valid phone number (7-15 digits).' });

  const lead = {
    token, country: COUNTRY,
    name, email, phone: clean(b.phone, 40), state: clean(b.state, 80),
    shortlist: clean(b.shortlist || b.university, 1500), course: clean(b.course, 300),
    lead_source: clean(b.form ? `${LEAD_SOURCE} – ${b.form}` : LEAD_SOURCE, 300),
    call_time: clean(b.call_time, 80), destination: clean(b.destination, 600),
    message: clean((b.lead_ref ? `Ref ${clean(b.lead_ref, 16)}. ` : '') + (b.message || b.notes || ''), 1500), page: clean(b.page, 200),
  };

  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), UPSTREAM_TIMEOUT_MS);
  try {
    // Apps Script answers with a redirect to script.googleusercontent.com; fetch follows it
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(lead), redirect: 'follow', signal: ctl.signal });
    const out = await r.json().catch(() => ({}));
    if (!out.success) return json(502, { success: false, reason: 'upstream_refused', message: out.message || 'Lead sheet refused the enquiry' });
    return json(200, { success: true, message: 'Saved', mailed: out.mailed !== false });
  } catch (e) {
    // Timed out or unreachable: Apps Script may still have saved the lead, so the browser marks its backup email.
    return json(502, { success: false, reason: e && e.name === 'AbortError' ? 'upstream_timeout' : 'upstream_unreachable', message: 'Lead sheet unreachable' });
  } finally {
    clearTimeout(timer);
  }
};

// Netlify code-based rate limiting: at most 5 submissions a minute per visitor IP,
// so a script cannot flood the leads sheet or exhaust the Apps Script email quota.
export const config = {
  path: '/api/enquiry',
  rateLimit: { windowLimit: 5, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
