import { getData, setData } from './helpers';

const today = new Date().toISOString().split('T')[0];
const fmt = (d) => d.toISOString().split('T')[0];
const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return fmt(d); };
const daysFromNow = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return fmt(d); };

const patientsData = [
  { id: 'p1', name: 'Maria Silva Santos', cpf: '123.456.789-00', birthDate: '1985-03-15', phone: '(11) 98765-4321', email: 'maria.silva@email.com', allergies: 'Penicilina', notes: 'Paciente regular desde 2020', status: 'active', createdAt: daysAgo(90) },
  { id: 'p2', name: 'João Pedro Oliveira', cpf: '234.567.890-11', birthDate: '1990-07-22', phone: '(11) 91234-5678', email: 'joao.oliveira@email.com', allergies: '', notes: 'Tratamento ortodôntico em andamento', status: 'active', createdAt: daysAgo(60) },
  { id: 'p3', name: 'Ana Clara Ferreira', cpf: '345.678.901-22', birthDate: '1978-11-03', phone: '(11) 99876-5432', email: 'ana.ferreira@email.com', allergies: 'Latex', notes: 'Implante realizado em Jan/2024', status: 'active', createdAt: daysAgo(120) },
  { id: 'p4', name: 'Carlos Eduardo Lima', cpf: '456.789.012-33', birthDate: '1995-01-28', phone: '(11) 92345-6789', email: 'carlos.lima@email.com', allergies: '', notes: '', status: 'active', createdAt: daysAgo(45) },
  { id: 'p5', name: 'Beatriz Rodrigues', cpf: '567.890.123-44', birthDate: '2000-05-10', phone: '(11) 93456-7890', email: 'beatriz.rod@email.com', allergies: 'Ibuprofeno', notes: 'Clareamento concluído', status: 'active', createdAt: daysAgo(75) },
  { id: 'p6', name: 'Fernando Souza Costa', cpf: '678.901.234-55', birthDate: '1982-09-18', phone: '(11) 94567-8901', email: 'fernando.costa@email.com', allergies: '', notes: 'Prótese parcial superior', status: 'active', createdAt: daysAgo(100) },
  { id: 'p7', name: 'Luciana Martins Pereira', cpf: '789.012.345-66', birthDate: '1973-12-05', phone: '(11) 95678-9012', email: 'luciana.pereira@email.com', allergies: '', notes: '', status: 'active', createdAt: daysAgo(80) },
  { id: 'p8', name: 'Roberto Almeida Junior', cpf: '890.123.456-77', birthDate: '1968-04-30', phone: '(11) 96789-0123', email: 'roberto.almeida@email.com', allergies: 'Anestésicos com vasoconstritor', notes: 'Hipertenso', status: 'active', createdAt: daysAgo(110) },
  { id: 'p9', name: 'Camila Santos Borges', cpf: '901.234.567-88', birthDate: '1992-08-14', phone: '(11) 97890-1234', email: 'camila.borges@email.com', allergies: '', notes: '', status: 'active', createdAt: daysAgo(50) },
  { id: 'p10', name: 'Ricardo Teixeira Nunes', cpf: '012.345.678-99', birthDate: '1987-06-25', phone: '(11) 98901-2345', email: 'ricardo.nunes@email.com', allergies: '', notes: 'Transferido', status: 'inactive', createdAt: daysAgo(150) },
];

