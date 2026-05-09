# Link Tracker

Aplicação web simples feita com **Node.js + Express** para registrar acessos em links personalizados de forma transparente.

## Funcionalidades

- Rota dinâmica `GET /:id`, por exemplo:
  - `http://localhost:3000/teste`
  - `http://localhost:3000/campanha-1`
- Registro de dados técnicos básicos:
  - IP do visitante
  - User-Agent/navegador
  - Data e hora do acesso
  - Rota acessada
- Armazenamento em arquivo JSON simples: `data/logs.json`
- Painel administrativo em `GET /admin`
- Página com aviso claro de coleta de dados
- Frontend com HTML, CSS e JavaScript simples

## Estrutura do projeto

```text
link-tracker/
│
├── package.json
├── server.js
├── data/
│   └── logs.json
├── public/
│   ├── style.css
│   └── script.js
├── views/
│   ├── index.html
│   └── admin.html
└── README.md
```

## Como rodar

1. Entre na pasta do projeto:

```bash
cd link-tracker
```

2. Instale as dependências:

```bash
npm install
```

3. Inicie o servidor:

```bash
node server.js
```

Ou, se preferir:

```bash
npm start
```

4. Acesse no navegador:

```text
http://localhost:3000/teste
```

5. Veja os registros no painel admin:

```text
http://localhost:3000/admin
```

## Observações importantes

Este projeto é demonstrativo e transparente. A página informa ao visitante que dados técnicos básicos são coletados.

Para uso real em produção, recomenda-se:

- Adicionar autenticação ao painel `/admin`
- Usar banco de dados em vez de arquivo JSON
- Criar uma política de privacidade clara
- Configurar HTTPS
- Revisar requisitos legais aplicáveis à sua região

## Personalização

A URL padrão do botão **Continuar** pode ser alterada em `server.js`:

```js
const DEFAULT_REDIRECT_URL = 'https://google.com';
```
