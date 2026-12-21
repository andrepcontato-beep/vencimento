/* Teste de conceito: cofre cifrado (ponta a ponta) + Google Drive (escopo drive.file).
   Só dados fictícios. Nada aqui é código do sistema em produção. */
(function (root) {
  'use strict';
  const enc = new TextEncoder(), dec = new TextDecoder();
  const S = () => root.crypto.subtle;
  const ITER = 250000;
  const SCOPE = 'https://www.googleapis.com/auth/drive.file';
  const API = 'https://www.googleapis.com/drive/v3';
  const UP = 'https://www.googleapis.com/upload/drive/v3';

  /* ---------- utilitários ---------- */
  function b64(buf) { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); }
  function unb64(s) { const bin = atob(s); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; }
  const rnd = n => root.crypto.getRandomValues(new Uint8Array(n));
  const A32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  function b32enc(u) { let bits = 0, v = 0, o = ''; for (const b of u) { v = ((v << 8) | b) & 0xFFFF; bits += 8; while (bits >= 5) { o += A32[(v >>> (bits - 5)) & 31]; bits -= 5; } } if (bits > 0) o += A32[(v << (5 - bits)) & 31]; return o; }
  function b32dec(s) { s = String(s).toUpperCase().replace(/[^A-Z2-7]/g, ''); let bits = 0, v = 0; const out = []; for (const c of s) { v = ((v << 5) | A32.indexOf(c)) & 0xFFFF; bits += 5; if (bits >= 8) { out.push((v >>> (bits - 8)) & 255); bits -= 8; } } return new Uint8Array(out); }
  const fmtCode = s => s.match(/.{1,4}/g).join('-');

  /* ---------- chaves ---------- */
  const genDK = () => S().generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
  async function kekFromPassword(pw, salt) {
    const base = await S().importKey('raw', enc.encode(String(pw).normalize('NFKC')), 'PBKDF2', false, ['deriveKey']);
    return S().deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITER }, base, { name: 'AES-GCM', length: 256 }, false, ['wrapKey', 'unwrapKey']);
  }
  const recKek = bytes => S().importKey('raw', bytes, 'AES-GCM', false, ['wrapKey', 'unwrapKey']);
  async function wrapAes(kek, DK) { const iv = rnd(12); const ct = await S().wrapKey('raw', DK, kek, { name: 'AES-GCM', iv }); return { iv: b64(iv), ct: b64(ct) }; }
  const unwrapAes = (kek, w) => S().unwrapKey('raw', unb64(w.ct), kek, { name: 'AES-GCM', iv: unb64(w.iv) }, { name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
  const RSA = { name: 'RSA-OAEP', hash: 'SHA-256' };
  const genRsa = () => S().generateKey({ name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['wrapKey', 'unwrapKey']);
  async function wrapToPub(pubB64, DK) {
    const pub = await S().importKey('spki', unb64(pubB64), RSA, true, ['wrapKey']);
    return b64(await S().wrapKey('raw', DK, pub, { name: 'RSA-OAEP' }));
  }
  const unwrapFromPriv = (priv, wrapB64) => S().unwrapKey('raw', unb64(wrapB64), priv, { name: 'RSA-OAEP' }, { name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);

  async function newUserEntry({ id, name, role, password, DK }) {
    const kp = await genRsa();
    const salt = rnd(16), iv = rnd(12);
    const kek = await kekFromPassword(password, salt);
    const privWrap = await S().wrapKey('pkcs8', kp.privateKey, kek, { name: 'AES-GCM', iv });
    const pub = b64(await S().exportKey('spki', kp.publicKey));
    return { id, name, role, pub, salt: b64(salt), privWrap: { iv: b64(iv), ct: b64(privWrap) }, dkWrap: await wrapToPub(pub, DK) };
  }
  async function escrowWrap(escrowPublicKey, DK) { return { alg: 'RSA-OAEP-256', wrap: b64(await S().wrapKey('raw', DK, escrowPublicKey, { name: 'RSA-OAEP' })) }; }

  async function createVault({ adminId, adminName, password, escrowPublicKey }) {
    const DK = await genDK();
    const recBytes = rnd(32);
    const keyring = {
      v: 1, gen: 1, kdf: { alg: 'PBKDF2-SHA256', iter: ITER },
      users: [await newUserEntry({ id: adminId, name: adminName, role: 'admin', password, DK })],
      recovery: { wrap: await wrapAes(await recKek(recBytes), DK) }
    };
    if (escrowPublicKey) keyring.escrow = await escrowWrap(escrowPublicKey, DK);
    return { keyring, DK, recoveryCode: fmtCode(b32enc(recBytes)) };
  }
  async function unlock(kr, userId, password) {
    const u = kr.users.find(x => x.id === userId);
    if (!u) throw new Error('usuario nao existe');
    const kek = await kekFromPassword(password, unb64(u.salt));
    const priv = await S().unwrapKey('pkcs8', unb64(u.privWrap.ct), kek, { name: 'AES-GCM', iv: unb64(u.privWrap.iv) }, RSA, false, ['unwrapKey']);
    return unwrapFromPriv(priv, u.dkWrap);
  }
  async function addUser(kr, DK, o) { kr.users.push(await newUserEntry({ ...o, DK })); }
  async function setPassword(kr, DK, userId, newPassword) {
    const i = kr.users.findIndex(x => x.id === userId); if (i < 0) throw new Error('usuario nao existe');
    const u = kr.users[i]; kr.users[i] = await newUserEntry({ id: u.id, name: u.name, role: u.role, password: newPassword, DK });
  }
  async function recoverWithCode(kr, code) {
    const bytes = b32dec(code); if (bytes.length !== 32) throw new Error('codigo invalido');
    return unwrapAes(await recKek(bytes), kr.recovery.wrap);
  }
  async function recoverWithEscrow(kr, privateKey) {
    if (!kr.escrow) throw new Error('sem custodia');
    return unwrapFromPriv(privateKey, kr.escrow.wrap);
  }
  /* tirar uma pessoa de verdade = trocar a chave dos dados e recifrar tudo */
  async function removeUserAndRotate({ keyring, DK, userId, escrowPublicKey, reencrypt }) {
    const DK2 = await genDK();
    await reencrypt(DK, DK2);
    const recBytes = rnd(32);
    const users = [];
    for (const u of keyring.users.filter(x => x.id !== userId)) users.push({ ...u, dkWrap: await wrapToPub(u.pub, DK2) });
    const kr2 = { ...keyring, gen: keyring.gen + 1, users, recovery: { wrap: await wrapAes(await recKek(recBytes), DK2) } };
    if (escrowPublicKey) kr2.escrow = await escrowWrap(escrowPublicKey, DK2);
    return { keyring: kr2, DK: DK2, recoveryCode: fmtCode(b32enc(recBytes)) };
  }

  /* ---------- registros ---------- */
  async function encRecord(DK, id, obj) {
    const iv = rnd(12);
    const ct = await S().encrypt({ name: 'AES-GCM', iv, additionalData: enc.encode(id) }, DK, enc.encode(JSON.stringify(obj)));
    return { v: 1, id, iv: b64(iv), ct: b64(ct) };
  }
  async function decRecord(DK, rec) {
    const pt = await S().decrypt({ name: 'AES-GCM', iv: unb64(rec.iv), additionalData: enc.encode(rec.id) }, DK, unb64(rec.ct));
    return JSON.parse(dec.decode(pt));
  }
  async function getRecord(st, DK, id) {
    const t = await st.get('reg-' + id + '.enc'); if (t == null) throw new Error('registro nao existe');
    const rec = JSON.parse(t); if (rec.id !== id) throw new Error('registro trocado de lugar');
    return decRecord(DK, rec);
  }

  /* ---------- Google Drive (REST, escopo drive.file) ---------- */
  function drive(token, fetchImpl) {
    const f = fetchImpl || root.fetch.bind(root);
    const H = { Authorization: 'Bearer ' + token };
    const js = async r => { if (!r.ok) throw new Error('Drive ' + r.status + ' ' + (await r.text()).slice(0, 200)); return r.json(); };
    const d = {
      async ensureFolder(name) {
        const q = `name='${name}' and mimeType='application/vnd.google-apps.folder' and trashed=false`;
        const l = await js(await f(`${API}/files?q=${encodeURIComponent(q)}&fields=files(id,name)&spaces=drive`, { headers: H }));
        if (l.files && l.files.length) return l.files[0].id;
        return (await js(await f(`${API}/files?fields=id`, { method: 'POST', headers: { ...H, 'Content-Type': 'application/json' }, body: JSON.stringify({ name, mimeType: 'application/vnd.google-apps.folder' }) }))).id;
      },
      async find(folder, name) {
        const q = `'${folder}' in parents and name='${name}' and trashed=false`;
        const l = await js(await f(`${API}/files?q=${encodeURIComponent(q)}&fields=files(id,name)&spaces=drive`, { headers: H }));
        return l.files && l.files[0] || null;
      },
      async list(folder) {
        const q = `'${folder}' in parents and trashed=false`;
        const l = await js(await f(`${API}/files?q=${encodeURIComponent(q)}&fields=files(id,name)&spaces=drive`, { headers: H }));
        return (l.files || []).map(x => x.name);
      },
      async put(folder, name, text) {
        const ex = await d.find(folder, name);
        if (ex) { await js(await f(`${UP}/files/${ex.id}?uploadType=media&fields=id`, { method: 'PATCH', headers: { ...H, 'Content-Type': 'application/json' }, body: text })); return; }
        const bd = 'cd' + b64(rnd(9)).replace(/[^A-Za-z0-9]/g, '');
        const meta = JSON.stringify({ name, parents: [folder], mimeType: 'application/json' });
        const body = `--${bd}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${bd}\r\nContent-Type: application/json\r\n\r\n${text}\r\n--${bd}--`;
        await js(await f(`${UP}/files?uploadType=multipart&fields=id`, { method: 'POST', headers: { ...H, 'Content-Type': 'multipart/related; boundary=' + bd }, body }));
      },
      async get(folder, name) {
        const ex = await d.find(folder, name); if (!ex) return null;
        const r = await f(`${API}/files/${ex.id}?alt=media`, { headers: H });
        if (!r.ok) throw new Error('Drive ' + r.status);
        return r.text();
      }
    };
    return d;
  }
  const driveStore = (drv, folder) => ({ put: (n, t) => drv.put(folder, n, t), get: n => drv.get(folder, n), list: () => drv.list(folder) });
  function memStore() { const m = new Map(); return { put: async (n, t) => { m.set(n, t); }, get: async n => m.has(n) ? m.get(n) : null, list: async () => [...m.keys()] }; }

  /* ---------- a bateria de testes ---------- */
  async function runSuite(opts) {
    opts = opts || {};
    const out = [];
    const ok = (d, c, extra) => out.push({ ok: !!c, d, extra: extra || '' });
    const rejects = async p => { try { await p; return false; } catch (e) { return true; } };
    const FOLDER = 'Sistema Escritorio - teste (dados ficticios)';
    const SECRETS = ['Cliente Exemplo', 'Maria Ficticia', 'Senha-Ana', 'Senha-Bia', 'Nova-Bia', '0000000-00.2026'];
    let st, modo;
    if (opts.token) { const drv = drive(opts.token, opts.fetch); st = driveStore(drv, await drv.ensureFolder(FOLDER)); modo = 'Google Drive'; }
    else { st = memStore(); modo = 'memória (sem Google)'; }
    ok('Armazenamento usado nesta rodada: ' + modo, true);

    const esc = await genRsa(), esc2 = await genRsa();
    const R1 = { nome: 'Cliente Exemplo Ltda', doc: '00.000.000/0001-00', obs: 'Contrato de teste' };
    const R2 = { nome: 'Maria Ficticia da Silva', proc: '0000000-00.2026.8.09.0000' };

    // 1. criar cofre e gravar
    const v = await createVault({ adminId: 'ana', adminName: 'Ana (sócia)', password: 'Senha-Ana-1', escrowPublicKey: esc.publicKey });
    ok('Cofre criado com código de recuperação de 13 grupos', /^([A-Z2-7]{4}-){12}[A-Z2-7]{4}$/.test(v.recoveryCode));
    const e1 = await encRecord(v.DK, 'cli-001', R1), e2 = await encRecord(v.DK, 'cli-002', R2);
    ok('Registro cifrado não mostra o texto original', !/Cliente Exemplo|Maria Ficticia/.test(atob(e1.ct) + atob(e2.ct)));
    await st.put('keyring.json', JSON.stringify(v.keyring));
    await st.put('reg-cli-001.enc', JSON.stringify(e1));
    await st.put('reg-cli-002.enc', JSON.stringify(e2));
    const sess = async (user, pw) => unlock(JSON.parse(await st.get('keyring.json')), user, pw);

    // 2. sessão nova (nada em memória): senha errada x certa
    ok('Senha errada não abre o cofre', await rejects(sess('ana', 'errada')));
    let dk = await sess('ana', 'Senha-Ana-1');
    const back = await getRecord(st, dk, 'cli-001');
    ok('Sessão nova, senha certa: lê de volta o registro idêntico', JSON.stringify(back) === JSON.stringify(R1));

    // 3. nova pessoa com a própria senha
    const kr = JSON.parse(await st.get('keyring.json'));
    await addUser(kr, dk, { id: 'bia', name: 'Bia (estagiária)', role: 'estagiario', password: 'Senha-Bia-1' });
    await st.put('keyring.json', JSON.stringify(kr));
    const dkBia = await sess('bia', 'Senha-Bia-1');
    ok('Estagiária entra com a senha dela e lê os mesmos dados', JSON.stringify(await getRecord(st, dkBia, 'cli-002')) === JSON.stringify(R2));
    ok('Senha da Ana não abre a conta da Bia', await rejects(sess('bia', 'Senha-Ana-1')));

    // 4. esqueceu a senha: o admin redefine
    const kr2 = JSON.parse(await st.get('keyring.json'));
    await setPassword(kr2, dk, 'bia', 'Nova-Bia-1');
    await st.put('keyring.json', JSON.stringify(kr2));
    ok('Admin redefine a senha da Bia: a nova funciona', JSON.stringify(await getRecord(st, await sess('bia', 'Nova-Bia-1'), 'cli-001')) === JSON.stringify(R1));
    ok('Admin redefine a senha da Bia: a antiga deixa de funcionar', await rejects(sess('bia', 'Senha-Bia-1')));

    // 5. adulteração
    const rec = JSON.parse(await st.get('reg-cli-001.enc'));
    const raw = unb64(rec.ct); raw[0] ^= 1; rec.ct = b64(raw);
    ok('Arquivo adulterado (1 bit) é rejeitado', await rejects(decRecord(dk, rec)));
    await st.put('reg-cli-002.enc', await st.get('reg-cli-001.enc'));
    ok('Arquivo trocado de lugar é rejeitado', await rejects(getRecord(st, dk, 'cli-002')));
    await st.put('reg-cli-002.enc', JSON.stringify(e2));

    // 6. recuperação pelo código
    const krNow = JSON.parse(await st.get('keyring.json'));
    const codigoBagunçado = '  ' + v.recoveryCode.toLowerCase().replace(/-/g, ' ') + ' ';
    const dkRec = await recoverWithCode(krNow, codigoBagunçado);
    ok('Código de recuperação (digitado em minúsculas e com espaços) abre os dados', JSON.stringify(await getRecord(st, dkRec, 'cli-001')) === JSON.stringify(R1));
    const errado = (v.recoveryCode[0] === 'A' ? 'B' : 'A') + v.recoveryCode.slice(1); // a última letra só tem 1 bit útil; troca-se a primeira
    ok('Código com 1 caractere errado não abre', await rejects(recoverWithCode(krNow, errado)));

    // 7. recuperação por custódia (você, depois de conferir documentos)
    const dkEsc = await recoverWithEscrow(krNow, esc.privateKey);
    ok('Chave de custódia abre os dados', JSON.stringify(await getRecord(st, dkEsc, 'cli-002')) === JSON.stringify(R2));
    ok('Outra chave de custódia não abre', await rejects(recoverWithEscrow(krNow, esc2.privateKey)));

    // 8. tirar a Bia de verdade
    const krBiaAntes = JSON.parse(await st.get('keyring.json'));
    const dkBiaAntes = await unlock(krBiaAntes, 'bia', 'Nova-Bia-1');
    const rot = await removeUserAndRotate({
      keyring: krNow, DK: dk, userId: 'bia', escrowPublicKey: esc.publicKey,
      reencrypt: async (oldK, newK) => { for (const id of ['cli-001', 'cli-002']) { const r = await getRecord(st, oldK, id); await st.put('reg-' + id + '.enc', JSON.stringify(await encRecord(newK, id, r))); } }
    });
    await st.put('keyring.json', JSON.stringify(rot.keyring));
    ok('Depois de removida, a Bia não entra mais', await rejects(sess('bia', 'Nova-Bia-1')));
    ok('A chave que a Bia tinha não abre os arquivos novos', await rejects(getRecord(st, dkBiaAntes, 'cli-001')));
    ok('O código de recuperação antigo deixa de valer', await rejects(recoverWithCode(JSON.parse(await st.get('keyring.json')), v.recoveryCode)));
    ok('O código novo vale', JSON.stringify(await getRecord(st, await recoverWithCode(JSON.parse(await st.get('keyring.json')), rot.recoveryCode), 'cli-002')) === JSON.stringify(R2));
    ok('A Ana continua entrando com a mesma senha', JSON.stringify(await getRecord(st, await sess('ana', 'Senha-Ana-1'), 'cli-001')) === JSON.stringify(R1));
    ok('A custódia foi refeita para a chave nova', JSON.stringify(await getRecord(st, await recoverWithEscrow(JSON.parse(await st.get('keyring.json')), esc.privateKey), 'cli-001')) === JSON.stringify(R1));

    // 9. auditoria do que ficou guardado
    const nomes = await st.list();
    let vazou = [];
    const rawNow = b64(await S().exportKey('raw', rot.DK)), rawOld = b64(await S().exportKey('raw', dk));
    for (const n of nomes) { const t = await st.get(n); for (const s of SECRETS.concat([rawNow, rawOld])) if (t.indexOf(s) >= 0) vazou.push(n + ' contém ' + s.slice(0, 12)); }
    ok('Tudo que ficou guardado (' + nomes.length + ' arquivos) não contém nomes, senhas nem a chave de dados', vazou.length === 0, vazou.join('; '));
    return out;
  }

  root.CD = { SCOPE, drive, driveStore, memStore, runSuite, createVault, unlock, addUser, setPassword, recoverWithCode, recoverWithEscrow, removeUserAndRotate, encRecord, decRecord, getRecord, genRsa };
})(typeof window !== 'undefined' ? window : globalThis);