function buildAppointments() {
  const doctors = ['Dr. Admin', 'Dra. Ana Silva'];
  const procedures = ['Avaliação', 'Limpeza', 'Restauração', 'Canal', 'Clareamento', 'Prótese', 'Ortodontia', 'Implante', 'Radiografia', 'Ajuste'];
  const statuses = ['scheduled', 'confirmed', 'completed', 'cancelled', 'no_show'];
  const notes = ['', '', '', 'Paciente relatou sensibilidade', 'Retorno para avaliação', 'Encaminhado ao especialista', 'Procedimento adiado'];

  const times = ['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30'];
  const durations = [30, 30, 30, 45, 45, 45, 60, 60, 60, 90, 90, 120];

  const configs = [];

  // Past 45 days - appointments every few days, mix of statuses
  for (let day = -45; day < 0; day++) {
    if (day % 2 !== 0 && day % 3 !== 0) continue; // not every day
    const count = Math.floor(Math.random() * 4) + 2; // 2-5 per day
    const usedTimes = new Set();
    for (let j = 0; j < count; j++) {
      const pi = Math.floor(Math.random() * 9);
      const ti = Math.floor(Math.random() * times.length);
      if (usedTimes.has(ti)) continue;
      usedTimes.add(ti);
      const isOld = day < -3;
      const st = isOld ? (Math.random() > 0.15 ? 'completed' : (Math.random() > 0.5 ? 'cancelled' : 'no_show')) : 'completed';
      configs.push({
        pi, proc: procedures[Math.floor(Math.random() * procedures.length)],
        doc: Math.floor(Math.random() * 2), day, time: times[ti],
        dur: durations[Math.floor(Math.random() * durations.length)], status: st,
        notes: st === 'completed' ? '' : notes[Math.floor(Math.random() * notes.length)],
      });
    }
  }

  // TODAY - 7-9 appointments spread across the day
  const todayTimes = ['08:00', '08:30', '09:00', '09:30', '10:00', '11:00', '11:30', '13:00', '14:00', '14:30', '15:00', '16:00', '16:30', '17:00'];
  const todayCount = Math.floor(Math.random() * 3) + 7;
  const usedToday = new Set();
  for (let j = 0; j < todayCount; j++) {
    const ti = Math.floor(Math.random() * todayTimes.length);
    if (usedToday.has(ti)) continue;
    usedToday.add(ti);
    const pi = Math.floor(Math.random() * 9);
    const st = Math.random() > 0.3 ? 'confirmed' : 'scheduled';
    configs.push({
      pi, proc: procedures[Math.floor(Math.random() * procedures.length)],
      doc: Math.floor(Math.random() * 2), day: 0, time: todayTimes[ti],
      dur: durations[Math.floor(Math.random() * durations.length)], status: st,
      notes: '',
    });
  }

  // NEXT 30 days - 3-6 appointments per day, spaced out
  for (let day = 1; day <= 30; day++) {
    if (day % 2 !== 0 && day % 3 !== 0) continue;
    const count = Math.floor(Math.random() * 4) + 2;
    const usedFut = new Set();
    for (let j = 0; j < count; j++) {
      const pi = Math.floor(Math.random() * 9);
      const ti = Math.floor(Math.random() * times.length);
      if (usedFut.has(ti)) continue;
      usedFut.add(ti);
      configs.push({
        pi, proc: procedures[Math.floor(Math.random() * procedures.length)],
        doc: Math.floor(Math.random() * 2), day, time: times[ti],
        dur: durations[Math.floor(Math.random() * durations.length)], status: 'scheduled',
        notes: Math.random() > 0.8 ? notes[Math.floor(Math.random() * notes.length)] : '',
      });
    }
  }

  return configs.map((c, idx) => ({
    id: `apt${idx}`,
    patientId: patientsData[c.pi].id,
    patientName: patientsData[c.pi].name,
    doctor: doctors[c.doc],
    procedure: c.proc,
    date: c.day === 0 ? today : c.day < 0 ? daysAgo(Math.abs(c.day)) : daysFromNow(c.day),
    time: c.time,
    duration: c.dur,
    notes: c.notes || '',
    status: c.status,
  }));
}

