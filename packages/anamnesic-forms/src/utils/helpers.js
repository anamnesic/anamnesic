const STORAGE_PREFIX = 'ck_';

export function getData(key) {
  try {
    const data = localStorage.getItem(STORAGE_PREFIX + key);
    return data ? JSON.parse(data) : [];
  } catch { return []; }
}

export function setData(key, data) {
  localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(data));
}

export function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

export function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().split('T')[0];
}

export function formatDate(date) {
  if (!date) return '—';
  const d = new Date(date);
  if (isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('pt-BR');
}

export function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

export function formatPhone(phone) {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 11) return `(${cleaned.slice(0,2)}) ${cleaned.slice(2,7)}-${cleaned.slice(7)}`;
  if (cleaned.length === 10) return `(${cleaned.slice(0,2)}) ${cleaned.slice(2,6)}-${cleaned.slice(6)}`;
  return phone;
}

export const APPOINTMENT_STATUS = {
  scheduled: { label: 'Agendado', color: 'bg-blue-100 text-blue-800' },
  confirmed: { label: 'Confirmado', color: 'bg-teal-100 text-teal-800' },
  completed: { label: 'Realizado', color: 'bg-green-100 text-green-800' },
  cancelled: { label: 'Cancelado', color: 'bg-red-100 text-red-800' },
  no_show: { label: 'Falta', color: 'bg-yellow-100 text-yellow-800' },
};

export const PAYMENT_METHODS = [
  'Dinheiro', 'PIX', 'Cartão Débito', 'Cartão Crédito', 'Convênio',
];

export const EXPENSE_CATEGORIES = [
  'Aluguel', 'Materiais', 'RH', 'Equipamentos', 'Outros',
];

