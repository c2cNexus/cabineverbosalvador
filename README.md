# Cabine de fotos de Réveillon · Igreja Verbo da Vida

Cabine de fotos no navegador com tema de Ano Novo. Sem login, sem servidor; fechou a página, as fotos somem.

## Funcionalidades
- Tela inicial com amostra alternando os modelos e botão **Entrar na cabine**.
- Escolha do modelo: Polaroid (1 foto), tirinha de 3 ou de 4 fotos.
- Modos Cabine (contagem e pose) e Manual.
- No modo Manual, botão discreto com ícone de setas, no canto da imagem, para inverter a câmera (frontal ou traseira). A traseira não é espelhada.
- 10 papéis, 8 efeitos, frases prontas com fontes e P/M/G, data.
- Carimbos: arraste para mover, ↻ gira, ⤡ redimensiona, pinça no celular.
- Salvar, Compartilhar foto (imagem 1080×1920) e Tirar novamente (volta aos modelos).
- Lixeira no carimbo selecionado; Desfazer volta a última alteração.

## Link para o QR Code
Depois do deploy, use `https://SEU-ENDERECO/#modelos`: abre direto em "Escolha seu modelo". Sem o `#modelos`, abre a tela inicial. No WordPress, o link é o da página onde a cabine estiver, seguido de `#modelos` (teste se a cabine estiver em um iframe, pois o `#` não passa para dentro dele).

## Estrutura
```
cabine-de-fotos-verbo-da-vida/
├── README.md
└── src/
    ├── index.html
    ├── styles.css
    ├── scripts.js
    ├── sons/     (som da impressão)
    └── images/   (logos da igreja em .webp)
```

## Como executar
Dentro de `src`, rode `python3 -m http.server 8000` e abra `http://localhost:8000`. Use sempre servidor (localhost ou HTTPS): a câmera e o salvamento da tirinha com logo não funcionam bem abrindo o arquivo direto. Fontes vêm do Google Fonts.

## Sons
A impressão usa `src/sons/impressao-tirinha.mp3` (6 s); para trocar, mantenha o nome e, se a duração mudar, ajuste `IMP` em `scripts.js`. Os demais sons são gerados pelo navegador (`SONS`). O botão "som" no topo silencia. O mp3 só carrega com servidor (localhost ou HTTPS).

## Como trocar textos e imagens
- Textos da página: `index.html`.
- Poses, ideias de nome, papéis e carimbos: `POSES`, `DICAS`, `PAPEIS`, `CARIMBOS` em `scripts.js`.
- Cores: `:root` em `styles.css`.
- Imagens: coloque em `src/images/` e use `images/nome.webp`. Não há vídeos.


## Logos
Em `src/images/`: `logo-igreja-vertical-branca.webp` (escolha do modelo), `logo-horizontal-{branca,azul,preta}.webp` (topo e tirinhas) e `icone-{azul,branco}.webp` (favicon, máquina, câmera, carimbos).

Carimbos ilustrados: `adesivo-*.webp` em `src/images/`. Para trocar, mantenha o nome; para renomear, edite `NOMES_CAR`. Para trocar, mantenha os nomes.

## Compartilhar
O botão **Compartilhar foto** abre o menu do celular com uma imagem 1080×1920; a pessoa escolhe Instagram (Stories) ou WhatsApp (Meu status). Exige HTTPS. Sem suporte, a imagem é baixada. Cores em `STORY` (`scripts.js`).
