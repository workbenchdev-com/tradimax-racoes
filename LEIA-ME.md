# TradiMax Rações Rio Branco

Site de uma página, feito com a mesma base do Pet Shop TradiCão.

## Para mudar os dados da loja

Tudo fica em `dados-da-loja.js`. O telefone, os botões do WhatsApp, o mapa, o horário e o "Aberto agora" mudam sozinhos.

| Campo | Exemplo |
|---|---|
| `whatsapp` | `'(68) 90000-0000'` |
| `endereco` | `'Rua Tal, 100, Bairro'` (sem a cidade) |
| `referencia` | `'Em frente a tal lugar'` |
| `instagram` | `'@perfil'` |
| `horario` | `'7h30 às 17h30'`; vazio quer dizer fechado |

## Publicação

No ar em https://tradimax-racoes.vercel.app (conta workbenchdev). Mudar um arquivo aqui não muda o site no ar: é preciso publicar de novo, dentro desta pasta, com `npx vercel deploy --prod --scope workbenchdev`.

## Imagens

- `logo-tradimax.webp`, `favicon.png` e `icone-celular.png`: recortes do logo da página da AMEAC.
- Pacotes, fichas e logos das rações: as mesmas artes da Nutridani usadas no site do pet shop.
- `hard-training-pacote.webp`: montada com a foto do pacote, sem a marca TradiCão.
- Areia, acessórios, comedouros e higiene: desenhos feitos para este site.
