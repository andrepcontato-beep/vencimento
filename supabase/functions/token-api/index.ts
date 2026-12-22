// Edge Function "token-api": registra, lista, revoga e valida tokens de API (só a impressão digital fica no banco).
// Implantação: veja ../../LEIA-ME-TOKENS.md  (precisa de: supabase functions deploy token-api --no-verify-jwt)
import { processa, cabecalhos } from './nucleo.mjs';

Deno.serve(async (req: Request) => {
  const r = await processa({ req, env: Deno.env.toObject(), fetchFn: fetch });
  return new Response(r.corpo === null ? null : JSON.stringify(r.corpo), { status: r.status, headers: cabecalhos() });
});
