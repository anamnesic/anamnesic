import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { initializeMockData } from './utils/mockData.js'
import { setData } from './utils/helpers.js'
import ErrorBoundary from './components/ErrorBoundary.jsx'

// Initialize mock data on app load
console.log('🚀 Iniciando aplicação...');
initializeMockData()

// Expose reset function to window for debugging
window.resetMockData = () => {
  console.log('🔄 Resetando dados mock...');
  ['patients', 'appointments', 'financial', 'scanned_documents', 'inventory'].forEach(key => {
    localStorage.removeItem('ck_' + key);
  });
  initializeMockData();
  window.location.reload();
};

console.log('💡 Para resetar os dados mock, execute: window.resetMockData()');

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </React.StrictMode>,
)
