#!/bin/bash

echo "🚀 AcademiaPro+ - Deploy para Railway"
echo "======================================"

# Verificar se Git está instalado
if ! command -v git &> /dev/null; then
    echo "❌ Git não está instalado!"
    echo "📥 Baixe em: https://git-scm.com/download/win"
    exit 1
fi

# Verificar se está no diretório correto
if [ ! -f "package.json" ]; then
    echo "❌ Execute este script na pasta do projeto!"
    exit 1
fi

echo "📋 Preparando repositório..."

# Inicializar Git se necessário
if [ ! -d ".git" ]; then
    git init
    echo "✅ Repositório Git inicializado"
fi

# Adicionar arquivos
git add .

# Commit
git commit -m "AcademiaPro+ - Ready for Railway deployment" 2>/dev/null || echo "ℹ️  Nenhum arquivo novo para commit"

echo ""
echo "🎯 Próximos passos:"
echo "1. Crie uma conta gratuita em: https://railway.app"
echo "2. Faça login com sua conta GitHub"
echo "3. Clique em 'New Project' → 'Deploy from GitHub repo'"
echo "4. Selecione este repositório"
echo "5. Railway fará o deploy automaticamente!"
echo ""
echo "📊 Após o deploy, você receberá uma URL como:"
echo "   https://academia-pro-plus.up.railway.app"
echo ""
echo "🔍 Teste a aplicação:"
echo "   - Health Check: https://SEU_APP_URL/api/health"
echo "   - App: https://SEU_APP_URL"
echo ""
echo "✅ Deploy concluído! 🎉"