/**
 * Seed script — popula o Firestore com dados de demonstração para todas as coleções.
 * Uso: node scripts/seed.mjs
 */
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, getDocs, deleteDoc, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { createInterface } from 'readline';

const __dirname = dirname(fileURLToPath(import.meta.url));

// Load env from .env.local
const envPath = resolve(__dirname, '..', '.env');
const envContent = readFileSync(envPath, 'utf-8');
const env = {};
envContent.split('\n').forEach(line => {
  const [k, ...v] = line.split('=');
  if (k && v.length) env[k.trim()] = v.join('=').trim();
});

const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);

// Prompt helper
function prompt(question) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  return new Promise(r => rl.question(question, ans => { rl.close(); r(ans); }));
}

// Helpers
const ts = () => serverTimestamp();
const today = new Date();
const fmt = (d) => d.toISOString().split('T')[0];
const daysAgo = (n) => { const d = new Date(today); d.setDate(d.getDate() - n); return fmt(d); };
const daysFromNow = (n) => { const d = new Date(today); d.setDate(d.getDate() + n); return fmt(d); };

async function clearCollection(name) {
  const snap = await getDocs(collection(db, name));
  for (const d of snap.docs) await deleteDoc(doc(db, name, d.id));
  console.log(`  🗑  ${name}: ${snap.docs.length} docs removidos`);
}

async function seedCollection(name, docs) {
  const ids = [];
  for (const data of docs) {
    const ref = await addDoc(collection(db, name), { ...data, createdAt: ts(), updatedAt: ts() });
    ids.push(ref.id);
  }
  console.log(`  ✅ ${name}: ${docs.length} docs criados`);
  return ids;
}

// ========== DATA ==========

const patientsData = [
  { name: 'Maria Silva Santos', cpf: '123.456.789-00', birthDate: '1985-03-15', phone: '(11) 98765-4321', email: 'maria.silva@email.com', allergies: 'Penicilina', notes: 'Paciente regular desde 2020', status: 'active' },
  { name: 'João Pedro Oliveira', cpf: '234.567.890-11', birthDate: '1990-07-22', phone: '(11) 91234-5678', email: 'joao.oliveira@email.com', allergies: '', notes: 'Tratamento ortodôntico em andamento', status: 'active' },
  { name: 'Ana Clara Ferreira', cpf: '345.678.901-22', birthDate: '1978-11-03', phone: '(11) 99876-5432', email: 'ana.ferreira@email.com', allergies: 'Latex', notes: 'Implante realizado em Jan/2024', status: 'active' },
  { name: 'Carlos Eduardo Lima', cpf: '456.789.012-33', birthDate: '1995-01-28', phone: '(11) 92345-6789', email: 'carlos.lima@email.com', allergies: '', notes: '', status: 'active' },
  { name: 'Beatriz Rodrigues', cpf: '567.890.123-44', birthDate: '2000-05-10', phone: '(11) 93456-7890', email: 'beatriz.rod@email.com', allergies: 'Ibuprofeno', notes: 'Clareamento concluído', status: 'active' },
  { name: 'Fernando Souza Costa', cpf: '678.901.234-55', birthDate: '1982-09-18', phone: '(11) 94567-8901', email: 'fernando.costa@email.com', allergies: '', notes: 'Prótese parcial superior', status: 'active' },
  { name: 'Luciana Martins Pereira', cpf: '789.012.345-66', birthDate: '1973-12-05', phone: '(11) 95678-9012', email: 'luciana.pereira@email.com', allergies: '', notes: '', status: 'active' },
  { name: 'Roberto Almeida Junior', cpf: '890.123.456-77', birthDate: '1968-04-30', phone: '(11) 96789-0123', email: 'roberto.almeida@email.com', allergies: 'Anestésicos com vasoconstritor', notes: 'Hipertenso - verificar PA antes dos procedimentos', status: 'active' },
  { name: 'Camila Santos Borges', cpf: '901.234.567-88', birthDate: '1992-08-14', phone: '(11) 97890-1234', email: 'camila.borges@email.com', allergies: '', notes: '', status: 'active' },
  { name: 'Ricardo Teixeira Nunes', cpf: '012.345.678-99', birthDate: '1987-06-25', phone: '(11) 98901-2345', email: 'ricardo.nunes@email.com', allergies: '', notes: 'Transferido de outra clínica', status: 'inactive' },
];

