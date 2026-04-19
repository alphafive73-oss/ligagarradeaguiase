const fs = require('fs');
const path = require('path');

console.log('🧹 Limpando arquivos de desenvolvimento...');

// Arquivos a remover
const filesToRemove = [
  'check_db.js',
  'check_users.js',
  'check_users_simple.js',
  'check_users_simple2.js',
  'diagnose_complete.js',
  'diagnose_login.js',
  'test_connectivity.js',
  'test_fetch.js',
  'test_login.js',
  'test_login2.js',
  'test_login_simple.js',
  'tmp_debug_login.js',
  'DEBUGGING.md',
  'MIGRATION.md',
  'PROJECT_CLEANUP.md',
  'run-app.bat',
  'jest.config.js',
  'jest.setup.js',
  'academia.sqlite' // Será recriado na produção
];

// Pastas a remover
const dirsToRemove = [
  '__tests__',
  'src' // Pasta vazia ou de desenvolvimento
];

filesToRemove.forEach(file => {
  const filePath = path.join(__dirname, '..', file);
  if (fs.existsSync(filePath)) {
    try {
      fs.unlinkSync(filePath);
      console.log(`✅ Removido: ${file}`);
    } catch (error) {
      console.warn(`⚠️  Erro ao remover ${file}:`, error.message);
    }
  }
});

dirsToRemove.forEach(dir => {
  const dirPath = path.join(__dirname, '..', dir);
  if (fs.existsSync(dirPath)) {
    try {
      fs.rmSync(dirPath, { recursive: true, force: true });
      console.log(`✅ Removida pasta: ${dir}`);
    } catch (error) {
      console.warn(`⚠️  Erro ao remover pasta ${dir}:`, error.message);
    }
  }
});

console.log('✅ Limpeza concluída!');