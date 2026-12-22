-- Tokens de API do escritório (só a IMPRESSÃO DIGITAL do token fica aqui; o token em si só aparece uma vez, no navegador de quem o criou).
-- Rode uma vez no painel do Supabase: SQL Editor → colar → Run. Veja LEIA-ME-TOKENS.md.
create table if not exists public.tokens_api (
  id          text primary key check (id ~ '^[A-Za-z0-9_-]{8}$'),
  usuario_id  uuid not null references auth.users(id) on delete cascade,
  nome        text not null check (char_length(nome) between 1 and 80),
  hash_auth   text not null check (hash_auth ~ '^[0-9a-f]{64}$'),
  escopo      text not null check (escopo in ('leitura', 'escrita')),
  expira_em   timestamptz not null,
  revogado_em timestamptz,
  ultimo_uso  timestamptz,
  criado_em   timestamptz not null default now()
);
create index if not exists tokens_api_usuario_idx on public.tokens_api (usuario_id);
-- Nega por padrão: ligar a segurança de linhas e NÃO criar nenhuma política. Só a função "token-api" (chave de serviço) enxerga a tabela.
alter table public.tokens_api enable row level security;
revoke all on public.tokens_api from anon, authenticated;