// Seed initial data if empty
export function seedDataIfEmpty() {
  if (getData('patients').length === 0) {
    setData('patients', [
      { id: 'p1', name: 'João da Silva', cpf: '123.456.789-00', birthDate: '1985-03-15', phone: '11987654321', email: 'joao@email.com', allergies: 'Penicilina', notes: '', status: 'active', createdAt: '2025-01-10' },
      { id: 'p2', name: 'Maria Oliveira', cpf: '987.654.321-00', birthDate: '1990-07-22', phone: '11976543210', email: 'maria@email.com', allergies: '', notes: 'Paciente ansiosa', status: 'active', createdAt: '2025-01-15' },
      { id: 'p3', name: 'Carlos Souza', cpf: '456.789.123-00', birthDate: '1978-11-08', phone: '11965432109', email: 'carlos@email.com', allergies: 'Latex', notes: '', status: 'active', createdAt: '2025-02-01' },
    ]);
  }
  if (getData('appointments').length === 0) {
    const today = new Date().toISOString().split('T')[0];
    setData('appointments', [
      { id: 'a1', patientId: 'p1', patientName: 'João da Silva', doctor: 'Dra. Ana Silva', procedure: 'Limpeza', date: today, time: '09:00', duration: 60, status: 'confirmed', notes: '' },
      { id: 'a2', patientId: 'p2', patientName: 'Maria Oliveira', doctor: 'Dra. Ana Silva', procedure: 'Restauração', date: today, time: '10:30', duration: 90, status: 'scheduled', notes: 'Dente 36' },
      { id: 'a3', patientId: 'p3', patientName: 'Carlos Souza', doctor: 'Dr. Admin', procedure: 'Avaliação', date: today, time: '14:00', duration: 30, status: 'scheduled', notes: '' },
    ]);
  }
  if (getData('financial').length === 0) {
    setData('financial', [
      { id: 'f1', type: 'income', description: 'Limpeza - João da Silva', amount: 250, date: '2025-02-20', paymentMethod: 'PIX', status: 'paid', patientId: 'p1' },
      { id: 'f2', type: 'income', description: 'Restauração - Maria Oliveira', amount: 450, date: '2025-02-22', paymentMethod: 'Cartão Crédito', status: 'pending', patientId: 'p2' },
      { id: 'f3', type: 'expense', description: 'Material de limpeza', amount: 180, date: '2025-02-18', category: 'Materiais', status: 'paid' },
    ]);
  }
  if (getData('inventory').length === 0) {
    setData('inventory', [
      { id: 'i1', name: 'Resina Composta A2', quantity: 15, minStock: 5, unit: 'un', category: 'Materiais', lastEntry: '2025-02-10' },
      { id: 'i2', name: 'Luvas Descartáveis M', quantity: 3, minStock: 10, unit: 'cx', category: 'Consumíveis', lastEntry: '2025-02-01' },
      { id: 'i3', name: 'Anestésico Lidocaína', quantity: 20, minStock: 8, unit: 'un', category: 'Medicamentos', lastEntry: '2025-02-15' },
    ]);
  }
  if (getData('funcionarios').length === 0) {
    setData('funcionarios', [
      {
        id: '__mock_1',
        nome: 'Carlos Eduardo Silva',
        empresaId: 'CHECK UP HOSPITAL LTDA',
        funcao: 'Operador de Máquinas',
        setor: 'Produção',
        matriculaESocial: '00145823',
        rg: '2345678-9',
        cpf: '123.456.789-00',
        dtAdmissao: '2024-03-15',
        dtNascimento: '1990-05-20',
        formaPagamento: 'Fatura Mensal',
        createdAt: '2024-03-15',
      },
      {
        id: '__mock_2',
        nome: 'Maria Fernanda Souza',
        empresaId: 'AMAZON PARK HOTEL RESORT EIRELI',
        funcao: 'Aux. Administrativo',
        setor: 'Administrativo',
        matriculaESocial: '00298741',
        rg: '3456789-1',
        cpf: '234.567.890-11',
        dtAdmissao: '2023-08-10',
        dtNascimento: '1985-11-03',
        formaPagamento: 'PIX Empresa',
        createdAt: '2023-08-10',
      },
      {
        id: '__mock_3',
        nome: 'João Pedro Oliveira',
        empresaId: 'AUCON SERVIÇOS ELETRÔNICOS LTDA',
        funcao: 'Técnico de Segurança',
        setor: 'SESMT',
        matriculaESocial: '00367452',
        rg: '4567890-2',
        cpf: '345.678.901-22',
        dtAdmissao: '2025-01-08',
        dtNascimento: '1992-07-14',
        formaPagamento: 'Fatura Mensal',
        createdAt: '2025-01-08',
      },
    ]);
  }
  if (getData('scanned_documents').length === 0) {
    const names = ['João da Silva', 'Maria Oliveira', 'Carlos Souza', 'Ana Clara Ferreira', 'Beatriz Rodrigues'];
    const types = ['Avaliação', 'Limpeza', 'Restauração', 'Canal', 'Clareamento', 'Prótese', 'Ortodontia', 'Implante'];
    const docs = [];
    for (let i = 0; i < 20; i++) {
      const daysBack = Math.floor(Math.random() * 30);
      const name = names[Math.floor(Math.random() * names.length)];
      const ctype = types[Math.floor(Math.random() * types.length)];
      const isAnalyzed = daysBack > 2;
      const ext = ['pdf', 'jpg', 'png'][Math.floor(Math.random() * 3)];
      docs.push({
        id: `sd${i}`,
        fileName: `${ctype.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]/g, '_')}_${name.split(' ')[0]}_${daysAgo(daysBack)}.${ext}`,
        fileType: ext === 'pdf' ? 'application/pdf' : `image/${ext}`,
        fileSize: Math.floor(Math.random() * 5000) + 200,
        fileData: null,
        date: daysAgo(daysBack),
        status: isAnalyzed ? 'analyzed' : 'pending_analysis',
        analysisResult: isAnalyzed ? {
          diagnosed: ctype,
          confidence: Math.floor(Math.random() * 20) + 80,
          teeth: Math.random() > 0.5 ? [11, 12, 21, 22, 36, 46][Math.floor(Math.random() * 6)] : null,
          observations: `Análise automática: ${ctype} identificada.`,
        } : null,
        consultationType: ctype,
        patientName: name,
        notes: isAnalyzed ? 'Documento processado.' : 'Aguardando análise.',
      });
    }
    setData('scanned_documents', docs);
  }
}
