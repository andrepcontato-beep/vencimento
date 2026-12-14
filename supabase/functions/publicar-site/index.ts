// Edge Function "publicar-site": publica o site de cada escritório em onrfacil.com.br/escritorio/<nome>/ (via GitHub).
// Implantação e segredos: veja ../../LEIA-ME-SITE.md
import { processa, cabecalhos } from './nucleo.mjs';

Deno.serve(async (req: Request) => {
  const r = await processa({ req, env: Deno.env.toObject(), fetchFn: fetch });
  return new Response(r.corpo === null ? null : JSON.stringify(r.corpo), { status: r.status, headers: cabecalhos() });
});