const doctors = ['Dr. Admin', 'Dra. Ana Silva'];

function buildAppointments(patientIds) {
  const configs = [
    // Past (completed) - more variety
    { pi: 0, proc: 'Avaliação', doc: 0, day: -30, time: '09:00', dur: 30, status: 'completed' },
    { pi: 0, proc: 'Limpeza', doc: 1, day: -20, time: '10:00', dur: 45, status: 'completed' },
    { pi: 1, proc: 'Avaliação', doc: 0, day: -25, time: '14:00', dur: 30, status: 'completed' },
    { pi: 1, proc: 'Ortodontia', doc: 1, day: -15, time: '09:30', dur: 60, status: 'completed' },
    { pi: 1, proc: 'Ortodontia', doc: 1, day: -8, time: '10:00', dur: 45, status: 'completed' },
    { pi: 2, proc: 'Implante', doc: 0, day: -45, time: '08:00', dur: 120, status: 'completed' },
    { pi: 2, proc: 'Implante - Acompanhamento', doc: 1, day: -30, time: '15:00', dur: 30, status: 'completed' },
    { pi: 3, proc: 'Restauração', doc: 1, day: -10, time: '11:00', dur: 45, status: 'completed' },
    { pi: 3, proc: 'Avaliação', doc: 0, day: -18, time: '09:00', dur: 30, status: 'completed' },
    { pi: 4, proc: 'Clareamento', doc: 0, day: -7, time: '15:00', dur: 60, status: 'completed' },
    { pi: 4, proc: 'Avaliação', doc: 1, day: -22, time: '14:00', dur: 30, status: 'completed' },
    { pi: 5, proc: 'Prótese', doc: 1, day: -12, time: '10:00', dur: 90, status: 'completed' },
    { pi: 5, proc: 'Limpeza', doc: 0, day: -35, time: '11:30', dur: 45, status: 'completed' },
    { pi: 6, proc: 'Canal', doc: 0, day: -5, time: '08:30', dur: 60, status: 'completed' },
    { pi: 6, proc: 'Avaliação', doc: 1, day: -20, time: '13:00', dur: 30, status: 'completed' },
    { pi: 7, proc: 'Avaliação', doc: 1, day: -3, time: '16:00', dur: 30, status: 'completed' },
    { pi: 7, proc: 'Radiografia', doc: 0, day: -11, time: '09:00', dur: 20, status: 'completed' },
    { pi: 3, proc: 'Limpeza', doc: 0, day: -2, time: '14:30', dur: 30, status: 'cancelled' },
    { pi: 8, proc: 'Avaliação', doc: 1, day: -6, time: '10:30', dur: 30, status: 'completed' },
    { pi: 2, proc: 'Limpeza', doc: 1, day: -14, time: '14:00', dur: 45, status: 'completed' },
    // Today - mix of statuses
    { pi: 0, proc: 'Restauração', doc: 0, day: 0, time: '08:00', dur: 45, status: 'confirmed' },
    { pi: 1, proc: 'Ortodontia', doc: 1, day: 0, time: '09:00', dur: 30, status: 'confirmed' },
    { pi: 3, proc: 'Avaliação', doc: 0, day: 0, time: '10:00', dur: 30, status: 'scheduled' },
    { pi: 5, proc: 'Prótese', doc: 1, day: 0, time: '11:00', dur: 60, status: 'scheduled' },
    { pi: 8, proc: 'Limpeza', doc: 0, day: 0, time: '14:00', dur: 30, status: 'confirmed' },
    { pi: 6, proc: 'Canal', doc: 1, day: 0, time: '15:00', dur: 60, status: 'scheduled' },
    { pi: 4, proc: 'Restauração', doc: 0, day: 0, time: '16:30', dur: 45, status: 'scheduled' },
    // Future - 2 weeks ahead
    { pi: 0, proc: 'Limpeza', doc: 1, day: 3, time: '09:00', dur: 30, status: 'scheduled' },
    { pi: 2, proc: 'Avaliação', doc: 0, day: 5, time: '10:00', dur: 30, status: 'scheduled' },
    { pi: 4, proc: 'Clareamento', doc: 0, day: 7, time: '14:00', dur: 60, status: 'scheduled' },
    { pi: 7, proc: 'Restauração', doc: 1, day: 10, time: '11:00', dur: 45, status: 'scheduled' },
    { pi: 1, proc: 'Ortodontia', doc: 1, day: 14, time: '09:00', dur: 30, status: 'scheduled' },
    { pi: 3, proc: 'Limpeza', doc: 0, day: 8, time: '15:30', dur: 45, status: 'scheduled' },
    { pi: 5, proc: 'Avaliação', doc: 1, day: 12, time: '14:00', dur: 30, status: 'scheduled' },
    { pi: 8, proc: 'Canal', doc: 0, day: 6, time: '08:30', dur: 75, status: 'scheduled' },
  ];

  return configs.map(c => ({
    patientId: patientIds[c.pi],
    patientName: patientsData[c.pi].name,
    doctor: doctors[c.doc],
    procedure: c.proc,
    date: c.day === 0 ? fmt(today) : c.day < 0 ? daysAgo(Math.abs(c.day)) : daysFromNow(c.day),
    time: c.time,
    duration: c.dur,
    notes: '',
    status: c.status,
  }));
}

