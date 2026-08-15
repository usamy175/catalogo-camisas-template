# Catalogo de Camisas - Template

Template estatico e responsivo para apresentar camisas e acessorios. O projeto nao inclui marca, logo, contato, endereco, dados comerciais ou imagens de produtos reais.

## Estrutura

```text
.
|-- css/
|   `-- styles.css
|-- imagens/
|   |-- camiseta-clara.webp
|   |-- camiseta-grafite.webp
|   `-- copo-neutro.webp
|-- js/
|   |-- catalogo.js
|   `-- script.js
|-- index.html
`-- README.md
```

## Como abrir

Abra `index.html` diretamente no navegador. Nao ha dependencias, processo de build ou backend.

## Personalizacao

- Edite produtos, variacoes e cupons em `js/catalogo.js`.
- Edite textos e secoes em `index.html`.
- Edite cores e responsividade em `css/styles.css`.
- Configure `CONTACT_URL` em `js/catalogo.js` antes do uso comercial. O marcador `{mensagem}` e substituido pelo pedido codificado.

As imagens incluidas sao mockups genericos gerados para esta versao publica. Substitua-as apenas por midias cuja publicacao esteja autorizada.

## Publicacao

O projeto e compativel com hospedagem estatica, incluindo GitHub Pages.
