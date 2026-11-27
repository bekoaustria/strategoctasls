/* Strategic Tasks – Serverlogik (Cloudflare KV „STRATEGIE“, Secrets ADMIN_PASSWORD und optional VIEW_PASSWORD) */
const J = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
async function same(a, b){ if (!a || !b) return false; const e = new TextEncoder(); const [x, y] = await Promise.all([crypto.subtle.digest('SHA-256', e.encode(a)), crypto.subtle.digest('SHA-256', e.encode(b))]); const u = new Uint8Array(x), v = new Uint8Array(y); let d = 0; for (let i = 0; i < u.length; i++) d |= u[i] ^ v[i]; return d === 0; }
async function role(req, env){
  const h = req.headers.get('authorization') || '', pw = h.startsWith('Bearer ') ? h.slice(7) : '';
  if (await same(pw, env.ADMIN_PASSWORD)) return 'admin';
  if (env.VIEW_PASSWORD && await same(pw, env.VIEW_PASSWORD)) return 'view';
  await new Promise(r => setTimeout(r, 400)); return null;
}
async function handleApi(req, env, path){
  if (path === '/api/ping') return J({ app: 'strategic-tasks', ok: true });
  if (path !== '/api/plan') return J({ error: 'not found' }, 404);
  if (!env.STRATEGIE) return J({ error: 'KV-Bindung STRATEGIE fehlt' }, 500);
  const r = await role(req, env); if (!r) return J({ error: 'auth' }, 401);
  if (req.method === 'GET'){ const plan = await env.STRATEGIE.get('plan', 'json'); return J({ plan, canEdit: r === 'admin' }); }
  if (req.method === 'PUT'){
    if (r !== 'admin') return J({ error: 'nur lesen' }, 403);
    const txt = await req.text(); if (txt.length > 2_000_000) return J({ error: 'zu groß' }, 413);
    let plan; try { plan = JSON.parse(txt); } catch(e){ return J({ error: 'json' }, 400); }
    if (!plan || !Array.isArray(plan.tasks)) return J({ error: 'format' }, 400);
    const old = await env.STRATEGIE.get('plan'); if (old) await env.STRATEGIE.put('backup:' + new Date().toISOString(), old, { expirationTtl: 90 * 86400 });
    await env.STRATEGIE.put('plan', JSON.stringify(plan));
    return J({ ok: true, updatedAt: plan.updatedAt || null });
  }
  return J({ error: 'method' }, 405);
}
export { handleApi };
