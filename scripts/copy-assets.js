const fs = require('fs');
const path = require('path');

console.log('📦 Preparando assets para produção...');

// Criar pasta dist se não existir
const distDir = path.join(__dirname, '..', 'dist');
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir);
  console.log('📁 Criada pasta dist/');
}

// Arquivos a copiar para produção
const filesToCopy = [
  'index.html',
  'style.css',
  'script.js',
  'server.js',
  'package.json',
  'package-lock.json',
  '.env'
];

filesToCopy.forEach(file => {
  const srcPath = path.join(__dirname, '..', file);
  const destPath = path.join(distDir, file);

  if (fs.existsSync(srcPath)) {
    try {
      fs.copyFileSync(srcPath, destPath);
      console.log(`📋 Copiado: ${file}`);
    } catch (error) {
      console.warn(`⚠️  Erro ao copiar ${file}:`, error.message);
    }
  }
});

// Copiar pasta Imagens se existir
const imgSrc = path.join(__dirname, '..', 'Imagens');
const imgDest = path.join(distDir, 'Imagens');
if (fs.existsSync(imgSrc)) {
  try {
    fs.cpSync(imgSrc, imgDest, { recursive: true });
    console.log('📋 Copiada pasta Imagens/');
  } catch (error) {
    console.warn('⚠️  Erro ao copiar Imagens:', error.message);
  }
}

console.log('✅ Assets preparados!');