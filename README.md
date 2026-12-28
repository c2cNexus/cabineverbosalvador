# Cabine de fotos de Réveillon · Igreja Verbo da Vida

Cabine de fotos no navegador com tema de Ano Novo. Sem login, sem servidor; fechou a página, as fotos somem.

## Funcionalidades
- Tela inicial com amostra alternando os modelos e botão **Entrar na cabine**.
- Escolha do modelo: Polaroid (1 foto), tirinha de 3 ou de 4 fotos.
- Modos Cabine (contagem e pose) e Manual.
- 10 papéis, 8 efeitos, frases prontas com fontes e P/M/G, data.
- Carimbos: arraste para mover, ↻ gira, ⤡ redimensiona, pinça no celular.
- Salvar, Compartilhar nos Stories (imagem 1080×1920) e Tirar novamente.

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
    └── images/   (logos da igreja em .webp)
```

## Como executar
Dentro de `src`, rode `python3 -m http.server 8000` e abra `http://localhost:8000`. Use sempre servidor (localhost ou HTTPS): a câmera e o salvamento da tirinha com logo não funcionam bem abrindo o arquivo direto. Fontes vêm do Google Fonts.

## Sons (opcionais)
Crie `src/sons/` com `obturador-filme.mp3`, `tique.mp3`, `sininho.mp3`, `brilho.mp3`, `cabine-imprimindo.mp3` e `carimbo-macio.mp3`.

## Como trocar textos e imagens
- Textos da página: `index.html`.
- Poses, ideias de nome, papéis e carimbos: `POSES`, `DICAS`, `PAPEIS`, `CARIMBOS` em `scripts.js`.
- Cores: `:root` em `styles.css`.
- Imagens: coloque em `src/images/` e use `images/nome.webp`. Não há vídeos.

## Antes de publicar
Remova o botão de teste `id="simular"` em `index.html` e o bloco `$('#simular')` em `scripts.js`.

## Logos
Em `src/images/`: `logo-igreja-vertical-branca.webp` (escolha do modelo), `logo-horizontal-{branca,azul,preta}.webp` (topo e tirinhas) e `icone-{azul,branco}.webp` (favicon, máquina, câmera, carimbos).

Carimbos ilustrados: `adesivo-*.webp` em `src/images/`. Para trocar, mantenha o nome; para renomear, edite `NOMES_CAR`. Para trocar, mantenha os nomes.

## Stories
O site abre o menu de compartilhamento do celular; a pessoa escolhe Instagram e Stories. Exige HTTPS. Onde não houver suporte, a imagem é baixada. Cores em `STORY` e frases em `DICAS` (`scripts.js`).
