# AcademiaPro+ - Guia de Deploy Gratuito

## 🚀 Plataformas Gratuitas Recomendadas

### 1. **Railway** (Mais Recomendado) ⭐⭐⭐⭐⭐
**Plano Gratuito:** $5/mês em créditos (cerca de 512MB RAM, 1GB disco)
**Por que escolher:** Fácil deploy, PostgreSQL gratuito, excelente performance

#### Como fazer deploy:
1. Acesse: https://railway.app
2. Faça login com GitHub
3. Clique "New Project" → "Deploy from GitHub repo"
4. Conecte seu repositório
5. Railway detectará automaticamente o Node.js
6. **Variáveis de ambiente necessárias:**
   ```
   NODE_ENV=production
   PORT=3000
   ```

### 2. **Render** (Excelente Alternativa) ⭐⭐⭐⭐⭐
**Plano Gratuito:** 750 horas/mês, dorme após 15min inativo
**Por que escolher:** Web Services gratuitos, PostgreSQL free

#### Como fazer deploy:
1. Acesse: https://render.com
2. Faça login/cadastro
3. "New" → "Web Service"
4. Conecte seu repositório Git
5. Configure:
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm run prod`
6. **Variáveis de ambiente:**
   ```
   NODE_ENV=production
   ```

### 3. **Fly.io** ⭐⭐⭐⭐
**Plano Gratuito:** 3 apps, 2560 horas/mês
**Por que escolher:** Global CDN, excelente performance

#### Como fazer deploy:
1. Instale Fly CLI: `curl -L https://fly.io/install.sh | sh`
2. Login: `fly auth login`
3. No projeto: `fly launch`
4. Configure região e nome
5. Deploy: `fly deploy`

### 4. **Heroku** (Clássico) ⭐⭐⭐
**Plano Gratuito:** Removido em 2022, mas ainda acessível via student pack
**Alternativa:** Heroku Student Pack (gratuito para estudantes)

## 📋 Preparação do Projeto

### 1. Instalar Git
```bash
# Windows - Chocolatey
choco install git

# Ou baixe: https://git-scm.com/download/win
```

### 2. Criar Repositório
```bash
cd "c:\Users\God of War\Desktop\Arquivos hd antigo\AcademiaApp"
git init
git add .
git commit -m "AcademiaPro+ - Ready for deployment"
```

### 3. Criar conta no GitHub
1. Acesse: https://github.com
2. Crie conta gratuita
3. "New repository"
4. Nome: `academia-pro-plus`
5. Push o código:
```bash
git remote add origin https://github.com/SEU_USERNAME/academia-pro-plus.git
git push -u origin main
```

## 🔧 Configurações Específicas por Plataforma

### Railway - Procfile (opcional)
```procfile
web: npm run prod
```

### Render - render.yaml (opcional)
```yaml
services:
  - type: web
    name: academia-app
    runtime: node
    buildCommand: npm install
    startCommand: npm run prod
    envVars:
      - key: NODE_ENV
        value: production
```

### Fly.io - fly.toml
```toml
app = "academia-pro-plus"
kill_signal = "SIGINT"
kill_timeout = 5
processes = []

[env]
  PORT = "8080"

[experimental]
  allowed_public_ports = []
  auto_rollback = true

[[services]]
  http_checks = []
  internal_port = 8080
  processes = ["app"]
  protocol = "tcp"
  script_checks = []

  [services.concurrency]
    hard_limit = 25
    soft_limit = 20
    type = "connections"

  [[services.ports]]
    force_https = true
    handlers = ["http"]
    port = 80

  [[services.ports]]
    handlers = ["tls", "http"]
    port = 443

  [[services.tcp_checks]]
    grace_period = "1s"
    interval = "15s"
    restart_limit = 0
    timeout = "2s"
```

## ⚡ Deploy Rápido com Railway (Recomendado)

1. **Crie conta:** https://railway.app
2. **Conecte GitHub**
3. **Deploy automático**
4. **URL gerada automaticamente**

## 🔍 Verificação Pós-Deploy

Após o deploy, teste:
- **Health Check:** `https://SEU_APP_URL/api/health`
- **Login:** Acesse a URL e teste login
- **Banco:** Verifique se dados são salvos

## 💡 Dicas Gerais

- **Banco de dados:** SQLite funciona bem em Railway/Render
- **Variáveis de ambiente:** Configure `NODE_ENV=production`
- **Porta:** Use a porta fornecida pela plataforma (`process.env.PORT`)
- **Logs:** Monitore logs da plataforma para debug
- **Backup:** Configure backup do banco se necessário

## 🎯 Recomendação Final

**Railway** é a melhor opção gratuita atualmente devido à:
- Facilidade de uso
- Performance excelente
- Suporte nativo a Node.js
- Sem limitações de sono
- Deploy direto do GitHub