function buildFinancial(patientIds) {
  const records = [];

  const incomes = [
    // Past income - paid
    { pi: 0, desc: 'Avaliação - Maria Silva Santos', amount: 150, day: -30, method: 'PIX', status: 'paid' },
    { pi: 0, desc: 'Limpeza - Maria Silva Santos', amount: 250, day: -20, method: 'Cartão de Crédito', status: 'paid' },
    { pi: 0, desc: 'Restauração - Maria Silva Santos', amount: 350, day: -12, method: 'PIX', status: 'paid' },
    { pi: 1, desc: 'Avaliação - João Pedro Oliveira', amount: 150, day: -25, method: 'Dinheiro', status: 'paid' },
    { pi: 1, desc: 'Ortodontia mensal - João Pedro Oliveira', amount: 450, day: -15, method: 'PIX', status: 'paid' },
    { pi: 1, desc: 'Ortodontia mensal - João Pedro Oliveira', amount: 450, day: -8, method: 'PIX', status: 'paid' },
    { pi: 2, desc: 'Implante dentário - Ana Clara Ferreira', amount: 3500, day: -45, method: 'Cartão de Crédito', status: 'paid' },
    { pi: 2, desc: 'Acompanhamento Implante - Ana Clara Ferreira', amount: 200, day: -30, method: 'PIX', status: 'paid' },
    { pi: 2, desc: 'Limpeza - Ana Clara Ferreira', amount: 250, day: -14, method: 'Dinheiro', status: 'paid' },
    { pi: 3, desc: 'Avaliação - Carlos Eduardo Lima', amount: 150, day: -18, method: 'Cartão de Débito', status: 'paid' },
    { pi: 3, desc: 'Restauração - Carlos Eduardo Lima', amount: 350, day: -10, method: 'Cartão de Crédito', status: 'paid' },
    { pi: 4, desc: 'Avaliação - Beatriz Rodrigues', amount: 150, day: -22, method: 'PIX', status: 'paid' },
    { pi: 4, desc: 'Clareamento - Beatriz Rodrigues', amount: 800, day: -7, method: 'PIX', status: 'paid' },
    { pi: 5, desc: 'Limpeza - Fernando Souza Costa', amount: 250, day: -35, method: 'Convênio', status: 'paid' },
    { pi: 5, desc: 'Prótese parcial - Fernando Souza Costa', amount: 2200, day: -12, method: 'Convênio', status: 'paid' },
    { pi: 5, desc: 'Prótese ajuste - Fernando Souza Costa', amount: 300, day: -3, method: 'Dinheiro', status: 'paid' },
    { pi: 6, desc: 'Avaliação - Luciana Martins Pereira', amount: 150, day: -20, method: 'PIX', status: 'paid' },
    { pi: 6, desc: 'Tratamento de canal - Luciana Martins', amount: 1200, day: -5, method: 'PIX', status: 'paid' },
    { pi: 7, desc: 'Avaliação - Roberto Almeida Junior', amount: 150, day: -11, method: 'Dinheiro', status: 'paid' },
    { pi: 7, desc: 'Radiografia - Roberto Almeida Junior', amount: 80, day: -3, method: 'PIX', status: 'paid' },
    { pi: 8, desc: 'Avaliação - Camila Santos Borges', amount: 150, day: -6, method: 'Cartão de Crédito', status: 'paid' },
    { pi: 8, desc: 'Limpeza - Camila Santos Borges', amount: 250, day: -2, method: 'PIX', status: 'paid' },
    // Today's transactions - pending/paid mix
    { pi: 0, desc: 'Restauração - Maria Silva Santos', amount: 350, day: 0, method: 'PIX', status: 'pending' },
    { pi: 1, desc: 'Ortodontia mensal - João Pedro Oliveira', amount: 450, day: 0, method: 'PIX', status: 'pending' },
    { pi: 5, desc: 'Prótese ajuste - Fernando Souza Costa', amount: 500, day: 0, method: 'Convênio', status: 'pending' },
    { pi: 8, desc: 'Limpeza - Camila Santos Borges', amount: 250, day: 0, method: 'PIX', status: 'pending' },
  ];

  incomes.forEach(inc => {
    records.push({
      type: 'income',
      description: inc.desc,
      amount: inc.amount,
      date: inc.day === 0 ? fmt(today) : daysAgo(Math.abs(inc.day)),
      status: inc.status,
      paymentMethod: inc.method,
      patientId: patientIds[inc.pi],
    });
  });

  const expenses = [
    // Recurring expenses
    { desc: 'Aluguel do consultório - Fevereiro', amount: 4500, day: -28, cat: 'Aluguel', status: 'paid' },
    { desc: 'Aluguel do consultório - Março', amount: 4500, day: 0, cat: 'Aluguel', status: 'pending' },
    { desc: 'Salário - Recepcionista', amount: 2800, day: -5, cat: 'Salários', status: 'paid' },
    { desc: 'Salário - Auxiliar', amount: 2200, day: -5, cat: 'Salários', status: 'paid' },
    // Materials and consumables
    { desc: 'Resina composta 3M (kit)', amount: 320, day: -22, cat: 'Materiais', status: 'paid' },
    { desc: 'Luvas descartáveis (5 caixas)', amount: 175, day: -18, cat: 'Materiais', status: 'paid' },
    { desc: 'Anestésico Mepivacaína (20un)', amount: 280, day: -6, cat: 'Materiais', status: 'paid' },
    { desc: 'Broca diamantada (kit)', amount: 190, day: -1, cat: 'Materiais', status: 'paid' },
    { desc: 'Fio de Sutura 4-0 (10un)', amount: 85, day: -4, cat: 'Materiais', status: 'paid' },
    { desc: 'Ácido Fosfórico 37% (5 un)', amount: 125, day: -12, cat: 'Materiais', status: 'paid' },
    // Maintenance and utilities
    { desc: 'Manutenção autoclave', amount: 450, day: -8, cat: 'Manutenção', status: 'paid' },
    { desc: 'Manutenção fotopolimerizador', amount: 250, day: -20, cat: 'Manutenção', status: 'paid' },
    { desc: 'Energia elétrica', amount: 520, day: -2, cat: 'Utilidades', status: 'paid' },
    { desc: 'Água/Esgoto', amount: 150, day: -2, cat: 'Utilidades', status: 'paid' },
    { desc: 'Internet/Telefone', amount: 180, day: -10, cat: 'Utilidades', status: 'paid' },
    // Marketing
    { desc: 'Google Ads - Fevereiro', amount: 350, day: -14, cat: 'Marketing', status: 'paid' },
    { desc: 'Instagram Ads', amount: 200, day: -7, cat: 'Marketing', status: 'paid' },
    // Miscellaneous
    { desc: 'Limpeza geral do consultório', amount: 300, day: -11, cat: 'Outros', status: 'paid' },
    { desc: 'Café/Água gelada (reposição)', amount: 80, day: -3, cat: 'Outros', status: 'paid' },
  ];

  expenses.forEach(exp => {
    records.push({
      type: 'expense',
      description: exp.desc,
      amount: exp.amount,
      date: exp.day === 0 ? fmt(today) : daysAgo(Math.abs(exp.day)),
      status: exp.status,
      category: exp.cat,
    });
  });

  return records;
}