function buildFinancial() {
  const records = [];
  const incomes = [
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
    // TODAY PENDING
    { pi: 0, desc: 'Restauração - Maria Silva Santos', amount: 350, day: 0, method: 'PIX', status: 'pending' },
    { pi: 1, desc: 'Ortodontia mensal - João Pedro Oliveira', amount: 450, day: 0, method: 'PIX', status: 'pending' },
    { pi: 5, desc: 'Prótese ajuste - Fernando Souza Costa', amount: 500, day: 0, method: 'Convênio', status: 'pending' },
    { pi: 8, desc: 'Limpeza - Camila Santos Borges', amount: 250, day: 0, method: 'PIX', status: 'pending' },
  ];

  incomes.forEach((inc, idx) => {
    records.push({
      id: `fin-income-${idx}`,
      type: 'income',
      description: inc.desc,
      amount: inc.amount,
      date: inc.day === 0 ? today : daysAgo(Math.abs(inc.day)),
      status: inc.status,
      paymentMethod: inc.method,
      patientId: patientsData[inc.pi].id,
    });
  });

  const expenses = [
    { desc: 'Aluguel do consultório - Fevereiro', amount: 4500, day: -28, cat: 'Aluguel', status: 'paid' },
    { desc: 'Aluguel do consultório - Março', amount: 4500, day: 0, cat: 'Aluguel', status: 'pending' },
    { desc: 'Salário - Recepcionista', amount: 2800, day: -5, cat: 'Salários', status: 'paid' },
    { desc: 'Salário - Auxiliar', amount: 2200, day: -5, cat: 'Salários', status: 'paid' },
    { desc: 'Resina composta 3M (kit)', amount: 320, day: -22, cat: 'Materiais', status: 'paid' },
    { desc: 'Luvas descartáveis (5 caixas)', amount: 175, day: -18, cat: 'Materiais', status: 'paid' },
    { desc: 'Anestésico Mepivacaína (20un)', amount: 280, day: -6, cat: 'Materiais', status: 'paid' },
    { desc: 'Broca diamantada (kit)', amount: 190, day: -1, cat: 'Materiais', status: 'paid' },
    { desc: 'Fio de Sutura 4-0 (10un)', amount: 85, day: -4, cat: 'Materiais', status: 'paid' },
    { desc: 'Ácido Fosfórico 37% (5 un)', amount: 125, day: -12, cat: 'Materiais', status: 'paid' },
    { desc: 'Manutenção autoclave', amount: 450, day: -8, cat: 'Manutenção', status: 'paid' },
    { desc: 'Manutenção fotopolimerizador', amount: 250, day: -20, cat: 'Manutenção', status: 'paid' },
    { desc: 'Energia elétrica', amount: 520, day: -2, cat: 'Utilidades', status: 'paid' },
    { desc: 'Água/Esgoto', amount: 150, day: -2, cat: 'Utilidades', status: 'paid' },
    { desc: 'Internet/Telefone', amount: 180, day: -10, cat: 'Utilidades', status: 'paid' },
    { desc: 'Google Ads - Fevereiro', amount: 350, day: -14, cat: 'Marketing', status: 'paid' },
    { desc: 'Instagram Ads', amount: 200, day: -7, cat: 'Marketing', status: 'paid' },
    { desc: 'Limpeza geral do consultório', amount: 300, day: -11, cat: 'Outros', status: 'paid' },
    { desc: 'Café/Água gelada (reposição)', amount: 80, day: -3, cat: 'Outros', status: 'paid' },
  ];

  expenses.forEach((exp, idx) => {
    records.push({
      id: `fin-expense-${idx}`,
      type: 'expense',
      description: exp.desc,
      amount: exp.amount,
      date: exp.day === 0 ? today : daysAgo(Math.abs(exp.day)),
      status: exp.status,
      category: exp.cat,
    });
  });

  return records;
}

function buildScannedDocuments() {
  const consultationTypes = ['Avaliação', 'Limpeza', 'Restauração', 'Canal', 'Clareamento', 'Prótese', 'Ortodontia', 'Implante'];
  const confidenceRanges = {
    'Avaliação': [75, 95], 'Limpeza': [70, 85], 'Restauração': [80, 95], 'Canal': [85, 98],
    'Clareamento': [70, 90], 'Prótese': [75, 92], 'Ortodontia': [65, 85], 'Implante': [80, 95]
  };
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

  for (let i = 0; i < 50; i++) {
    const daysBack = Math.floor(Math.random() * 30);
    const pi = Math.floor(Math.random() * 8);
    const ctype = consultationTypes[Math.floor(Math.random() * consultationTypes.length)];
    const isAnalyzed = daysBack > 1;
    const status = isAnalyzed ? 'analyzed' : 'pending_analysis';
    const fileTypes = ['application/pdf', 'image/jpeg', 'image/png'];
    const fileType = fileTypes[Math.floor(Math.random() * fileTypes.length)];
    const ext = fileType === 'application/pdf' ? 'pdf' : fileType === 'image/jpeg' ? 'jpg' : 'png';
    const fileSize = Math.floor(Math.random() * 4500) + 300;

    const [minConf, maxConf] = confidenceRanges[ctype];
    const confidence = Math.floor(Math.random() * (maxConf - minConf + 1)) + minConf;

    docs.push({
      id: `doc${i}`,
      fileName: `DOC_${ctype.replace(/[^a-zà-úA-ZÀ-Ü0-9]/g, '').substring(0, 6)}_${names[pi].split(' ')[0]}_${daysAgo(daysBack)}.${ext}`,
      fileType,
      fileSize,
      fileData: null,
      date: daysAgo(daysBack),
      status,
      analysisResult: status === 'analyzed' ? {
        diagnosed: ctype,
        confidence,
        teeth: Math.random() > 0.4 ? [11, 12, 21, 22, 36, 46][Math.floor(Math.random() * 6)] : null,
        observations: observationsByType[ctype],
      } : null,
      consultationType: ctype,
      patientName: names[pi],
      notes: status === 'analyzed' ? `Processado. Confiança: ${confidence}%.` : 'Aguardando processamento.',
    });
  }

  docs.sort((a, b) => b.date.localeCompare(a.date));
  return docs;
}

