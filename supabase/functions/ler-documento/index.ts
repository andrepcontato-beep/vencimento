// Edge Function "ler-documento": lê RG/CNH, comprovante de endereço e certidão com IA (via OpenRouter).
// Implantação e segredos: veja ../../LEIA-ME-IA.md
import { createClient } from 'npm:@supabase/supabase-js@2';
import { processa, cabecalhos } from './nucleo.mjs';

Deno.serve(async (req: Request) => {
  const r = await processa({
    req,
    env: Deno.env.toObject(),
    fetchFn: fetch,
    getUser: async (token: string) => {
      try {
        const c = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_ANON_KEY')!, { global: { headers: { Authorization: 'Bearer ' + token } } });
        const { data, error } = await c.auth.getUser(token);
        return error ? null : (data.user?.email ?? null);
      } catch (_e) { return null; }
    },
  });
  return new Response(r.corpo === null ? null : JSON.stringify(r.corpo), { status: r.status, headers: cabecalhos() });
});