const inventoryData = [
  { name: 'Resina Composta Z350 3M', quantity: 12, minStock: 5, unit: 'un', category: 'Materiais', lastEntry: daysAgo(22) },
  { name: 'Luvas de Procedimento (cx 100)', quantity: 8, minStock: 10, unit: 'cx', category: 'Consumíveis', lastEntry: daysAgo(18) },
  { name: 'Anestésico Mepivacaína 2%', quantity: 35, minStock: 20, unit: 'un', category: 'Medicamentos', lastEntry: daysAgo(6) },
  { name: 'Sugador Descartável (pct 40)', quantity: 15, minStock: 5, unit: 'pct', category: 'Consumíveis', lastEntry: daysAgo(25) },
  { name: 'Fio de Sutura 4-0', quantity: 3, minStock: 5, unit: 'un', category: 'Materiais', lastEntry: daysAgo(40) },
  { name: 'Ionômero de Vidro Vitro Fil', quantity: 6, minStock: 3, unit: 'un', category: 'Materiais', lastEntry: daysAgo(15) },
  { name: 'Broca Diamantada KG Sorensen', quantity: 20, minStock: 10, unit: 'un', category: 'Materiais', lastEntry: daysAgo(1) },
  { name: 'Algodão Hidrófilo (rolo 500g)', quantity: 4, minStock: 3, unit: 'un', category: 'Consumíveis', lastEntry: daysAgo(30) },
  { name: 'Cimento Provisório Temp Bond', quantity: 2, minStock: 3, unit: 'un', category: 'Materiais', lastEntry: daysAgo(50) },
  { name: 'Ácido Fosfórico 37%', quantity: 18, minStock: 8, unit: 'un', category: 'Materiais', lastEntry: daysAgo(12) },
  { name: 'Máscara Descartável (cx 50)', quantity: 1, minStock: 5, unit: 'cx', category: 'Consumíveis', lastEntry: daysAgo(35) },
  { name: 'Gaze Estéril (pct 10)', quantity: 25, minStock: 10, unit: 'pct', category: 'Consumíveis', lastEntry: daysAgo(8) },
  { name: 'Eucaliptol (frasco 20ml)', quantity: 7, minStock: 3, unit: 'ml', category: 'Medicamentos', lastEntry: daysAgo(20) },
  { name: 'Hidróxido de Cálcio PA', quantity: 4, minStock: 2, unit: 'un', category: 'Medicamentos', lastEntry: daysAgo(28) },
  { name: 'Fotopolimerizador LED (bateria)', quantity: 2, minStock: 1, unit: 'un', category: 'Equipamentos', lastEntry: daysAgo(90) },
];

