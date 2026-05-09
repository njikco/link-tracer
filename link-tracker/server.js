// Link Tracker
// Aplicação Node.js + Express para registrar acessos em links personalizados
// de forma transparente, exibindo aviso de coleta de dados básicos.

const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Caminhos principais do projeto
const DATA_DIR = path.join(__dirname, 'data');
const LOGS_FILE = path.join(DATA_DIR, 'logs.json');
const VIEWS_DIR = path.join(__dirname, 'views');
const PUBLIC_DIR = path.join(__dirname, 'public');

// URL padrão para onde o botão "Continuar" irá redirecionar
const DEFAULT_REDIRECT_URL = 'https://google.com';

// Middleware para servir arquivos estáticos da pasta public
app.use(express.static(PUBLIC_DIR));

// Middleware para interpretar dados de formulário e JSON, se necessário no futuro
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Garante que a pasta data e o arquivo logs.json existam
function ensureLogStorage() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (!fs.existsSync(LOGS_FILE)) {
    fs.writeFileSync(LOGS_FILE, JSON.stringify([], null, 2), 'utf-8');
  }
}

// Lê os logs do arquivo JSON
function readLogs() {
  ensureLogStorage();

  try {
    const content = fs.readFileSync(LOGS_FILE, 'utf-8');
    return JSON.parse(content || '[]');
  } catch (error) {
    console.error('Erro ao ler logs:', error);
    return [];
  }
}

// Salva um novo acesso no arquivo JSON
function saveLog(logEntry) {
  const logs = readLogs();
  logs.push(logEntry);

  try {
    fs.writeFileSync(LOGS_FILE, JSON.stringify(logs, null, 2), 'utf-8');
  } catch (error) {
    console.error('Erro ao salvar log:', error);
  }
}

// Obtém o IP do visitante de forma simples.
// Em ambientes com proxy/reverse proxy, x-forwarded-for pode conter o IP original.
function getVisitorIp(req) {
  const forwardedFor = req.headers['x-forwarded-for'];

  if (forwardedFor) {
    return forwardedFor.split(',')[0].trim();
  }

  return req.socket.remoteAddress || req.ip || 'IP não identificado';
}

// Escapa caracteres especiais para evitar injeção de HTML no painel admin
function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

// Rota inicial opcional para explicar o projeto
app.get('/', (req, res) => {
  res.sendFile(path.join(VIEWS_DIR, 'index.html'));
});

// Painel administrativo simples
// Observação: em produção, proteja essa rota com autenticação.
app.get('/admin', (req, res) => {
  const logs = readLogs();
  const adminTemplatePath = path.join(VIEWS_DIR, 'admin.html');
  let adminHtml = fs.readFileSync(adminTemplatePath, 'utf-8');

  const rows = logs
    .slice()
    .reverse()
    .map((log) => `
      <tr>
        <td>${escapeHtml(log.route)}</td>
        <td>${escapeHtml(log.ip)}</td>
        <td>${escapeHtml(log.userAgent)}</td>
        <td>${escapeHtml(log.accessedAt)}</td>
      </tr>
    `)
    .join('');

  const tableRows = rows || `
    <tr>
      <td colspan="4" class="empty-state">Nenhum acesso registrado ainda.</td>
    </tr>
  `;

  adminHtml = adminHtml.replace('{{LOG_ROWS}}', tableRows);
  adminHtml = adminHtml.replace('{{TOTAL_LOGS}}', String(logs.length));

  res.send(adminHtml);
});

// Rota dinâmica para links personalizados
// Exemplo: /teste, /campanha-1, /meu-link
app.get('/:id', (req, res) => {
  const routeId = req.params.id;

  const logEntry = {
    route: `/${routeId}`,
    ip: getVisitorIp(req),
    userAgent: req.headers['user-agent'] || 'User-Agent não identificado',
    accessedAt: new Date().toISOString()
  };

  // Salva o acesso antes de exibir a página ao visitante
  saveLog(logEntry);

  const indexTemplatePath = path.join(VIEWS_DIR, 'index.html');
  let indexHtml = fs.readFileSync(indexTemplatePath, 'utf-8');

  indexHtml = indexHtml.replace('{{ROUTE_ID}}', escapeHtml(routeId));
  indexHtml = indexHtml.replace('{{REDIRECT_URL}}', DEFAULT_REDIRECT_URL);

  res.send(indexHtml);
});

// Inicializa o armazenamento e sobe o servidor
ensureLogStorage();

app.listen(PORT, () => {
  console.log(`Link Tracker rodando em http://localhost:${PORT}`);
  console.log(`Painel admin disponível em http://localhost:${PORT}/admin`);
});
