# AcademiaPro+ — Sistema de Gestão Web

Sistema de gestão web para Liga Garra de Aguia com gerenciamento de filiais, alunos, instrutores, mensalidades e eventos.

## 🚀 Início Rápido

### Pré-requisitos
- Node.js 16+ ([Baixar](https://nodejs.org))
- npm (vem com Node.js)

### Instalação e Execução

1. **Instale as dependências:**
```bash
npm install
```

2. **Configure as variáveis de ambiente:**
```bash
cp .env.example .env
# Edite o .env com suas configurações
```

3. **Inicie o servidor:**
```bash
npm start
```

4. **Acesse no navegador:**
```
http://localhost:3000
```

## 🚀 Implantação em Produção

### Opção 1: Implantação Manual

1. **Prepare o projeto para produção:**
```bash
npm run build
```

2. **Instale dependências de produção:**
```bash
cd dist
npm ci --only=production
```

3. **Configure variáveis de ambiente:**
```bash
cp .env.example .env
# Configure NODE_ENV=production e outras variáveis
```

4. **Inicie em produção:**
```bash
npm run prod
```

### Opção 2: Docker (Recomendado)

1. **Construa e execute com Docker Compose:**
```bash
docker-compose up -d
```

2. **Verifique se está rodando:**
```bash
docker-compose ps
```

3. **Veja logs:**
```bash
docker-compose logs -f
```

### Opção 3: Deploy Gratuito na Nuvem (Recomendado)

#### 🚀 Railway (Mais Fácil)
1. **Acesse:** https://railway.app
2. **Login com GitHub**
3. **New Project → Deploy from GitHub**
4. **Conecte seu repositório**
5. **Deploy automático!**

#### ☁️ Render (Alternativa)
1. **Acesse:** https://render.com
2. **New → Web Service**
3. **Conecte GitHub repo**
4. **Configure:**
   - Runtime: Node
   - Build: `npm install`
   - Start: `npm run prod`

#### 🛠️ Fly.io (Performance)
1. **Instale CLI:** `curl -L https://fly.io/install.sh | sh`
2. **Login:** `fly auth login`
3. **Deploy:** `fly launch`

**Ver mais detalhes:** [DEPLOY_GUIDE.md](DEPLOY_GUIDE.md)

## 🔐 Credenciais Padrão

| Tipo | Email | Senha |
|------|-------|-------|
| Admin | admin@academia.com | Senha123! |
| Gestor | gestor@academia.com | Senha123! |

## 📋 Recursos

✅ Autenticação segura com bcrypt  
✅ Gestão completa de filiais e alunos  
✅ Controle de instrutores e turmas  
✅ Sistema de mensalidades e despesas  
✅ Eventos e controle de presença  
✅ Interface responsiva (Desktop/Tablet/Mobile)  
✅ Dashboard com KPIs  
✅ API REST segura  

## 🏗️ Arquitetura

**Frontend:**
- HTML5 puro
- CSS3 responsivo
- JavaScript vanilla (102KB)
- DOMPurify para sanitização

**Backend:**
- Node.js + Express
- SQLite com sql.js
- Autenticação com bcryptjs
- CORS habilitado

## 🗂️ Estrutura

```
AcademiaApp/
├── server.js          # API Express (16KB)
├── script.js          # Frontend (102KB)
├── index.html         # Interface
├── style.css          # Estilos
├── package.json       # Dependências
├── .env               # Config
├── academia.sqlite    # Banco (criado automaticamente)
├── __tests__/         # Testes
└── Imagens/           # Assets
```

## 🔌 API REST

```
POST   /api/auth/login          # Login
GET    /api/db/load             # Carregar dados
POST   /api/db/save-table       # Salvar tabela
POST   /api/db/save-all         # Salvar tudo
POST   /api/db/clear-all        # Limpar banco
GET    /api/health              # Status
```

## 🧪 Testes

```bash
npm test
```

## 📝 Variáveis de Ambiente (.env)

```
PORT=3000
ADMIN_EMAIL=admin@academia.com
ADMIN_PASSWORD_HASH=$2a$10$...
```

## 💡 Desenvolvimento

```bash
npm start
# Servidor em http://localhost:3000
```

## 📊 Banco de Dados

SQLite com tabelas:
- users, filiais, alunos, instrutores
- turmas, mensalidades, despesas
- eventos, presencas

## 🔒 Segurança

- Hash bcrypt com 10 rounds
- Validação de entrada
- Sanitização XSS com DOMPurify
- CORS protegido
- Rate limiting (5 tentativas + bloqueio)

## 🚨 Troubleshooting

**Porta em uso?**
```bash
PORT=3001 npm start
```

**Banco corrompido?**
```bash
rm academia.sqlite && npm start
```

**Dados não salvam?**
- Verifique DevTools (F12) > Network
- Veja logs do servidor no terminal

## 📈 Versão

**v1.0.0** - 17/04/2026  
✅ Convertido para Aplicação Web Pura

## 📄 Licença

MIT © Academia Pro+

```bash
# Instalar dependências
npm install

# Executar em desenvolvimento
npm start
```

# Instalar dependências
npm install

# Executar em desenvolvimento
npm start

# Ou executar servidor web local
npm run dev
```

### Gerar Instalador

```bash
# Criar executável Windows (.exe)
npm run build-win

# Criar instalador NSIS
npm run build-installer
```

Os arquivos compilados aparecerão na pasta `dist/`.

## 📋 Recursos

- ✅ Gestão de Filiais
- ✅ Cadastro de Alunos
- ✅ Gestão de Instrutores
- ✅ Controle de Mensalidades
- ✅ Gerenciamento de Despesas
- ✅ Planejamento de Eventos
- ✅ Gestão de Turmas
- ✅ Autenticação por Usuário

## 🔒 Segurança

- Dados armazenados localmente em SQLite (`academia.sqlite`)
- Sem servidor de banco de dados externo (offline-first)
- Autenticação básica com dois níveis de acesso

## 📝 Estrutura do Projeto

```
academia-pro-plus/
├── index.html          # Página principal
├── script.js           # Lógica da aplicação
├── style.css           # Estilos
├── electron-main.js    # Configuração Electron
├── preload.js          # Segurança Electron
├── package.json        # Dependências
├── Imagens/            # Recursos visuais
└── README.md           # Este arquivo
```

## 🛠️ Tecnologias

- **Frontend**: HTML5, CSS3, JavaScript vanilla
- **Desktop**: Electron
- **Distribuição**: Electron Builder

## 📄 Licença

Todos os direitos reservados © Liga Garra de Aguia

## 📧 Suporte

Para problemas ou sugestões, entre em contato com o time de desenvolvimento.