function buildOdontograms(patientIds) {
  return [
    { patientId: patientIds[0], teeth: { 16: 'restored', 26: 'restored', 36: 'cavity', 46: 'restored', 18: 'missing', 28: 'missing' } },
    { patientId: patientIds[1], teeth: { 14: 'restored', 24: 'cavity', 35: 'restored', 45: 'restored', 17: 'crown', 27: 'root_canal' } },
    { patientId: patientIds[2], teeth: { 21: 'implant', 36: 'crown', 46: 'restored', 18: 'missing', 28: 'missing', 38: 'missing', 48: 'missing' } },
    { patientId: patientIds[5], teeth: { 11: 'crown', 12: 'crown', 13: 'crown', 21: 'crown', 22: 'crown', 23: 'crown', 37: 'restored', 47: 'restored' } },
    { patientId: patientIds[6], teeth: { 15: 'root_canal', 25: 'restored', 36: 'root_canal', 46: 'cavity', 18: 'missing', 48: 'missing' } },
    { patientId: patientIds[7], teeth: { 16: 'crown', 26: 'crown', 36: 'restored', 46: 'restored', 17: 'missing', 27: 'missing', 37: 'restored', 47: 'root_canal' } },
  ];
}

function buildEvolutions(patientIds) {
  return [
    { patientId: patientIds[0], date: daysAgo(30), doctor: 'Dr. Admin', procedure: 'Avaliação inicial', notes: 'Paciente apresenta boa higiene bucal geral. Cárie ativa no dente 36. Restaurações antigas nos dentes 16, 26 e 46 em bom estado. Terceiros molares superiores ausentes. Plano: restauração dente 36 + limpeza.', files: [] },
    { patientId: patientIds[0], date: daysAgo(20), doctor: 'Dra. Ana Silva', procedure: 'Profilaxia + Raspagem', notes: 'Profilaxia completa realizada. Raspagem supra-gengival nos quadrantes inferiores. Orientação de escovação com técnica de Bass. Prescrito enxaguante bucal com clorexidina 0,12% por 7 dias.', files: [] },
    { patientId: patientIds[1], date: daysAgo(25), doctor: 'Dr. Admin', procedure: 'Avaliação ortodôntica', notes: 'Paciente com apinhamento anterior inferior e mordida cruzada posterior esquerda. Plano de tratamento: aparelho ortodôntico fixo metálico. Duração estimada: 24 meses. Solicitada documentação ortodôntica completa.', files: [] },
    { patientId: patientIds[1], date: daysAgo(15), doctor: 'Dra. Ana Silva', procedure: 'Colagem de braquetes', notes: 'Colagem de braquetes metálicos de 15 a 25 e 35 a 45. Arco NiTi 0.014 superior e inferior. Paciente orientado sobre higiene com aparelho, uso do fio dental com passa-fio e escova interdental. Retorno em 30 dias para ativação.', files: [] },
    { patientId: patientIds[2], date: daysAgo(45), doctor: 'Dr. Admin', procedure: 'Cirurgia de implante', notes: 'Implante Straumann BLT 4.1x10mm instalado na região do dente 21. Torque de inserção: 35Ncm. Pilar de cicatrização instalado. Prescrito: Amoxicilina 500mg 8/8h por 7 dias, Nimesulida 100mg 12/12h por 5 dias. Sutura com fio nylon 5-0. Retorno em 10 dias para remoção de sutura.', files: [] },
    { patientId: patientIds[3], date: daysAgo(10), doctor: 'Dra. Ana Silva', procedure: 'Restauração direta', notes: 'Restauração em resina composta (Z350 3M, cor A2) no dente 46 - face oclusal e mesial. Anestesia: bloqueio do nervo alveolar inferior com Mepivacaína 2% c/ adrenalina 1:100.000. Isolamento absoluto. Condicionamento ácido + adesivo Single Bond. Restauração em incrementos. Ajuste oclusal e polimento final.', files: [] },
    { patientId: patientIds[4], date: daysAgo(7), doctor: 'Dr. Admin', procedure: 'Clareamento em consultório', notes: 'Sessão de clareamento com peróxido de hidrogênio 35% (3 aplicações de 15 min). Cor inicial: A3.5 (escala Vita). Cor final após sessão: A2. Prescrito gel de clareamento caseiro peróxido de carbamida 16% para uso noturno por 14 dias. Moldeira entregue. Orientado evitar alimentos com corante por 48h.', files: [] },
    { patientId: patientIds[5], date: daysAgo(12), doctor: 'Dra. Ana Silva', procedure: 'Prótese fixa', notes: 'Cimentação definitiva de prótese fixa metalocerâmica de 6 elementos (13 a 23). Cimentação com ionômero de vidro. Oclusão verificada - sem interferências. Paciente orientado sobre higiene com fio dental passa-fio e escova interdental. Controle em 7 dias.', files: [] },
    { patientId: patientIds[6], date: daysAgo(5), doctor: 'Dr. Admin', procedure: 'Tratamento endodôntico', notes: 'Tratamento endodôntico do dente 36 - 3 canais (MV, ML, D). Instrumentação rotatória com limas ProTaper. Irrigação com NaOCl 2,5%. Medicação intracanal: Ca(OH)2. Restauração provisória com Coltosol. Retorno em 15 dias para obturação.', files: [] },
    { patientId: patientIds[7], date: daysAgo(3), doctor: 'Dra. Ana Silva', procedure: 'Avaliação', notes: 'PA aferida: 150/90 mmHg (hipertenso controlado). Paciente em uso de Losartana 50mg. Avaliação geral: restaurações antigas necessitam acompanhamento. Coroas nos dentes 16 e 26 com adaptação adequada. Dente 47 com sensibilidade ao frio - possível comprometimento pulpar. Solicitada radiografia periapical.', files: [] },
  ];
}

