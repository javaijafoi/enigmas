# Pico Enigmas

Jogo de cartas de **enigmas de pensamento lateral** no navegador. No ar em **https://enigmas.javaijafoi.dev**.

A frente da carta conta uma situação estranha; o verso guarda a explicação. Quem conduz o jogo responde só sim ou não. 72 histórias em 4 baralhos: **Breu** (pesado), **Mistério** (adulto leve), **Fantástico** (ficção científica, fantasia e sobrenatural) e **Brinca** (infantil). São clássicas da internet recontadas com palavras próprias, adaptadas de contos e originais; nenhum texto, nome ou arte vem de outro jogo.

## Recursos
- Cada história tem um **número de 4 dígitos fixo** (`fonte/numeros.json`, gerado uma vez e nunca alterado) e um link curto `/NNNN`, por exemplo `/3333`; o jogo tem uma caixa para abrir uma carta pelo número.
- Cada carta tem um selo de **origem**: clássica da internet (recontada com palavras próprias), original (criada para o jogo) ou da comunidade (enviada por visitantes, campo `origem` e `autor` em `fonte/historias.mjs`); dá para filtrar por origem.
- Sortear uma carta ou escolher na lista, com filtro de dificuldade; o jogo lembra o que já saiu.
- **Frente em tela cheia** para mostrar aos amigos (o verso nem existe na tela nesse modo); evita a tela apagar.
- Explicação e dicas do mestre só aparecem quando pedidas.
- **Nota (1 a 5) e comentário** em cada história, anônimos.
- **Envio de histórias** por formulário (vão para uma fila de moderação).
- Cada enigma e cada baralho tem página estática própria (só a frente, sem spoiler) para busca; `sitemap.xml`, `robots.txt`, `llms.txt` e `llms-full.txt` (todas as frentes, sem versos) são gerados, com JSON-LD, migalhas e links entre cartas do mesmo baralho.
- Identidade Pico: paleta Pico 16, Atkinson Hyperlegible no texto, Press Start 2P só em títulos (múltiplos de 8 px), fontes servidas pelo próprio site, ícones pixel em escala inteira.

## Estrutura
- `fonte/historias.mjs`: **única fonte** das histórias (frente, verso, dicas). Edite aqui.
- `tools/gerar.mjs`: gera `cartas.js` (só frentes), `versos.json` (explicações, baixadas só sob demanda), páginas estáticas, sitemap, llms.txt e favicon. Rode `node tools/gerar.mjs` depois de mexer nas histórias.
- `app.js`: interface; `sala.js`: estado da mesa; `nuvem.js`: notas, comentários e envios; `icones.js`: ícones pixel.
- `test/dados.test.mjs`: valida as histórias e o sorteio (`node test/dados.test.mjs`).

## Pronto para salas multijogador (futuro)
`sala.js` guarda o estado da mesa como dado serializável (`baralho`, `carta`, `vistos`, `jogadores`, `vez`) e muda só por ações puras (`reduz`). Hoje o `LocalAdaptador` grava no navegador; uma sala online é um `RemotoAdaptador` com a mesma interface (`carregar`, `salvar`, `assinar`), por exemplo com Supabase Realtime. Regra de privacidade: o verso **nunca** entra no estado compartilhado. Hoje ele vem de `versos.json`; numa sala, só quem está na vez o pediria ao servidor (troque `Versos.obter` em `app.js`).

## Banco (Supabase, projeto radargeeksp, schema `enigmas`)
Tabelas `avaliacoes`, `comentarios` e `historias` com RLS ligada e **sem** política: o acesso é só pelas funções `public.enigmas_*` (`SECURITY DEFINER`), com validação e limite diário por aparelho. Para moderar, use o SQL Editor: `update enigmas.comentarios set oculto = true where id = ...` e `select * from enigmas.historias where status = 'nova'`.

## Rodar local
Site estático, sem build: `python3 -m http.server` na pasta.

## Critério das histórias

Toda história precisa de (1) estranhamento forte na frente, (2) grande distância semântica entre a frente e a resolução (o palpite óbvio não acerta) e (3) resolução única: sem leituras alternativas igualmente plausíveis. Revisado em 1/12: 30 histórias fracas saíram e 19 novas entraram.
