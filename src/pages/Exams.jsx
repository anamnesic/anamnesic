import { useState, useMemo, useEffect, useRef } from 'react';
import { useCollection } from '../hooks/useCollection';
import { formatDate } from '../utils/helpers';
import {
  ClipboardList, Calendar, CheckCircle, Clock,
  Plus, Search, Printer, X, ChevronDown, ChevronUp, AlertCircle, CheckCircle2
} from 'lucide-react';
import DatePicker from '../components/DatePicker';

// ─── Constantes ────────────────────────────────────────────────────────────────
const EXAM_TYPES_ASO = ['Admissional', 'Periódico', 'Retorno ao Trabalho', 'Mudança de Função', 'Demissional'];

const PROCEDIMENTOS_LIST = [
  '0295 Avaliação clínica ocupacional (anamnese e exame físico)',
  '0281 Audiometria tonal ocupacional',
  '0296 Avaliação da acuidade visual - com percepção de cores',
  '0530 ECG convencional de até 12 derivações',
  '0536 EEG de rotina',
  '1057 Prova de função pulmonar completa (ou espirometria)',
  '1075 Radiografia de Coluna lombo-sacra',
  '1430 Radiografia de Tórax',
  '0300 Avaliação psicossocial',
  '0234 Hepatite B - HBsAG',
  '0704 Hepatite - HBsAC (anti-HBs)',
  '0706 Hepatite C - anti-HCV-IgM',
  '0739 Hormônio gonadotrófico coriônico',
  '0693 Hemograma com contagem de plaquetas ou frações',
  '0673 Grupo sanguíneo ABO, e fator Rho (inclui Du)',
  '0658 Glicemia',
  '0423 Colesterol HDL',
  '0424 Colesterol LDL',
  '0425 Colesterol VLDL',
  '0426 Colesterol Total',
  '1222 Triglicerídeos',
  '1123 Sífilis - VDRL',
  '0974 Parasitológico de fezes',
  '1098 Rotina (sumário) de urina',
  '0997 Perfil lipídico/lipidograma',
  '0890 Métodos Diagnósticos por Imagem (Punho)',
  'EEG - Eletroencefalograma',
  'ECG - Eletrocardiograma',
  'Espirometria',
  'Acuidade Visual',
  'AV Psico',
  'NR 35', 'NR 33', 'NR 10',
  'RX de Coluna Lombo-Sacra PA',
  'RX de Tórax AP',
  'T. Vestibular c/ Vectoeletronistagmografia',
  'Sorol. Febre Amarela',
  'Molecular Simples',
  'Pesq Plasmodio (Gota Espessa)',
  'Teste Ergométrico',
  'BETA HCG Qualitativo',
  'Creatinina',
  'Reticulócitos', 'Ureia', 'Bilirrubinas',
  'Etanol Urina', 'Mercúrio Urinário',
  'Chagas-Machado Gerreiro', 'Lipídios Totais',
  'Acetona Urina', 'Metil Etil Cetona Urina',
  'Ac Metil Hipúrico-Urina', 'Ac Hipúrico-Urina',
  'Lipidograma Completo', 'Fosfatase', 'Gama GT', 'TGO', 'TGP',
  'Ácido Transmucônico', 'Ácido Hipúrico', 'Amônia',
  'Tipagem Sanguínea e Fator RH',
];

const RISCOS = ['Ruído', 'Trabalho em Altura', 'Químicos', 'Biológicos', 'Ergonômicos', 'Físicos', 'Acidentes'];

const HISTORICO_FAMILIAR = [
  'Diabetes', 'Asma', 'Epilepsia', 'Cegueira', 'Câncer', 'Cardiopatia',
  'Esclerose', 'Bronquite', 'Obesidade', 'Tuberculose', 'Toxoplasmose', 'Surdez',
  'Pressão Alta', 'Doença Mental',
];