function buildScannedDocuments(patientIds) {
  const consultationTypes = ['Avaliação', 'Limpeza', 'Restauração', 'Canal', 'Clareamento', 'Prótese', 'Ortodontia', 'Implante'];
  const confidenceRanges = { 'Avaliação': [75, 95], 'Limpeza': [70, 85], 'Restauração': [80, 95], 'Canal': [85, 98], 'Clareamento': [70, 90], 'Prótese': [75, 92], 'Ortodontia': [65, 85], 'Implante': [80, 95] };
  const observationsByType = {
    'Avaliação': 'Documentação inicial completa. Recomenda-se planejamento terapêutico detalhado.',
    'Limpeza': 'Acúmulo de placa e cálculo detectados. Higienização recomendada.',
    'Restauração': 'Lesão cariosa confirmada. Restauração em resina indicada.',
    'Canal': 'Comprometimento pulpar detectado. Endodontia necessária.',
    'Clareamento': 'Descoloração dentária. Clareamento em consultório indicado.',
    'Prótese': 'Preparo para prótese identificado. Dimensões adequadas.',
    'Ortodontia': 'Maloclusão detectada. Análise cefalométrica recomendada.',
    'Implante': 'Espaço edêntulo confirmado. Volume ósseo adequado para implante.',
  };

  const docs = [];
  const names = patientsData.map(p => p.name);

  // Generate 50+ scanned documents spread across the last 30 days with varied patterns
  for (let i = 0; i < 50; i++) {
    const daysBack = Math.floor(Math.random() * 30);
    const pi = Math.floor(Math.random() * 8); // first 8 active patients
    const ctype = consultationTypes[Math.floor(Math.random() * consultationTypes.length)];
    const isAnalyzed = daysBack > 1; // Most documents are analyzed, fewer pending
    const status = isAnalyzed ? 'analyzed' : 'pending_analysis';
    const fileTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    const fileType = fileTypes[Math.floor(Math.random() * fileTypes.length)];
    const ext = fileType === 'application/pdf' ? 'pdf' : fileType === 'image/jpeg' ? 'jpg' : 'png';
    const fileSize = Math.floor(Math.random() * 4500) + 300;

    // More realistic confidence ranges per consultation type
    const [minConf, maxConf] = confidenceRanges[ctype];
    const confidence = Math.floor(Math.random() * (maxConf - minConf + 1)) + minConf;

    const doc = {
      fileName: `DOC_${ctype.replace(/[^a-zà-úA-ZÀ-Ü0-9]/g, '').substring(0, 6)}_${names[pi].split(' ')[0]}_${daysAgo(daysBack)}.${ext}`,
      fileType,
      fileSize,
      fileData: null,
      date: daysAgo(daysBack),
      status,
      analysisResult: status === 'analyzed' ? {
        diagnosed: ctype,
        confidence: confidence,
        teeth: Math.random() > 0.4 ? [11, 12, 21, 22, 36, 46][Math.floor(Math.random() * 6)] : null,
        observations: observationsByType[ctype] || 'Análise automática realizada com sucesso.',
      } : null,
      consultationType: ctype,
      patientName: names[pi],
      notes: status === 'analyzed' ? `Processado em ${daysBack} dia(s). Confiança: ${confidence}%.` : 'Aguardando processamento pela IA.',
    };
    docs.push(doc);
  }

  // Sort by date descending
  docs.sort((a, b) => b.date.localeCompare(a.date));
  return docs;
}