function buildExams() {
  return [
    {
      tipo: 'Periódico',
      funcionario: 'Carlos Eduardo Silva',
      dtNasc: '1990-05-20',
      cpf: '123.456.789-00',
      cargo: 'Operador de Máquinas',
      setor: 'Produção',
      rg: '2345678-9',
      tempoServico: '2 anos',
      empresa: 'CHECK UP HOSPITAL LTDA',
      cnpjEmpresa: '12.345.678/0001-00',
      emitente: 'Dr. Admin',
      coordenador: 'Enfermeira Sofia',
      dataExame: daysAgo(15),
      status: 'completed',
      procedimentos: {
        'Audiometria Tonal': { checked: true, data: daysAgo(15) },
        'Acuidade Visual': { checked: true, data: daysAgo(15) },
      },
      riscos: { 'Ruído': true, 'Esforço Físico': true },
      audioOD_VA: { f500: '25', f1000: '20', f2000: '25', f3000: '30', f4000: '35', f6000: '30', f8000: '25' },
      audioOD_VO: { f500: '20', f1000: '20', f2000: '20', f3000: '', f4000: '', f6000: '', f8000: '' },
      audioOE_VA: { f500: '20', f1000: '25', f2000: '20', f3000: '25', f4000: '30', f6000: '30', f8000: '20' },
      audioOE_VO: { f500: '20', f1000: '20', f2000: '20', f3000: '', f4000: '', f6000: '', f8000: '' },
      usaOculos: 'S',
      snellen_sc_od: '20/25',
      snellen_sc_oe: '20/30',
      snellen_cc_od: '20/20',
      snellen_cc_oe: '20/25',
      peso: '78',
      altura: '175',
      pulso: '72',
      pa: '120x80',
      temperatura: '36.5',
      boptipo: 'Normolíneo',
      cardioResp: 'Normal',
      colunaVert: 'Normal',
      membrosInf: 'Normal',
      membrosSuper: 'Normal',
      cabecaPescoco: 'Normal',
      abdomen: 'Normal',
      usaEPI: 'Sim',
      observacoes: 'Colaborador apto para função. Audiometria dentro dos limites aceitáveis.',
      dataAtendimento: daysAgo(15),
      conclusao: 'apto',
      aptoAltura: true,
      repetirASO: daysFromNow(365),
      createdAt: daysAgo(15),
    },
    {
      tipo: 'Admissional',
      funcionario: 'Maria Fernanda Souza',
      dtNasc: '1985-11-03',
      cpf: '234.567.890-11',
      cargo: 'Aux. Administrativo',
      setor: 'Administrativo',
      rg: '3456789-1',
      tempoServico: '',
      empresa: 'AMAZON PARK HOTEL RESORT EIRELI',
      cnpjEmpresa: '23.456.789/0001-11',
      emitente: 'Dr. Admin',
      coordenador: 'Enfermeira Sofia',
      dataExame: daysAgo(5),
      status: 'completed',
      procedimentos: {
        'Audiometria Tonal': { checked: true, data: daysAgo(5) },
        'Acuidade Visual': { checked: true, data: daysAgo(5) },
      },
      riscos: { 'Postura Ergonômica': true, 'Repetitividade': true },
      audioOD_VA: { f500: '15', f1000: '15', f2000: '20', f3000: '15', f4000: '20', f6000: '15', f8000: '15' },
      audioOD_VO: { f500: '15', f1000: '15', f2000: '15', f3000: '', f4000: '', f6000: '', f8000: '' },
      audioOE_VA: { f500: '20', f1000: '15', f2000: '15', f3000: '20', f4000: '15', f6000: '20', f8000: '15' },
      audioOE_VO: { f500: '15', f1000: '15', f2000: '15', f3000: '', f4000: '', f6000: '', f8000: '' },
      usaOculos: 'N',
      snellen_sc_od: '20/20',
      snellen_sc_oe: '20/20',
      peso: '62',
      altura: '165',
      pulso: '68',
      pa: '110x70',
      temperatura: '36.4',
      boptipo: 'Normolíneo',
      cardioResp: 'Normal',
      colunaVert: 'Normal',
      membrosInf: 'Normal',
      membrosSuper: 'Normal',
      cabecaPescoco: 'Normal',
      abdomen: 'Normal',
      usaEPI: 'Sim',
      observacoes: 'Admissional sem alterações.',
      dataAtendimento: daysAgo(5),
      conclusao: 'apto',
      aptoAltura: false,
      repetirASO: daysFromNow(365),
      createdAt: daysAgo(5),
    },
    {
      tipo: 'Demissional',
      funcionario: 'João Pedro Oliveira',
      dtNasc: '1992-07-14',
      cpf: '345.678.901-22',
      cargo: 'Técnico de Segurança',
      setor: 'SESMT',
      rg: '4567890-2',
      tempoServico: '1 ano e 5 meses',
      empresa: 'AUCON SERVIÇOS ELETRÔNICOS LTDA',
      cnpjEmpresa: '34.567.890/0001-22',
      emitente: 'Dr. Admin',
      coordenador: 'Enfermeira Sofia',
      dataExame: daysAgo(2),
      status: 'pending',
      procedimentos: {
        'Audiometria Tonal': { checked: true, data: daysAgo(2) },
        'Acuidade Visual': { checked: true, data: daysAgo(2) },
        'Exame Cardiológico': { checked: true, data: daysAgo(2) },
      },
      riscos: { 'Ruído': true, 'Produtos Químicos': true, 'Altura': true },
      audioOD_VA: { f500: '30', f1000: '35', f2000: '40', f3000: '45', f4000: '50', f6000: '45', f8000: '35' },
      audioOD_VO: { f500: '25', f1000: '25', f2000: '30', f3000: '', f4000: '', f6000: '', f8000: '' },
      audioOE_VA: { f500: '25', f1000: '30', f2000: '35', f3000: '40', f4000: '45', f6000: '40', f8000: '30' },
      audioOE_VO: { f500: '25', f1000: '25', f2000: '25', f3000: '', f4000: '', f6000: '', f8000: '' },
      usaOculos: 'S',
      snellen_sc_od: '20/30',
      snellen_sc_oe: '20/40',
      snellen_cc_od: '20/20',
      snellen_cc_oe: '20/25',
      peso: '85',
      altura: '182',
      pulso: '76',
      pa: '130x85',
      temperatura: '36.7',
      boptipo: 'Normolíneo',
      cardioResp: 'Normal',
      colunaVert: 'Normal',
      membrosInf: 'Normal',
      membrosSuper: 'Normal',
      cabecaPescoco: 'Normal',
      abdomen: 'Normal',
      usaEPI: 'Sim',
      observacoes: 'Demissional. Audiometria com perda leve em altas frequências OD. Encaminhado para avaliação complementar.',
      dataAtendimento: daysAgo(2),
      conclusao: 'inapto',
      aptoAltura: false,
      repetirASO: '',
      createdAt: daysAgo(2),
    },
  ];
}

