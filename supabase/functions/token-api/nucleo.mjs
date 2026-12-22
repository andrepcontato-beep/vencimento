/* Tokens de API — núcleo testável (roda no Supabase Edge Function / Deno e no Node).
   Formato do token:  alvpat_<id>_<segredo>   (id: 8 caracteres; segredo: 32 caracteres base64url, ~192 bits)
   O servidor guarda só  hash_auth = SHA-256( HKDF-SHA256(segredo, info "alvpat-auth-v1") )  e compara em tempo constante.
   A chave de cifra de uma futura ponte vem do MESMO segredo com outro "info" e NUNCA passa por aqui.
   Ideia de formato e de regras inspirada no Rito (MIT, © 2026 Matheus Bueno Mongarde e colaboradores); código reescrito. */

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};
export const cabecalhos = () => ({ ...CORS, 'Content-Type': 'application/json' });
const resp = (status, corpo) => ({ status, corpo });
const erro = (status, msg) => resp(status, { ok: false, erro: msg });

export const MAX_ATIVOS = 10;
const ENC = new TextEncoder();
const hex = u8 => Array.from(u8).map(b => b.toString(16).padStart(2, '0')).join('');

/* impressão digital de autenticação — o navegador (aba "API e tokens") faz EXATAMENTE a mesma conta */
export async function derivaAuth(segredo) {
  const s = globalThis.crypto.subtle;
  const k = await s.importKey('raw', ENC.encode(String(segredo)), 'HKDF', false, ['deriveBits']);
  const bits = await s.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(32), info: ENC.encode('alvpat-auth-v1') }, k, 256);
  return hex(new Uint8Array(await s.digest('SHA-256', bits)));
}
export function iguais(a, b) { // comparação em tempo constante
  a = String(a); b = String(b);
  let d = a.length ^ b.length;
  for (let i = 0; i < Math.max(a.length, b.length); i++) d |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return d === 0;
}
export const separaToken = t => { const m = /^alvpat_([A-Za-z0-9_-]{8})_([A-Za-z0-9_-]{32})$/.exec(String(t || '')); return m ? { id: m[1], segredo: m[2] } : null; };

/* limites em memória (somem quando a função reinicia: são só um freio, não a segurança principal) */
const baldes = new Map();
function dentro(chave, max, janelaMs) {
  const agora = Date.now(), b = (baldes.get(chave) || []).filter(t => agora - t < janelaMs);
  if (b.length >= max) { baldes.set(chave, b); return false; }
  b.push(agora); baldes.set(chave, b);
  if (baldes.size > 5000) for (const [k, v] of baldes) if (!v.length || agora - v[v.length - 1] > janelaMs) baldes.delete(k);
  return true;
}
export const _zeraLimites = () => baldes.clear();

