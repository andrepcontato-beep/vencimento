/* Publicação do site do escritório em onrfacil.com.br/escritorio/<nome>/ — núcleo testável (roda no Supabase Edge Function / Deno e no Node).
   O token do GitHub fica SÓ nos segredos do Supabase; o navegador do cliente nunca o vê, e esta função só escreve em <PASTA>/<nome>/.
   Segredos (supabase secrets set ...):
     GITHUB_TOKEN          (obrigatório)  token "fine-grained" só do repositório do site, com Contents: Read and write
     GITHUB_REPO           (obrigatório)  ex.: andrepcontato-beep/vencimento
     GITHUB_BRANCH         (opcional)     padrão: main (a branch que o GitHub Pages publica)
     SITE_PASTA            (opcional)     padrão: escritorio
     SITE_URL_BASE         (opcional)     padrão: https://onrfacil.com.br/escritorio/
     SITE_ADMINS           (opcional)     e-mails (vírgula) sempre autorizados, mesmo sem "assinante"
     SITE_EXIGE_ASSINANTE  (opcional)     "1" = só publica quem tem app_metadata.assinante = true (marque no painel do Supabase) ou está em SITE_ADMINS
     SITE_SAL              (opcional)     texto qualquer, para o código de dono do nome não ser previsível
     SITE_MAX_KB           (opcional)     tamanho máximo da página; padrão 4096
     SITE_LIMITE_HORA      (opcional)     publicações/remoções por usuário por hora; padrão 30
   O Supabase injeta sozinho: SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY. */

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};
export const cabecalhos = () => ({ ...CORS, 'Content-Type': 'application/json' });

export const RESERVADOS = ['admin', 'administrador', 'api', 'app', 'assets', 'cdn', 'demo', 'escritorio', 'exemplo', 'index', 'login', 'logout', 'onrfacil', 'painel', 'privacidade', 'sistema', 'site', 'sites', 'suporte', 'teste', 'test', 'www', 'static', 'vencimento', 'idvisual'];

export function validaSlug(s) {
  if (typeof s !== 'string') return 'Escolha o nome do link.';
  if (s.length < 3 || s.length > 40) return 'O nome do link precisa ter de 3 a 40 caracteres.';
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s)) return 'Use só letras minúsculas sem acento, números e hífen (sem hífen no começo, no fim ou dois seguidos).';
  if (RESERVADOS.includes(s)) return 'Esse nome é reservado pelo sistema. Escolha outro.';
  return '';
}

const limpa = (t, max) => String(t == null ? '' : t).replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const escAttr = t => String(t).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* A página do cliente NUNCA é servida como documento próprio: vai dentro de um iframe com sandbox (sem allow-same-origin),
   então o código dela não enxerga o cofre, os cookies nem o armazenamento do seu domínio. */
export function montaCasca({ titulo, descricao, html }) {
  const t = escAttr(limpa(titulo, 120) || 'Escritório de advocacia'), d = escAttr(limpa(descricao, 300));
  return '<!doctype html>\n<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    + '<title>' + t + '</title>' + (d ? '<meta name="description" content="' + d + '">' : '')
    + '<meta property="og:title" content="' + t + '">' + (d ? '<meta property="og:description" content="' + d + '">' : '') + '<meta property="og:type" content="website">'
    + '<style>html,body{margin:0;height:100%;background:#fff}iframe{display:block;border:0;width:100%;height:100%}</style></head><body>'
    + '<iframe title="' + t + '" sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox" referrerpolicy="no-referrer" srcdoc="' + escAttr(html) + '"></iframe>'
    + '<noscript>Este site precisa de JavaScript para ser exibido.</noscript></body></html>\n';
}

const b64 = s => { const u = new TextEncoder().encode(s); let b = ''; for (let i = 0; i < u.length; i += 0x8000) b += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(b); };
const deB64 = s => { const b = atob(String(s).replace(/\s/g, '')), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new TextDecoder().decode(u); };
const sha256 = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].map(x => x.toString(16).padStart(2, '0')).join('');

const USO = new Map();
export const zeraUso = () => USO.clear();
const dentroDoLimite = (uid, max) => { const agora = Date.now(), l = (USO.get(uid) || []).filter(t => agora - t < 3600000); if (l.length >= max) { USO.set(uid, l); return false } l.push(agora); USO.set(uid, l); return true };

const resp = (status, corpo) => ({ status, corpo });
const erro = (status, msg) => resp(status, { ok: false, erro: msg });