const EMPTY_FORM = {
  // ── Identificação ──
  tipo: '',
  funcionario: '',
  dtNasc: '',
  cpf: '',
  cargo: '',
  setor: '',
  rg: '',
  tempoServico: '',
  empresa: '',
  cnpjEmpresa: '',
  emitente: '',
  coordenador: '',
  dataExame: new Date().toISOString().split('T')[0],

  // ── Procedimentos ──
  procedimentos: {},   // { [nome]: { checked: bool, data: '' } }

  // ── Riscos ──
  riscos: {},          // { [nome]: bool }

  // ── Audiometria ──
  audioOD_VA: { f500:'', f1000:'', f2000:'', f3000:'', f4000:'', f6000:'', f8000:'' },
  audioOD_VO: { f500:'', f1000:'', f2000:'', f3000:'', f4000:'', f6000:'', f8000:'' },
  audioOE_VA: { f500:'', f1000:'', f2000:'', f3000:'', f4000:'', f6000:'', f8000:'' },
  audioOE_VO: { f500:'', f1000:'', f2000:'', f3000:'', f4000:'', f6000:'', f8000:'' },

  // ── Acuidade visual ──
  usaOculos: '',
  oculos_perto_longe: '',
  tratamentoAmb: '',
  snellen_sc_od: '', snellen_sc_oe: '', snellen_sc_ao: '',
  snellen_cc_od: '', snellen_cc_oe: '', snellen_cc_ao: '',
  jaeger_sc: '', jaeger_cc: '',
  ishihara: '',

  // ── Ficha de Exame Clínico - Anamnese ──
  bebidas: '', bebidasFreq: '',
  cigarros: '', cigarrosFreq: '',
  esporte: '', esporteFreq: '',
  tratamentoMedico: '', tratamentoMedicoDet: '',
  medicamentoControlado: '', medicamentoControladoDet: '',
  internado: '', internadoDet: '',
  desmaios: '', desmiosDet: '',
  escutaBem: '',
  deformacaoOuvido: '',
  enxergaBem: '',
  usaOculosGrau: '',
  diabetes: '', diabetesTipo: '',
  pressaoAlta: '', pressaoAltaMed: '',
  doencaPele: '', doencaPeleDet: '',
  doencaCoracao: '', doencaCoracaoDet: '',
  doencaRim: '', doencaRimDet: '',
  doencaIntestino: '', doencaIntestinoDet: '',
  doencaPulmao: '', doencaPulmaoDet: '',
  doencaEstomago: '', doencaEstomagoDet: '',
  doencaFigado: '', doencaFigadoDet: '',
  dorBracos: '',
  dorCostas: '',
  dorJoelhos: '',
  reumatismo: '',
  hernias: '', herniasDet: '',
  varizes: '',
  defFisica: '', defFisicaDet: '',
  doencaPsicologica: '', doencaPsicologicaDet: '',
  temCancer: '', temCancerDet: '',
  lesaoAtual: '', lesaoAtualDet: '',
  acidenteTrabalho: '', acidenteTrabDet: '',
  sobrecarregado: '', sobrecarregadoDet: '',
  acidenteAnterior: '', acidenteAnteriorDet: '',
  lesaoAnterior: '', lesaoAnteriorDet: '',
  treinamentoCIPA: '',
  pesoAcima: '', quantosKg: '',
  exFumante: '', exFumanteTempo: '',
  usuarioDrogas: '',
  teveCovidDet: '',
  mulherCesarianas: '', mulherNormal: '', mulherGravida: '',
  mulherPreventivo: '', mulherUltimoPreventivo: '',
  mulherMenstrual: '', mulherDUM: '',
  historicFamAlergMed: '', historicFamAlergAlim: '', historicFamOutros: '',
  historicFamiliar: {},
  historicOcupEmpresa: '', historicOcupFuncao: '', historicOcupTempo: '',

  // ── Exame Físico / Ficha Clínica ──
  peso: '', altura: '', pulso: '', pa: '', temperatura: '', boptipo: '',
  cardioResp: '', colunaVert: '', membrosInf: '', abdomen: '',
  cabecaPescoco: '', membrosSuper: '',
  usaEPI: '',
  observacoes: '',
  dataAtendimento: new Date().toISOString().split('T')[0],

  // ── Conclusão ──
  conclusao: '',   // 'apto' | 'inapto' | 'inss'
  aptoAltura: false,
  repetirASO: '',
  status: 'pending',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
const FREQ = [500, 1000, 2000, 3000, 4000, 6000, 8000];

function SN({ label }) {
  return <span className="text-[10px] text-gray-400 font-medium">{label}</span>;
}

function SectionTitle({ children }) {
  return (
    <div className="bg-gray-800 text-white text-xs font-bold tracking-widest px-3 py-1.5 uppercase mt-4 mb-2">
      {children}
    </div>
  );
}

function Field({ label, children, className = '' }) {
  return (
    <div className={`flex flex-col gap-0.5 ${className}`}>
      {label && <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wide">{label}</label>}
      {children}
    </div>
  );
}

function Input({ ...props }) {
  return (
    <input
      {...props}
      className={`border border-gray-300 rounded px-2 py-1 text-sm focus:ring-1 focus:ring-teal-500 focus:border-teal-500 outline-none ${props.className || ''}`}
    />
  );
}

function Select({ children, ...props }) {
  return (
    <select
      {...props}
      className={`border border-gray-300 rounded px-2 py-1 text-sm bg-white focus:ring-1 focus:ring-teal-500 focus:border-teal-500 outline-none ${props.className || ''}`}
    >
      {children}
    </select>
  );
}

function RadioSN({ name, value, onChange }) {
  return (
    <div className="flex gap-3 items-center">
      {['S', 'N'].map(opt => (
        <label key={opt} className="flex items-center gap-1 cursor-pointer text-xs">
          <input type="radio" name={name} value={opt} checked={value === opt} onChange={() => onChange(opt)} className="accent-teal-600" />
          {opt === 'S' ? 'Sim' : 'Não'}
        </label>
      ))}
    </div>
  );
}

function Checkbox({ checked, onChange, label }) {
  return (
    <label className="flex items-center gap-1.5 cursor-pointer text-xs text-gray-700">
      <input type="checkbox" checked={checked} onChange={onChange} className="accent-teal-600 w-3 h-3" />
      {label}
    </label>
  );
}

// ─── Section Component (fora do Exams para evitar remount a cada render) ──────
function Section({ id, title, children, openSections, toggleSection }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
      <button onClick={() => toggleSection(id)}
        className="w-full flex items-center justify-between px-5 py-3 bg-teal-700 text-white text-left">
        <span className="font-semibold text-sm tracking-wide uppercase">{title}</span>
        {openSections[id] ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>
      {openSections[id] && <div className="p-5">{children}</div>}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function Exams() {
  const { data: exams, add, update, remove } = useCollection('exams');
  const { data: funcionarios } = useCollection('funcionarios');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [openSections, setOpenSections] = useState({
    identificacao: true, procedimentos: true, audiometria: false,
    visual: false, anamnese: false, exameFisico: false, conclusao: true,
  });
  const [autoFillMsg, setAutoFillMsg] = useState(''); // '' | 'ok' | 'ambiguous'

  const set = (field, val) => setForm(f => ({ ...f, [field]: val }));
  const setObj = (field, key, val) => setForm(f => ({ ...f, [field]: { ...f[field], [key]: val } }));
  const setAudio = (ear, row, freq, val) => setForm(f => ({
    ...f, [`audio${ear}_${row}`]: { ...f[`audio${ear}_${row}`], [`f${freq}`]: val }
  }));

  const toggleSection = (k) => setOpenSections(s => ({ ...s, [k]: !s[k] }));

  // ── Autocomplete funcionário ──────────────────────────────────────────────
  const tryAutoFill = (nomeVal, cpfVal) => {
    const nomeTrimmed = (nomeVal ?? form.funcionario).trim().toLowerCase();
    const cpfTrimmed  = (cpfVal  ?? form.cpf).replace(/\D/g, '');

    let matches = [];

    if (cpfTrimmed.length >= 11) {
      // CPF é único — busca direta
      matches = funcionarios.filter(f =>
        f.cpf?.replace(/\D/g, '') === cpfTrimmed
      );
    } else if (nomeTrimmed.length >= 3) {
      // Busca por nome completo (normalizado)
      matches = funcionarios.filter(f =>
        (f.nome || '').trim().toLowerCase() === nomeTrimmed
      );
    }

    if (matches.length === 0) {
      setAutoFillMsg('');
      return;
    }

    if (matches.length > 1) {
      // Nomes iguais com empresas ou funções diferentes → ambíguo
      const empresasUnicas = new Set(matches.map(m => m.empresaId));
      const funcoesUnicas  = new Set(matches.map(m => m.funcao));
      if (empresasUnicas.size > 1 || funcoesUnicas.size > 1) {
        setAutoFillMsg('ambiguous');
        return;
      }
    }

    // Único match (ou múltiplos idênticos) → preenche
    const f = matches[0];
    setForm(prev => ({
      ...prev,
      funcionario:  f.nome          || prev.funcionario,
      cpf:          f.cpf           || prev.cpf,
      rg:           f.rg            || prev.rg,
      dtNasc:       f.dtNascimento  || prev.dtNasc,
      cargo:        f.funcao        || prev.cargo,
      setor:        f.setor         || prev.setor,
      empresa:      f.empresaId     || prev.empresa,
    }));
    setAutoFillMsg('ok');
    setTimeout(() => setAutoFillMsg(''), 3000);
  };

  const stats = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return {
      today: exams.filter(e => e.dataExame === today).length,
      pending: exams.filter(e => e.status === 'pending').length,
      completed: exams.filter(e => e.status === 'completed').length,
      total: exams.length,
    };
  }, [exams]);

  const filtered = useMemo(() => {
    return exams.filter(e =>
      !searchTerm ||
      e.funcionario?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.empresa?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.tipo?.toLowerCase().includes(searchTerm.toLowerCase())
    ).sort((a, b) => (b.dataExame || '').localeCompare(a.dataExame || ''));
  }, [exams, searchTerm]);

  const openNew = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setAutoFillMsg('');
    setShowForm(true);
    setOpenSections({ identificacao: true, procedimentos: true, audiometria: true, visual: true, anamnese: true, exameFisico: true, conclusao: true });
  };

  const openEdit = (exam) => {
    setEditingId(exam.id);
    setForm({ ...EMPTY_FORM, ...exam });
    setAutoFillMsg('');
    setShowForm(true);
    setOpenSections({ identificacao: true, procedimentos: true, audiometria: true, visual: true, anamnese: true, exameFisico: true, conclusao: true });
  };

  const save = async () => {
    if (editingId) {
      await update(editingId, { ...form, status: form.conclusao === 'apto' ? 'completed' : form.status });
    } else {
      await add({ ...form, status: form.conclusao === 'apto' ? 'completed' : 'pending' });
    }
    setShowForm(false);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Excluir este registro?')) await remove(id);
  };

  const statusBadge = (s) => {
    const map = { pending: 'bg-yellow-100 text-yellow-800', completed: 'bg-green-100 text-green-800', cancelled: 'bg-red-100 text-red-800' };
    const lab = { pending: 'Pendente', completed: 'Concluído', cancelled: 'Cancelado' };
    return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${map[s] || map.pending}`}>{lab[s] || lab.pending}</span>;
  };

  // ─── LIST VIEW ────────────────────────────────────────────────────────────────
  if (!showForm) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Exames</h1>
            <p className="text-gray-500 mt-1">Registros de exames audiológicos e ocupacionais</p>
          </div>
          <button onClick={openNew}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-medium transition cursor-pointer">
            <Plus className="w-4 h-4" /> Novo Exame
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Hoje', value: stats.today, color: 'teal', Icon: Calendar },
            { label: 'Pendentes', value: stats.pending, color: 'yellow', Icon: Clock },
            { label: 'Concluídos', value: stats.completed, color: 'green', Icon: CheckCircle },
            { label: 'Total', value: stats.total, color: 'blue', Icon: ClipboardList },
          ].map(({ label, value, color, Icon }) => (
            <div key={label} className={`bg-white rounded-xl border border-gray-100 p-4 shadow-sm hover:shadow-md hover:border-${color}-100 transition-all`}>
              <div className={`w-8 h-8 bg-${color}-50 rounded-lg flex items-center justify-center mb-2`}>
                <Icon className={`w-4 h-4 text-${color}-600`} />
              </div>
              <p className="text-xs text-gray-500">{label}</p>
              <p className="text-xl font-bold text-gray-900">{value}</p>
            </div>
          ))}
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input type="text" placeholder="Buscar por paciente ou tipo..." value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none" />
        </div>

        {/* Table */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[#f2f6fc] border-b border-gray-200">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Paciente</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase hidden sm:table-cell">Tipo ASO</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase hidden sm:table-cell">Data</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                  <th className="text-right px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-12 text-gray-500">
                      <ClipboardList className="w-10 h-10 mx-auto mb-3 text-gray-300" />
                      <p>Nenhum exame cadastrado</p>
                      <p className="text-xs mt-1">Clique em "Novo Exame" para adicionar</p>
                    </td>
                  </tr>
                ) : filtered.map(exam => (
                  <tr key={exam.id} className="hover:bg-gray-50 transition">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900 text-sm">{exam.funcionario || '—'}</p>
                      <p className="text-xs text-gray-400">{exam.empresa}</p>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 hidden sm:table-cell capitalize">{exam.tipo || '—'}</td>
                    <td className="px-4 py-3 text-sm text-gray-500 hidden sm:table-cell">{formatDate(exam.dataExame)}</td>
                    <td className="px-4 py-3">{statusBadge(exam.status)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => openEdit(exam)}
                          className="p-1.5 text-gray-400 hover:text-teal-600 hover:bg-teal-50 rounded transition cursor-pointer" title="Ver / Editar">
                          <ClipboardList className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDelete(exam.id)}
                          className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition cursor-pointer" title="Excluir">
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // ─── FORM VIEW ────────────────────────────────────────────────────────────────

  const inp = (field, placeholder, type = 'text') => (
    <input type={type} value={form[field]} onChange={e => set(field, e.target.value)}
      placeholder={placeholder}
      className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none" />
  );

  const lbl = (text) => (
    <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wide">{text}</label>
  );

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{editingId ? 'Editar Exame' : 'Novo Exame'}</h1>
          <p className="text-gray-500 mt-1">ASO — Atestado de Saúde Ocupacional</p>
        </div>
        <button onClick={() => setShowForm(false)}
          className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition cursor-pointer">
          Cancelar
        </button>
      </div>

      {/* Identificação */}
      <Section id="identificacao" title="Identificação" openSections={openSections} toggleSection={toggleSection}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          {/* Funcionário com autocomplete */}
          <div className="sm:col-span-2">
            {lbl('Funcionário *')}
            <input
              type="text"
              value={form.funcionario}
              onChange={e => { set('funcionario', e.target.value); setAutoFillMsg(''); }}
              onBlur={e => tryAutoFill(e.target.value, undefined)}
              placeholder="Nome completo"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none"
            />
            {autoFillMsg === 'ok' && (
              <p className="flex items-center gap-1 text-xs text-green-600 mt-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Dados do funcionário preenchidos automaticamente.
              </p>
            )}
            {autoFillMsg === 'ambiguous' && (
              <p className="flex items-center gap-1 text-xs text-amber-600 mt-1">
                <AlertCircle className="w-3.5 h-3.5" /> Existem funcionários com esse nome em empresas/funções diferentes. Preencha manualmente.
              </p>
            )}
          </div>

          <div>{lbl('Data de Nascimento')}{inp('dtNasc', '', 'date')}</div>

          {/* CPF com autocomplete */}
          <div>
            {lbl('CPF')}
            <input
              type="text"
              value={form.cpf}
              onChange={e => { set('cpf', e.target.value); setAutoFillMsg(''); }}
              onBlur={e => tryAutoFill(undefined, e.target.value)}
              placeholder="000.000.000-00"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none"
            />
          </div>

          <div>{lbl('RG')}{inp('rg', '0000000-0')}</div>
          <div>{lbl('Cargo / Função')}{inp('cargo', 'Cargo')}</div>
          <div>{lbl('Setor')}{inp('setor', 'Setor')}</div>
          <div>{lbl('Tempo de Serviço')}{inp('tempoServico', 'Ex: 2 anos')}</div>
          <div className="sm:col-span-2">{lbl('Empresa')}{inp('empresa', 'Razão Social da empresa')}</div>
          <div>{lbl('CNPJ da Empresa')}{inp('cnpjEmpresa', '00.000.000/0000-00')}</div>
          <div>{lbl('Data do Exame')}{inp('dataExame', '', 'date')}</div>
          <div>{lbl('Emitente')}{inp('emitente', 'Nome do emitente')}</div>
          <div>{lbl('Coordenador')}{inp('coordenador', 'Nome do coordenador')}</div>
        </div>
      </Section>

      {/* Tipo de Exame */}
      <Section id="procedimentos" title="Tipo de Exame" openSections={openSections} toggleSection={toggleSection}>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {EXAM_TYPES_ASO.map(t => (
            <label key={t} className={`flex items-center gap-2 p-2.5 rounded-lg border-2 cursor-pointer transition text-sm font-medium select-none ${
              form.tipo === t ? 'border-teal-600 bg-teal-50 text-teal-800' : 'border-gray-200 text-gray-700 hover:border-teal-300'
            }`}>
              <input type="radio" name="tipoASO" value={t} checked={form.tipo === t} onChange={() => set('tipo', t)} className="accent-teal-600" />
              {t}
            </label>
          ))}
        </div>
      </Section>

      {/* Procedimentos */}
      <Section id="audiometria" title="Procedimentos Solicitados" openSections={openSections} toggleSection={toggleSection}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {PROCEDIMENTOS_LIST.map(proc => (
            <label key={proc} className={`flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition text-xs select-none ${
              form.procedimentos[proc]?.checked ? 'border-teal-500 bg-teal-50 text-teal-800 font-medium' : 'border-gray-200 text-gray-600 hover:border-teal-300'
            }`}>
              <input type="checkbox" checked={!!form.procedimentos[proc]?.checked}
                onChange={e => setObj('procedimentos', proc, { ...form.procedimentos[proc], checked: e.target.checked })}
                className="accent-teal-600 w-3 h-3 flex-shrink-0" />
              <span className="truncate">{proc}</span>
              {form.procedimentos[proc]?.checked && (
                <div className="ml-auto flex-shrink-0 w-36" onClick={e => e.stopPropagation()}>
                  <DatePicker
                    value={form.procedimentos[proc]?.data || ''}
                    onChange={v => setObj('procedimentos', proc, { ...form.procedimentos[proc], data: v })}
                  />
                </div>
              )}
            </label>
          ))}
        </div>
      </Section>

      {/* Riscos */}
      <Section id="visual" title="Riscos Ocupacionais" openSections={openSections} toggleSection={toggleSection}>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {RISCOS.map(r => (
            <label key={r} className={`flex items-center gap-2 p-2.5 rounded-lg border-2 cursor-pointer transition text-sm select-none ${
              form.riscos[r] ? 'border-amber-500 bg-amber-50 text-amber-800 font-medium' : 'border-gray-200 text-gray-700 hover:border-amber-300'
            }`}>
              <input type="checkbox" checked={!!form.riscos[r]}
                onChange={e => setObj('riscos', r, e.target.checked)}
                className="accent-amber-500 w-4 h-4 flex-shrink-0" />
              {r}
            </label>
          ))}
        </div>
      </Section>

      {/* Exame Físico */}
      <Section id="exameFisico" title="Exame Físico / Ficha Clínica" openSections={openSections} toggleSection={toggleSection}>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div>{lbl('Peso (kg)')}{inp('peso', '00')}</div>
          <div>{lbl('Altura (cm)')}{inp('altura', '000')}</div>
          <div>{lbl('Pulso')}{inp('pulso', '')}</div>
          <div>{lbl('PA')}{inp('pa', '120x80')}</div>
          <div>{lbl('Temperatura')}{inp('temperatura', '36.5')}</div>
          <div>{lbl('Boptipo')}{inp('boptipo', '')}</div>
        </div>
        <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            ['cardioResp', 'Ap. Cardio Respiratório'],
            ['colunaVert', 'Coluna Vertebral'],
            ['membrosInf', 'Membros Inferiores'],
            ['abdomen', 'Abdômen'],
            ['cabecaPescoco', 'Cabeça e Pescoço'],
            ['membrosSuper', 'Membros Superiores'],
          ].map(([field, label]) => (
            <div key={field}>
              {lbl(label)}
              <div className="flex gap-3">
                {['Normal', 'Alterado'].map(opt => (
                  <label key={opt} className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-lg border-2 cursor-pointer text-xs font-medium transition select-none ${
                    form[field] === opt
                      ? opt === 'Normal' ? 'border-green-500 bg-green-50 text-green-800' : 'border-red-500 bg-red-50 text-red-800'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}>
                    <input type="radio" name={field} value={opt} checked={form[field] === opt}
                      onChange={() => set(field, opt)} className="sr-only" />
                    {opt}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4">
          {lbl('Usa EPIs?')}
          <div className="flex gap-3">
            {['Sim', 'Não'].map(opt => (
              <label key={opt} className={`flex items-center gap-1.5 px-4 py-2 rounded-lg border-2 cursor-pointer text-sm font-medium transition select-none ${
                form.usaEPI === opt ? 'border-teal-600 bg-teal-50 text-teal-800' : 'border-gray-200 text-gray-700 hover:border-teal-300'
              }`}>
                <input type="radio" name="usaEPI" value={opt} checked={form.usaEPI === opt} onChange={() => set('usaEPI', opt)} className="accent-teal-600" />
                {opt}
              </label>
            ))}
          </div>
        </div>
        <div className="mt-4">{lbl('Observações')}
          <textarea value={form.observacoes} onChange={e => set('observacoes', e.target.value)}
            rows={3} placeholder="Observações do exame físico..."
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none resize-none" />
        </div>
        <div className="mt-2">{lbl('Data do Atendimento')}{inp('dataAtendimento', '', 'date')}</div>
      </Section>

      {/* Conclusão */}
      <Section id="conclusao" title="Conclusão" openSections={openSections} toggleSection={toggleSection}>
        <div className="flex flex-wrap gap-3 mb-4">
          {[
            { v: 'apto',   label: 'APTO',                color: 'green' },
            { v: 'inapto', label: 'INAPTO',              color: 'red'   },
            { v: 'inss',   label: 'ENCAMINHADO AO INSS', color: 'gray'  },
          ].map(({ v, label, color }) => (
            <label key={v} className={`flex items-center gap-2 px-5 py-3 rounded-lg border-2 cursor-pointer text-sm font-bold transition select-none ${
              form.conclusao === v
                ? `border-${color}-600 bg-${color}-50 text-${color}-800`
                : 'border-gray-200 text-gray-600 hover:border-gray-400'
            }`}>
              <input type="radio" name="conclusao" value={v} checked={form.conclusao === v}
                onChange={() => set('conclusao', v)} className="accent-teal-600" />
              {label}
            </label>
          ))}
        </div>
        <div>{lbl('Repetir ASO em (data)')}{inp('repetirASO', '', 'date')}</div>
      </Section>

      {/* Salvar */}
      <div className="flex justify-end gap-3 pb-6">
        <button onClick={() => setShowForm(false)}
          className="px-5 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition cursor-pointer">
          Cancelar
        </button>
        <button onClick={save} disabled={!form.funcionario}
          className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-300 text-white rounded-lg text-sm font-medium transition cursor-pointer">
          {editingId ? 'Salvar Alterações' : 'Cadastrar Exame'}
        </button>
      </div>
    </div>
  );
}