export async function processa({ req, env, fetchFn }) {
  if (req.method === 'OPTIONS') return resp(204, null);
  if (req.method !== 'POST') return erro(405, 'Use POST.');
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) return erro(503, 'Os tokens ainda não foram configurados no servidor. Veja supabase/LEIA-ME-TOKENS.md.');
  let corpo;
  try { corpo = await req.json(); } catch (_e) { return erro(400, 'Pedido inválido.'); }
  if (!corpo || typeof corpo !== 'object') return erro(400, 'Pedido inválido.');
  const acao = corpo.acao;
  if (!['registrar', 'listar', 'revogar', 'validar'].includes(acao)) return erro(400, 'Ação desconhecida.');

  const base = env.SUPABASE_URL.replace(/\/$/, '');
  const cab = { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: 'Bearer ' + env.SUPABASE_SERVICE_ROLE_KEY, 'Content-Type': 'application/json' };
  const rest = async (metodo, caminho, dados, extra) => {
    const r = await fetchFn(base + '/rest/v1/tokens_api' + caminho, { method: metodo, headers: { ...cab, ...(extra || {}) }, body: dados ? JSON.stringify(dados) : undefined });
    let j = null; try { j = await r.json(); } catch (_e) { /* sem corpo */ }
    return { ok: r.ok, s: r.status, j };
  };
  const falhaBanco = () => erro(502, 'O banco de dados não respondeu agora. Tente de novo em instantes.');

  /* ---------- validar: sem login; quem chama é uma ponte/integração com o token ---------- */
  if (acao === 'validar') {
    const ip = String((req.headers.get('x-forwarded-for') || '').split(',')[0] || 'sem-ip').trim();
    if (!dentro('v:' + ip, 60, 60000)) return erro(429, 'Muitas tentativas. Espere um minuto.');
    const nega = () => erro(401, 'Token inválido, vencido ou revogado.'); // mesma resposta para todos os motivos (não revela se o id existe)
    const t = separaToken(corpo.token);
    if (!t) return nega();
    const l = await rest('GET', '?id=eq.' + encodeURIComponent(t.id) + '&select=id,hash_auth,escopo,expira_em,revogado_em,ultimo_uso&limit=1');
    if (!l.ok) return falhaBanco();
    const linha = Array.isArray(l.j) ? l.j[0] : null;
    const h = await derivaAuth(t.segredo);
    if (!linha) { iguais(h, '0'.repeat(64)); return nega(); } // gasta o mesmo tempo
    if (!iguais(h, linha.hash_auth) || linha.revogado_em || new Date(linha.expira_em) <= new Date()) return nega();
    if (!linha.ultimo_uso || Date.now() - new Date(linha.ultimo_uso).getTime() > 60000)
      await rest('PATCH', '?id=eq.' + encodeURIComponent(t.id), { ultimo_uso: new Date().toISOString() }, { Prefer: 'return=minimal' });
    return resp(200, { ok: true, valido: true, escopo: linha.escopo, expira_em: linha.expira_em });
  }

  /* ---------- registrar / listar / revogar: pedem o login da nuvem (como "publicar-site") ---------- */
  const jwt = /^Bearer\s+(\S+)$/i.exec(req.headers.get('authorization') || '');
  if (!jwt) return erro(401, 'Entre na nuvem (☁) para gerenciar os tokens.');
  let user = null;
  try {
    const r = await fetchFn(base + '/auth/v1/user', { headers: { apikey: env.SUPABASE_ANON_KEY || cab.apikey, Authorization: 'Bearer ' + jwt[1] } });
    if (r.ok) user = await r.json();
  } catch (_e) { /* cai no 401 */ }
  if (!user || !user.id) return erro(401, 'Sua sessão na nuvem expirou. Entre de novo na nuvem (☁).');
  const eu = encodeURIComponent(user.id);

  if (acao === 'listar') {
    const l = await rest('GET', '?usuario_id=eq.' + eu + '&select=id,nome,escopo,expira_em,revogado_em,ultimo_uso,criado_em&order=criado_em.desc');
    if (!l.ok) return falhaBanco();
    return resp(200, { ok: true, tokens: l.j || [] });
  }
  if (acao === 'revogar') {
    if (!/^[A-Za-z0-9_-]{8}$/.test(String(corpo.id || ''))) return erro(400, 'Token inválido.');
    const r = await rest('PATCH', '?id=eq.' + encodeURIComponent(corpo.id) + '&usuario_id=eq.' + eu + '&revogado_em=is.null', { revogado_em: new Date().toISOString() }, { Prefer: 'return=representation' });
    if (!r.ok) return falhaBanco();
    return resp(200, { ok: true, revogado: Array.isArray(r.j) && r.j.length > 0 });
  }
  /* registrar */
  if (!dentro('r:' + user.id, Number(env.TOKEN_LIMITE_HORA) || 20, 3600000)) return erro(429, 'Muitos tokens criados em pouco tempo. Tente de novo daqui a pouco.');
  const id = String(corpo.id || ''), hash = String(corpo.hash || ''), escopo = corpo.escopo;
  const nome = String(corpo.nome == null ? '' : corpo.nome).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
  if (!/^[A-Za-z0-9_-]{8}$/.test(id)) return erro(400, 'Identificador do token inválido.');
  if (!/^[0-9a-f]{64}$/.test(hash)) return erro(400, 'Impressão digital do token inválida.');
  if (!['leitura', 'escrita'].includes(escopo)) return erro(400, 'Escolha "leitura" ou "escrita".');
  if (!nome) return erro(400, 'Dê um nome ao token.');
  const dias = Math.floor(Number(corpo.dias));
  const maxDias = escopo === 'escrita' ? 90 : 365;
  if (!(dias >= 1 && dias <= maxDias)) return erro(400, 'A validade deve ser de 1 a ' + maxDias + ' dias' + (escopo === 'escrita' ? ' para tokens de escrita.' : '.'));
  const agora = new Date().toISOString();
  const at = await rest('GET', '?usuario_id=eq.' + eu + '&revogado_em=is.null&expira_em=gt.' + encodeURIComponent(agora) + '&select=id');
  if (!at.ok) return falhaBanco();
  if ((at.j || []).length >= MAX_ATIVOS) return erro(409, 'Você já tem ' + MAX_ATIVOS + ' tokens ativos. Revogue algum antes de criar outro.');
  const ins = await rest('POST', '', { id, usuario_id: user.id, nome, hash_auth: hash, escopo, expira_em: new Date(Date.now() + dias * 864e5).toISOString() }, { Prefer: 'return=minimal' });
  if (ins.s === 409) return erro(409, 'Esse identificador já existe. Gere o token de novo.');
  if (!ins.ok) return falhaBanco();
  return resp(200, { ok: true, id });
}