export async function processa({ req, env, fetchFn }) {
  if (req.method === 'OPTIONS') return resp(204, null);
  if (req.method !== 'POST') return erro(405, 'Use POST.');
  const token = env.GITHUB_TOKEN, repo = env.GITHUB_REPO;
  if (!token || !repo || !/^[\w.-]+\/[\w.-]+$/.test(repo)) return erro(503, 'A publicação ainda não foi configurada no servidor (faltam GITHUB_TOKEN e GITHUB_REPO). Veja supabase/LEIA-ME-SITE.md.');
  const branch = env.GITHUB_BRANCH || 'main', pasta = (env.SITE_PASTA || 'escritorio').replace(/^\/+|\/+$/g, '');
  const base = (env.SITE_URL_BASE || 'https://onrfacil.com.br/escritorio/').replace(/\/?$/, '/');
  const sal = env.SITE_SAL || 'escritorio';

  /* --- quem é o usuário --- */
  const auth = req.headers.get('authorization') || '';
  const jwt = /^Bearer\s+(\S+)$/i.exec(auth);
  if (!jwt || !env.SUPABASE_URL) return erro(401, 'Entre na nuvem (☁) para publicar o site.');
  let user = null;
  try {
    const r = await fetchFn(env.SUPABASE_URL.replace(/\/$/, '') + '/auth/v1/user', { headers: { apikey: env.SUPABASE_ANON_KEY || '', Authorization: 'Bearer ' + jwt[1] } });
    if (r.ok) user = await r.json();
  } catch (_e) { /* cai no 401 */ }
  if (!user || !user.id) return erro(401, 'Sua sessão na nuvem expirou. Entre de novo na nuvem (☁).');
  const email = String(user.email || '').toLowerCase();
  const admins = String(env.SITE_ADMINS || '').toLowerCase().split(',').map(x => x.trim()).filter(Boolean);
  const meta = user.app_metadata || {};
  if (env.SITE_EXIGE_ASSINANTE === '1' && !admins.includes(email) && meta.assinante !== true) return erro(403, 'A publicação do site é para assinantes do sistema. Fale com o suporte para liberar a sua conta.');

  let corpo;
  try { corpo = await req.json() } catch (_e) { return erro(400, 'Pedido inválido.') }
  if (!corpo || typeof corpo !== 'object') return erro(400, 'Pedido inválido.');
  const acao = corpo.acao;
  if (!['verificar', 'publicar', 'tirar'].includes(acao)) return erro(400, 'Ação desconhecida.');
  if (acao !== 'verificar' && !dentroDoLimite(user.id, Number(env.SITE_LIMITE_HORA) || 30)) return erro(429, 'Muitas publicações em pouco tempo. Tente de novo daqui a pouco.');

  /* --- GitHub --- */
  const api = 'https://api.github.com/repos/' + repo;
  const gh = async (metodo, caminho, dados) => {
    const r = await fetchFn(api + caminho, { method: metodo, headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'publicar-site', 'Content-Type': 'application/json' }, body: dados ? JSON.stringify(dados) : undefined });
    let j = null; try { j = await r.json() } catch (_e) { /* sem corpo */ }
    return { ok: r.ok, s: r.status, j };
  };
  const falhaGh = x => {
    if (x.s === 401 || x.s === 403) return erro(502, 'O servidor não conseguiu acessar o GitHub (token recusado ou vencido). Avise o administrador do sistema.');
    if (x.s === 404) return erro(502, 'O servidor não achou o repositório do site no GitHub. Avise o administrador do sistema.');
    return erro(502, 'O GitHub não aceitou a operação agora (' + x.s + '). Tente de novo em instantes.');
  };
  const cam = (slug, arq) => pasta + '/' + slug + '/' + arq;
  const ref = '?ref=' + encodeURIComponent(branch);
  const meuCodigo = await sha256(user.id + ':' + sal);

  /* estado do nome: livre | seu | ocupado (ocupado também vale para pasta que existe sem dono, criada à mão) */
  const estado = async slug => {
    const l = await gh('GET', '/contents/' + pasta + '/' + slug + ref);
    if (l.s === 404) return { st: 'livre' };
    if (!l.ok) return { falha: l };
    const arqs = Array.isArray(l.j) ? l.j : [];
    const dono = arqs.find(a => a.name === '.dono');
    if (!dono) return { st: 'ocupado' };
    const d = await gh('GET', '/contents/' + cam(slug, '.dono') + ref);
    if (!d.ok) return { falha: d };
    const cod = deB64((d.j && d.j.content) || '').trim();
    return cod === meuCodigo ? { st: 'seu', arqs } : { st: 'ocupado' };
  };
  const apaga = async (slug, nome) => {
    for (let t = 0; t < 3; t++) {
      const e = await gh('GET', '/contents/' + cam(slug, nome) + ref);
      if (e.s === 404) return { ok: true };
      if (!e.ok) return e;
      const d = await gh('DELETE', '/contents/' + cam(slug, nome), { message: 'Site tirado do ar (' + slug + ')', sha: e.j.sha, branch });
      if (d.ok || d.s === 404) return { ok: true };
      if (d.s !== 409 && d.s !== 422) return d;
    }
    return { ok: false, s: 409 };
  };
  const tiraPasta = async slug => { for (const n of ['index.html', '.dono']) { const r = await apaga(slug, n); if (!r.ok) return r } return { ok: true } };
  const gravaMeta = async slug => {
    if (!env.SUPABASE_SERVICE_ROLE_KEY) return;
    try {
      await fetchFn(env.SUPABASE_URL.replace(/\/$/, '') + '/auth/v1/admin/users/' + user.id, { method: 'PUT', headers: { apikey: env.SUPABASE_SERVICE_ROLE_KEY, Authorization: 'Bearer ' + env.SUPABASE_SERVICE_ROLE_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ app_metadata: { ...meta, site_slug: slug || null } }) });
    } catch (_e) { /* melhor esforço */ }
  };

  const slug = String(corpo.slug == null ? '' : corpo.slug).trim();
  const msgSlug = validaSlug(slug);

  if (acao === 'verificar') {
    if (msgSlug) return resp(200, { ok: true, livre: false, valido: false, motivo: msgSlug });
    const e = await estado(slug);
    if (e.falha) return falhaGh(e.falha);
    return resp(200, { ok: true, valido: true, livre: e.st !== 'ocupado', seu: e.st === 'seu', url: base + slug + '/' });
  }

  if (acao === 'tirar') {
    if (msgSlug) return erro(400, msgSlug);
    const e = await estado(slug);
    if (e.falha) return falhaGh(e.falha);
    if (e.st === 'ocupado') return erro(403, 'Esse nome não pertence à sua conta.');
    if (e.st === 'seu') { const r = await tiraPasta(slug); if (!r.ok) return falhaGh(r) }
    if (meta.site_slug === slug) await gravaMeta(null);
    return resp(200, { ok: true, removido: e.st === 'seu' });
  }

  /* publicar */
  if (msgSlug) return erro(400, msgSlug);
  const html = corpo.html;
  if (typeof html !== 'string' || !/^\s*<!doctype html/i.test(html)) return erro(400, 'A página enviada não é válida.');
  const maxKb = Number(env.SITE_MAX_KB) || 4096;
  if (new TextEncoder().encode(html).length > maxKb * 1024) return erro(413, 'A página ficou grande demais (' + maxKb + ' KB no máximo). Use imagens menores.');

  const e = await estado(slug);
  if (e.falha) return falhaGh(e.falha);
  if (e.st === 'ocupado') return erro(409, 'Esse nome de link já está em uso por outro escritório. Escolha outro.');
  if (e.st === 'livre') {
    const c = await gh('PUT', '/contents/' + cam(slug, '.dono'), { message: 'Reserva do nome ' + slug, content: b64(meuCodigo), branch });
    if (!c.ok) {
      if (c.s === 422 || c.s === 409) { const e2 = await estado(slug); if (e2.falha) return falhaGh(e2.falha); if (e2.st !== 'seu') return erro(409, 'Esse nome de link acabou de ser escolhido por outro escritório. Escolha outro.') }
      else return falhaGh(c);
    }
  }
  const casca = montaCasca({ titulo: corpo.titulo, descricao: corpo.descricao, html });
  let gravou = false, ult = null;
  for (let t = 0; t < 3 && !gravou; t++) {
    const ex = await gh('GET', '/contents/' + cam(slug, 'index.html') + ref);
    if (!ex.ok && ex.s !== 404) return falhaGh(ex);
    const put = await gh('PUT', '/contents/' + cam(slug, 'index.html'), { message: 'Publicação do site ' + slug, content: b64(casca), branch, ...(ex.ok && ex.j && ex.j.sha ? { sha: ex.j.sha } : {}) });
    if (put.ok) gravou = true; else { ult = put; if (put.s !== 409 && put.s !== 422) break }
  }
  if (!gravou) return falhaGh(ult);

  /* um nome por conta: se ela já tinha outro, libera o antigo (só depois de o novo estar no ar) */
  const antigo = typeof meta.site_slug === 'string' ? meta.site_slug : '';
  if (antigo && antigo !== slug && !validaSlug(antigo)) {
    const ea = await estado(antigo);
    if (ea.st === 'seu') await tiraPasta(antigo);
  }
  await gravaMeta(slug);
  return resp(200, { ok: true, url: base + slug + '/', slug });
}
