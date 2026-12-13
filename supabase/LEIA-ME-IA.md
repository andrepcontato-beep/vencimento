# Leitura de documentos com IA — instalação (uma vez só)

O site lê RG/CNH, comprovante de endereço e certidão primeiro com o **leitor local (OCR, grátis)**.
Só quando falta algum campo — ou o CPF lido não fecha o dígito verificador — ele chama a IA.

A chave do OpenRouter **fica só no Supabase** (segredo). Ela nunca vai para o repositório, que é público, nem para o navegador.

## 1. Chave do OpenRouter

1. Entre em https://openrouter.ai, crie a conta e compre créditos (pré-pago).
2. Em *Keys*, crie uma chave **com limite de gasto** (ex.: US$ 5). Se vazar, o prejuízo fica nesse teto.
3. Guarde a chave num lugar seguro. **Não cole a chave no chat nem em arquivo do repositório.**

## 2. Segredos no Supabase

No computador com o [Supabase CLI](https://supabase.com/docs/guides/cli) (`supabase login`, `supabase link --project-ref SEU_REF`):

```bash
supabase secrets set OPENROUTER_API_KEY=sk-or-v1-COLE_AQUI
supabase secrets set IA_USUARIOS=seu-email-do-login-na-nuvem@exemplo.com
```

`IA_USUARIOS` é a lista de e-mails que podem usar a função (separe vários por vírgula).
Sem ela a função recusa tudo (503) — é proposital.

Opcionais:

| Segredo | Para quê | Padrão |
|---|---|---|
| `IA_MODELO` | modelo usado quando o site não escolhe | `anthropic/claude-sonnet-5.5` |
| `IA_MODELOS_PERMITIDOS` | lista (vírgula) dos modelos que o site pode pedir | Sonnet 5.5 e Fable 5.2 |
| `IA_PROVEDORES` | restringe a quem o OpenRouter pode encaminhar (ex.: `anthropic`) | sem restrição |
| `IA_DATA_COLLECTION` | `deny` = pede ao OpenRouter só provedores que não guardam/treinam com os dados (pode excluir alguns, inclusive a Anthropic — teste antes) | desligado |
| `IA_LIMITE_HORA` | máximo de leituras por hora por usuário | 60 |

**Modelo gratuito (`meta/muse-ember-1.1:free`)**: só para teste com documentos **fictícios**. Para o site poder pedi-lo, inclua-o em `IA_MODELOS_PERMITIDOS`; depois tire. Nunca use com documento de cliente real sem antes confirmar a política de dados dele.

## 3. Publicar a função

Na raiz do repositório:

```bash
supabase functions deploy ler-documento
```

(A verificação de login é feita dentro da função, com o e-mail da lista `IA_USUARIOS`.)

## 4. Ligar no site

1. Entre no site e conecte a nuvem (☁).
2. ⚙ → **Leitura de documentos com IA** → marque a caixa (vem **desligada**) e escolha o modelo.
3. Clique em **Testar conexão com a IA**. Deve aparecer "✔ Conectado" e a chave como configurada.
4. Envie um documento fictício no *Novo cliente*. Campos preenchidos por IA aparecem marcados — **sempre confira com o documento**.

A opção é por aparelho (fica no navegador). Na demonstração ela fica indisponível.

## Privacidade (LGPD)

- A imagem do documento sai do seu navegador → função no Supabase → OpenRouter → provedor do modelo. Ela só é enviada quando algum campo faltou.
- A Anthropic informa reter as entradas por até 30 dias; o Fable 5.2 não tem retenção zero. Considere avisar o cliente no contrato de honorários (tratamento de dados por serviço de IA).
- A função só devolve os campos pedidos, descarta CPF com dígito inválido, datas impossíveis e texto com marcação.
- O texto lido do documento é tratado como dado, nunca como instrução.

## Custo

Sonnet 5.5: US$ 2 por milhão de tokens de entrada e US$ 10 por milhão de saída. Uma leitura típica (1 a 3 imagens) custa em geral uma fração de centavo de dólar. Acompanhe em *Activity* no OpenRouter.

## Problemas comuns

- **"Entre na nuvem (☁)"**: faça login na nuvem antes.
- **"função ainda não foi publicada"**: rode o passo 3.
- **403**: seu e-mail não está em `IA_USUARIOS`.
- **503**: `IA_USUARIOS` não foi definido.
- **"créditos do OpenRouter acabaram"**: recarregue no OpenRouter.
