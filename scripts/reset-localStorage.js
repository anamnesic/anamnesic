/**
 * Script para resetar o localStorage e forçar recriação dos dados mock
 * Execute isso no console do navegador quando os dados estiverem vazios
 */

// Limpar todos os dados mock
const keys = ['patients', 'appointments', 'financial', 'scanned_documents', 'inventory'];
keys.forEach(key => {
  localStorage.removeItem('ck_' + key);
  console.log(`✅ Removido: ck_${key}`);
});

// Recarregar a página para reinicializar
console.log('🔄 Recarregando página...');
location.reload();