function shouldSeed(key) {
  const data = getData(key);
  return !Array.isArray(data) || data.length === 0;
}

export function initializeMockData() {
  console.log('🌱 Inicializando dados mock...');
  
  if (shouldSeed('funcionarios')) {
    console.log('👷 Criando funcionários...');
    setData('funcionarios', [
      {
        id: '__mock_func_1',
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
        id: '__mock_func_2',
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
        id: '__mock_func_3',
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

  if (shouldSeed('patients')) {
    console.log('📝 Criando pacientes...');
    setData('patients', patientsData);
  }
  
  if (shouldSeed('appointments')) {
    console.log('📅 Criando agendamentos...');
    const appointments = buildAppointments();
    console.log(`✅ ${appointments.length} agendamentos criados`);
    setData('appointments', appointments);
  }
  
  if (shouldSeed('financial')) {
    console.log('💰 Criando registros financeiros...');
    const financial = buildFinancial();
    console.log(`✅ ${financial.length} registros criados`);
    setData('financial', financial);
  }
  
  if (shouldSeed('exams')) {
    console.log('🩺 Criando exames...');
    const exams = buildExams();
    console.log(`✅ ${exams.length} exames criados`);
    setData('exams', exams);
  }

  if (shouldSeed('scanned_documents')) {
    console.log('📄 Criando documentos digitalizados...');
    const docs = buildScannedDocuments();
    console.log(`✅ ${docs.length} documentos criados`);
    setData('scanned_documents', docs);
  }
  
  if (shouldSeed('inventory')) {
    console.log('📦 Criando inventário...');
    const inventory = buildInventory();
    console.log(`✅ ${inventory.length} itens criados`);
    setData('inventory', inventory);
  }
  
  console.log('✨ Dados mock inicializados com sucesso!');
}

function buildInventory() {
  const categories = ['Materiais', 'Consumíveis', 'Medicamentos', 'Equipamentos', 'Outros'];
  const units = ['un', 'cx', 'pct', 'ml', 'g'];
  const items = [
    { name: 'Resina Composta A2', category: 'Materiais', quantity: 15, minStock: 5, unit: 'un' },
    { name: 'Resina Composta A3', category: 'Materiais', quantity: 8, minStock: 5, unit: 'un' },
    { name: 'Luvas Descartáveis M', category: 'Consumíveis', quantity: 3, minStock: 10, unit: 'cx' },
    { name: 'Luvas Descartáveis G', category: 'Consumíveis', quantity: 12, minStock: 10, unit: 'cx' },
    { name: 'Máscaras Cirúrgicas', category: 'Consumíveis', quantity: 25, minStock: 20, unit: 'cx' },
    { name: 'Anestésico Lidocaína', category: 'Medicamentos', quantity: 20, minStock: 8, unit: 'un' },
    { name: 'Anestésico Mepivacaína', category: 'Medicamentos', quantity: 6, minStock: 8, unit: 'un' },
    { name: 'Broca Diamantada 1014', category: 'Materiais', quantity: 10, minStock: 5, unit: 'un' },
    { name: 'Broca Diamantada 1016', category: 'Materiais', quantity: 4, minStock: 5, unit: 'un' },
    { name: 'Sugador Descartável', category: 'Consumíveis', quantity: 50, minStock: 30, unit: 'un' },
    { name: 'Gaze Estéril (pacote)', category: 'Consumíveis', quantity: 30, minStock: 15, unit: 'pct' },
    { name: 'Cimento Resinoso', category: 'Materiais', quantity: 5, minStock: 3, unit: 'un' },
    { name: 'Fio Sutura 4-0', category: 'Materiais', quantity: 8, minStock: 5, unit: 'un' },
    { name: 'Ácido Fosfórico 37%', category: 'Materiais', quantity: 3, minStock: 3, unit: 'un' },
    { name: 'Matriz de Poliéster', category: 'Materiais', quantity: 2, minStock: 5, unit: 'pct' },
    { name: 'Alginato (pote)', category: 'Materiais', quantity: 4, minStock: 3, unit: 'un' },
    { name: 'Godiva em Bastão', category: 'Materiais', quantity: 6, minStock: 4, unit: 'un' },
    { name: 'Autoclave (manutenção pendente)', category: 'Equipamentos', quantity: 1, minStock: 1, unit: 'un' },
  ];
  return items.map((item, idx) => ({
    id: `inv${idx}`,
    ...item,
    lastEntry: daysAgo(Math.floor(Math.random() * 30)),
  }));
}
