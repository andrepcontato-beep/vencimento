# Site dos escritórios em onrfacil.com.br/escritorio/nome — instalação (uma vez só)

O cliente monta o site na aba **Site**, escolhe o nome do link e clica em **Publicar**. A página fica em
`https://onrfacil.com.br/escritorio/<nome-escolhido>/`.

O navegador do cliente **não** tem acesso ao seu GitHub. Quem grava é a função `publicar-site` (no seu Supabase), que:

- confere o login do cliente na nuvem;
- só escreve dentro de `escritorio/<nome>/` (nunca em outra pasta do repositório);
- dá o nome a **um dono só** (código guardado em `escritorio/<nome>/.dono`; um nome por conta);
- coloca a página do cliente dentro de um `iframe` com `sandbox` (sem `allow-same-origin`): o código dela **não enxerga** o cofre,
  o login nem o armazenamento do seu domínio.

Não precisa de SQL nem de tabela nova.

## 1. Token do GitHub (só para esta função)

1. Abra https://github.com/settings/personal-access-tokens/new
2. Nome: `publicar-site`. Validade: 1 ano (anote para renovar).
3. **Repository access → Only select repositories** → escolha **só** `vencimento`.
4. **Repository permissions → Contents: Read and write.** Nenhuma outra.
5. Gere e copie o token (`github_pat_…`). **Não cole no chat nem em arquivo do repositório.**

## 2. Segredos no Supabase

No computador com o [Supabase CLI](https://supabase.com/docs/guides/cli) (`supabase login`, `supabase link --project-ref SEU_REF`):

```bash
supabase secrets set GITHUB_TOKEN=github_pat_COLE_AQUI
supabase secrets set GITHUB_REPO=andrepcontato-beep/vencimento
```

Opcionais:

| Segredo | Para quê | Padrão |
|---|---|---|
| `SITE_EXIGE_ASSINANTE` | `1` = só publica quem for **assinante** (veja o passo 5) ou estiver em `SITE_ADMINS` | desligado (qualquer conta logada publica) |
| `SITE_ADMINS` | e-mails (vírgula) sempre liberados | vazio |
| `GITHUB_BRANCH` | branch que o GitHub Pages publica | `main` |
| `SITE_PASTA` | pasta dos sites | `escritorio` |
| `SITE_URL_BASE` | endereço mostrado ao cliente | `https://onrfacil.com.br/escritorio/` |
| `SITE_SAL` | texto qualquer (deixa o código de dono imprevisível) | `escritorio` |
| `SITE_MAX_KB` | tamanho máximo da página | `4096` |
| `SITE_LIMITE_HORA` | publicações/remoções por conta por hora | `30` |

## 3. Publicar a função

Na raiz do repositório:

```bash
supabase functions deploy publicar-site
```

(A verificação de login é feita dentro da função, com o token do cliente.)

## 4. Testar

1. Entre no sistema, conecte a nuvem (☁), abra a aba **Site** → **Privacidade e publicação**.
2. Em *Nome do link do seu site*, clique em **Gerar pelo nome** e depois em **Ver se está livre**.
3. Aprove a revisão e clique em **Publicar agora**. Em 1 a 2 minutos o GitHub Pages mostra `onrfacil.com.br/escritorio/<nome>/`.
4. Teste também **Tirar do ar** (apaga a página e libera o nome).

Sem a função publicada, o botão mostra: *“A função "publicar-site" ainda não foi publicada no Supabase”*.

## 5. Liberar só assinantes (opcional)

Com `SITE_EXIGE_ASSINANTE=1`, marque cada assinante no painel do Supabase: **Authentication → Users →** (o usuário) **→ Edit → App Metadata**:

```json
{ "assinante": true }
```

(Use *App* metadata, não *User* metadata: o cliente não consegue alterar o `app_metadata` sozinho.)

## Operação

- **Derrubar um site (abuso):** no GitHub, apague a pasta `escritorio/<nome>/` do repositório. O nome fica livre.
- **Commits da função:** ela grava direto na `main` (um commit por publicação). Antes de dar `git push` no seu computador, rode `git pull --rebase origin main`.
- **Token vazou ou venceu:** gere outro (passo 1) e rode de novo o `supabase secrets set GITHUB_TOKEN=…`.
- **Busca do Google:** o conteúdo do cliente aparece dentro de um quadro isolado; o título e a descrição ficam na página principal, mas o Google pode indexar o conteúdo com menos força do que numa página comum.
- **Mapa:** o mapa do OpenStreetMap carrega dentro desse quadro isolado; confira no primeiro site de teste se ele aparece depois do clique em “Mostrar mapa”.
