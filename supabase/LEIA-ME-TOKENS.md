# Tokens de API (aba Escritório → "API e tokens")

O que existe hoje (passo 1):
- O navegador gera o token (`alvpat_<id>_<segredo>`), mostra **uma única vez** e manda ao servidor só a **impressão digital** (`hash_auth`).
- A função `token-api` registra, lista, revoga e **valida** essa impressão digital. O servidor nunca guarda o token inteiro.

O que **ainda não** existe (passo 2): nada usa o token para ler dados. O cofre é criptografado no navegador, então o servidor não consegue entregar processos nem clientes. Quem for usar o token precisará da **ponte** (o sistema aberto no computador do escritório), que ainda será construída.

## Instalar (uma vez)
1. Painel do Supabase → SQL Editor → cole o conteúdo de `supabase/tokens_api.sql` → Run.
2. No terminal, dentro do repositório: `supabase functions deploy token-api --no-verify-jwt`
   (`--no-verify-jwt` porque quem chama a ação "validar" é um programa de fora, sem login. As ações de gerenciar pedem o login da nuvem dentro da própria função.)
3. Segredos que o Supabase já injeta: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`. Opcional: `TOKEN_LIMITE_HORA` (tokens criados por hora por usuário; padrão 20).

## Regras
- Máximo de 10 tokens ativos por usuário. Validade de 1 a 365 dias (escrita: até 90).
- "Só leitura" é a regra para quem for consumir o token; nenhum token cria token, mexe em senha, certificado ou exporta clientes.
- Revogar vale na hora. A resposta de token inválido é sempre a mesma (não revela se o identificador existe).
- Os limites de uso da função ficam em memória (somem se ela reiniciar): são só um freio.

Inspirado no desenho de tokens do Rito (MIT, © 2026 Matheus Bueno Mongarde e colaboradores); o código aqui foi reescrito.