// ========== MAIN ==========
async function main() {
  console.log('🌱 Iniciando seed do Firestore...\n');

  // Authenticate first (rules require auth)
  const email = process.argv[2] || await prompt('Email da conta Firebase: ');
  const password = process.argv[3] || await prompt('Senha: ');

  console.log('Autenticando...');
  try {
    await signInWithEmailAndPassword(auth, email, password);
  } catch (err) {
    if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
      console.log('Usuário não encontrado, criando conta...');
      await createUserWithEmailAndPassword(auth, email, password);
    } else {
      throw err;
    }
  }
  // Ensure admin user profile exists
  await setDoc(doc(db, 'users', auth.currentUser.uid), {
    name: 'Administrador', email, role: 'admin', specialty: 'Clínica Geral',
    createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  });
  // Small delay to let rules see the profile
  await new Promise(r => setTimeout(r, 2000));
  console.log(`  ✅ Autenticado como ${auth.currentUser.email}\n`);

  console.log('Limpando coleções existentes...');
  for (const c of ['patients', 'appointments', 'financial', 'inventory', 'odontograms', 'evolutions', 'scanned_documents']) {
    await clearCollection(c);
  }
  console.log('');

  console.log('Populando dados...');
  const patientIds = await seedCollection('patients', patientsData);
  const appts = buildAppointments(patientIds);
  await seedCollection('appointments', appts);
  const fin = buildFinancial(patientIds);
  await seedCollection('financial', fin);
  await seedCollection('inventory', inventoryData);
  await seedCollection('odontograms', buildOdontograms(patientIds));
  const evos = buildEvolutions(patientIds);
  await seedCollection('evolutions', evos);
  const scannedDocs = buildScannedDocuments(patientIds);
  await seedCollection('scanned_documents', scannedDocs);

  console.log('\n🎉 Seed completo! Dados de demonstração no Firestore.');
  console.log(`\n  • ${patientsData.length} pacientes (${patientsData.filter(p => p.status === 'active').length} ativos)`);
  console.log(`  • ${appts.length} consultas (7 hoje, distribuídas nos próximos 14 dias)`);
  console.log(`  • ${fin.length} registros financeiros (receitas + despesas)`);
  console.log(`  • ${inventoryData.length} itens de estoque`);
  console.log(`  • 6 odontogramas`);
  console.log(`  • ${evos.length} evoluções clínicas`);
  console.log(`  • ${scannedDocs.length} documentos digitalizados (últimos 30 dias)`);

  process.exit(0);
}

main().catch(err => { console.error('❌ Erro:', err); process.exit(1); });
