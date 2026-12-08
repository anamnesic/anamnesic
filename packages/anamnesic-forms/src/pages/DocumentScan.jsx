import { useState, useMemo, useRef, useEffect } from 'react';
import { useCollection } from '../hooks/useCollection';
import FileUpload, { FilePreview } from '../components/FileUpload';
import { formatDate } from '../utils/helpers';
import { Plus, Trash2, Search, CheckCircle2, ClipboardList, ScanLine, X, AlertCircle, FileSpreadsheet, Download } from 'lucide-react';
import mockEmpresas from '../utils/mockEmpresas.json';
import DatePicker from '../components/DatePicker';

const EMPTY_FORM = {
  // Dados da Empresa
  razaoSocial: '',
  cnpj: '',
  endereco: '',
  email: '',
  telefone: '',

  // Dados do Funcionário
  nome: '',
  funcao: '',
  setor: '',
  rg: '',
  cpf: '',
  matriculaESocial: '',
  formaPagamento: '',
  dtAdmissao: '',
  dtNascimento: '',

  // Tipo de Exame
  tipoExame: '',
  tipoExameDetalhe: '',

  // e-Social
  eSocialTipo: '',

  // Extras (NRs)
  nrExtras: { nr35: false, nr33: false, nr10: false, constCivil: false },

  // Exames Marcados
  exames: {
    asoExameClin: false,
    hemograma: false,
    audiometria: false,
    tipagemSang: false,
    acuidadeVisual: false,
    glicemia: false,
    tgo: false,
    tgp: false,
    ureia: false,
    espirometria: false,
    vdrl: false,
    colesterolTotal: false,
    toxicologico: false,
    ecg: false,
    creatinina: false,
    antiHBS: false,
    hbsAg: false,
    atsManipulador: false,
    eeg: false,
    rxColunaLombo: false,
    trigliceridios: false,
    betaHCG: false,
    antiHCV: false,
    rxTorax: false,
    avalPsicossocial: false,
    epfFezes: false,
    easUrina: false,
    lipidograma: false,
    reticulocitos: false,
  },

  // Envio RENACH
  renach: '',

  observacoes: '',

  // Guia de Exames (AUDIOMED) — 2º passo, preenchido com base no 1º passo
  guia: {
    entregaImpresso: false,
    entregaEmail: false,
    audiometria: {
      od: { va: { 500: '', 1000: '', 2000: '', 3000: '', 4000: '', 6000: '', 8000: '' }, vo: { 500: '', 1000: '', 2000: '', 3000: '', 4000: '', 6000: '', 8000: '' } },
      oe: { va: { 500: '', 1000: '', 2000: '', 3000: '', 4000: '', 6000: '', 8000: '' }, vo: { 500: '', 1000: '', 2000: '', 3000: '', 4000: '', 6000: '', 8000: '' } },
    },
    usaOculos: '',
    usaOculosTipo: '',
    tratamentoAmbulatorial: '',
    snellenSemCorrecao: { od: '', oe: '', ao: '' },
    snellenComCorrecao: { od: '', oe: '', ao: '' },
    jaegerSemCorrecao: '',
    jaegerComCorrecao: '',
    testeCoresIshihara: '',
  },
};

const AUDIOMETRIA_FREQS = [500, 1000, 2000, 3000, 4000, 6000, 8000];

const EXAMES_LIST = [
  { key: 'asoExameClin',    label: 'ASO - Exame Clínico' },
  { key: 'hemograma',       label: 'Hemograma Completo' },
  { key: 'audiometria',     label: 'Audiometria Tonal' },
  { key: 'tipagemSang',     label: 'Tipagem Sang. e Fator RH' },
  { key: 'acuidadeVisual',  label: 'Acuidade Visual' },
  { key: 'glicemia',        label: 'Glicemia' },
  { key: 'tgo',             label: 'TGO' },
  { key: 'tgp',             label: 'TGP' },
  { key: 'ureia',           label: 'Ureia' },
  { key: 'espirometria',    label: 'Espirometria' },
  { key: 'vdrl',            label: 'VDRL' },
  { key: 'colesterolTotal', label: 'Colesterol Total' },
  { key: 'toxicologico',    label: 'Toxicológico (motorista)' },
  { key: 'ecg',             label: 'ECG - Eletrocardiograma' },
  { key: 'creatinina',      label: 'Creatinina' },
  { key: 'antiHBS',         label: 'Anti HBS' },
  { key: 'hbsAg',           label: 'HBSAg' },
  { key: 'atsManipulador',  label: 'Ats Manipulador de Alimento' },
  { key: 'eeg',             label: 'EEG - Eletroencefalograma' },
  { key: 'rxColunaLombo',   label: 'RX Coluna Lombo Sacra' },
  { key: 'trigliceridios',  label: 'Triglicerídios' },
  { key: 'betaHCG',         label: 'Beta HCG Qualitativo' },
  { key: 'antiHCV',         label: 'Anti-HCV' },
  { key: 'rxTorax',         label: 'RX de Tórax AP' },
  { key: 'avalPsicossocial',label: 'Aval. Psicossocial - MEDE' },
  { key: 'epfFezes',        label: 'EPF (fezes)' },
  { key: 'easUrina',        label: 'EAS (urina)' },
  { key: 'lipidograma',     label: 'Lipidograma' },
  { key: 'reticulocitos',   label: 'Reticulócitos' },
];

export default function DocumentScan() {
  const { data: formularios, add, remove } = useCollection('formularios_aso');
  const { data: exams, remove: removeExam } = useCollection('exams');
  const { data: scannedDocs, add: addDoc, remove: removeDoc } = useCollection('scanned_documents');
  const { data: funcionarios } = useCollection('funcionarios');
  const [showForm, setShowForm] = useState(false);
  const [step, setStep] = useState(1); // 1 = Formulário ASO · 2 = Guia de Exames
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [search, setSearch] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [showScanDialog, setShowScanDialog] = useState(false);
  const [scanFiles, setScanFiles] = useState([]);
  const [scanProcessing, setScanProcessing] = useState(false);
  const [autoFillMsg, setAutoFillMsg] = useState(''); // '' | 'ok' | 'ambiguous'
  const [expandedRow, setExpandedRow] = useState(null); // ID da linha expandida (master-detail)

  const set = (field, val) => setForm(f => ({ ...f, [field]: val }));

  // ── Autocomplete funcionário → empresa ───────────────────────────────────
  const tryAutoFill = (nomeVal, cpfVal) => {
    const nomeDigitado = (nomeVal ?? form.nome).trim().toLowerCase();
    const cpfDigitado  = (cpfVal  ?? form.cpf).replace(/\D/g, '');

    let matches = [];

    if (cpfDigitado.length >= 11) {
      // CPF é único → busca exata
      matches = funcionarios.filter(f =>
        f.cpf?.replace(/\D/g, '') === cpfDigitado
      );
    } else if (nomeDigitado.length >= 2) {
      // Busca pelo nome completo (normalizado)
      matches = funcionarios.filter(f =>
        (f.nome || '').trim().toLowerCase() === nomeDigitado
      );
    }

    if (matches.length === 0) {
      setAutoFillMsg('');
      return;
    }

    if (matches.length > 1) {
      // Verifica se há ambiguidade real (empresas ou funções diferentes)
      const empresasUnicas = new Set(matches.map(m => m.empresaId));
      const funcoesUnicas  = new Set(matches.map(m => m.funcao));
      if (empresasUnicas.size > 1 || funcoesUnicas.size > 1) {
        setAutoFillMsg('ambiguous');
        return;
      }
    }

    // Único match ou múltiplos idênticos → preenche
    const f = matches[0];

    // Tenta encontrar dados completos da empresa no mockEmpresas
    const empData = mockEmpresas.find(
      e => (e.razaoSocial || '').trim().toLowerCase() === (f.empresaId || '').trim().toLowerCase()
    ) || {};

    setForm(prev => ({
      ...prev,
      nome:             f.nome,
      cpf:              f.cpf              || prev.cpf,
      rg:               f.rg               || prev.rg,
      dtNascimento:     f.dtNascimento     || prev.dtNascimento,
      funcao:           f.funcao           || prev.funcao,
      setor:            f.setor            || prev.setor,
      matriculaESocial: f.matriculaESocial || prev.matriculaESocial,
      // Empresa — usa dados completos se encontrados, senão só o nome
      razaoSocial: empData.razaoSocial || f.empresaId || prev.razaoSocial,
      cnpj:        empData.cnpj        || prev.cnpj,
      endereco:    empData.endereco    || prev.endereco,
      email:       empData.email       || prev.email,
      telefone:    empData.telefone    || prev.telefone,
    }));
    setAutoFillMsg('ok');
    setTimeout(() => setAutoFillMsg(''), 3000);
  };
  const setNested = (parent, key, val) => setForm(f => ({ ...f, [parent]: { ...f[parent], [key]: val } }));

  // Atualiza um campo aninhado dentro de form.guia, em qualquer profundidade,
  // ex: setGuia(['audiometria', 'od', 'va', '1000'], '20')
  const setGuia = (path, val) => setForm(f => {
    const guia = structuredClone(f.guia);
    let node = guia;
    for (let i = 0; i < path.length - 1; i++) node = node[path[i]];
    node[path[path.length - 1]] = val;
    return { ...f, guia };
  });

  const tipoLabel = (t) => ({
    admissional: 'Admissional', periodico: 'Periódico', demissional: 'Demissional',
    retorno: 'Retorno ao Trabalho', mudancaFuncao: 'Mudança de Função',
    avalMedica: 'Aval. Médica', pagoFuncionario: 'Pago pelo Funcionário', outra: 'Outra',
  }[t] || t || '');

  // ── Unifica Formulários (ASO) e Exames numa única tabela ──────────────────
  const unifiedRows = useMemo(() => {
    const fRows = formularios.map(item => ({
      _type: 'formulario', origem: 'Formulário', id: item.id, raw: item,
      razaoSocial: item.razaoSocial || '', cnpj: item.cnpj || '',
      nome: item.nome || '', funcao: item.funcao || '',
      tipoExame: tipoLabel(item.tipoExame), data: item.createdAt || '',
    }));
    const eRows = exams.map(item => ({
      _type: 'exame', origem: 'Exame', id: item.id, raw: item,
      razaoSocial: item.empresa || '', cnpj: item.cnpjEmpresa || '',
      nome: item.funcionario || '', funcao: item.cargo || '',
      tipoExame: item.tipo || '',
      data: item.dataExame ? `${item.dataExame}T00:00:00` : '',
    }));
    return [...fRows, ...eRows];
  }, [formularios, exams]);

  const filtered = unifiedRows
    .filter(r =>
      !search ||
      r.razaoSocial?.toLowerCase().includes(search.toLowerCase()) ||
      r.nome?.toLowerCase().includes(search.toLowerCase()) ||
      r.cnpj?.includes(search)
    )
    .sort((a, b) => (b.data || '').localeCompare(a.data || ''));

  // ── Exportação de planilha (CSV / Excel) ──────────────────────────────────
  const buildExportRows = () => filtered.map(r => ({
    'Origem': r.origem,
    'Razão Social': r.razaoSocial,
    'CNPJ': r.cnpj,
    'Funcionário': r.nome,
    'Função': r.funcao,
    'Data': r.data ? formatDate(r.data.split('T')[0]) : '',
    'Tipo de Exame': r._type === 'formulario' ? tipoLabel(r.raw.tipoExame) : (r.raw.tipo || ''),
    'Status': r._type === 'exame' ? (r.raw.status === 'completed' ? 'Concluído' : r.raw.status === 'cancelled' ? 'Cancelado' : 'Pendente') : '',
  }));

  const downloadBlob = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename;
    document.body.appendChild(a); a.click();
    document.body.removeChild(a); URL.revokeObjectURL(url);
  };

  const exportCSV = () => {
    const rows = buildExportRows();
    if (rows.length === 0) return;
    const headers = Object.keys(rows[0]);
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = [headers.join(';'), ...rows.map(r => headers.map(h => esc(r[h])).join(';'))].join('\r\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    downloadBlob(blob, `atendimentos_${new Date().toISOString().split('T')[0]}.csv`);
  };

  const exportExcel = () => {
    const rows = buildExportRows();
    if (rows.length === 0) return;
    const headers = Object.keys(rows[0]);
    const esc = (v) => String(v ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const body = `<table border="1"><thead><tr>${headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>` +
      `<tbody>${rows.map(r => `<tr>${headers.map(h => `<td>${esc(r[h])}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    const html = `<html><head><meta charset="utf-8"></head><body>${body}</body></html>`;
    const blob = new Blob(['\uFEFF' + html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    downloadBlob(blob, `atendimentos_${new Date().toISOString().split('T')[0]}.xls`);
  };

  const openNew = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setAutoFillMsg('');
    setStep(1);
    setShowForm(true);
  };

  const openEdit = (item) => {
    setEditingId(item.id);
    setForm({ ...EMPTY_FORM, ...item, guia: { ...EMPTY_FORM.guia, ...item.guia } });
    setAutoFillMsg('');
    setStep(1);
    setShowForm(true);
  };

  // Exames que exigem formulário detalhado no Passo 2 (Audiometria / Acuidade Visual)
  const temAudiometria = form.exames.audiometria;
  const temAcuidadeVisual = form.exames.acuidadeVisual;

  const goToStep2 = () => setStep(2);
  const backToStep1 = () => setStep(1);

  const save = async () => {
    const data = { ...form, createdAt: editingId ? form.createdAt : new Date().toISOString() };
    if (editingId) {
      const { id, ...rest } = data;
      await add(rest); // update not available for all collections, re-add
    } else {
      await add(data);
    }
    setSuccessMsg('Formulário salvo com sucesso!');
    setTimeout(() => setSuccessMsg(''), 3000);
    setShowForm(false);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Excluir este formulário?')) await remove(id);
  };

  const handleDeleteExam = async (id) => {
    if (window.confirm('Excluir este exame?')) await removeExam(id);
  };

  const handleScanSubmit = async () => {
    if (scanFiles.length === 0) return;
    setScanProcessing(true);
    try {
      for (const file of scanFiles) {
        await addDoc({
          fileName: file.name, fileType: file.type, fileSize: file.size,
          fileData: file.data, date: new Date().toISOString().split('T')[0],
          status: 'pending_analysis',
        });
      }
      setScanFiles([]);
      setShowScanDialog(false);
      setSuccessMsg(`${scanFiles.length} documento(s) digitalizado(s) com sucesso!`);
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      console.error(err);
    } finally {
      setScanProcessing(false);
    }
  };

  // ─── LIST VIEW ────────────────────────────────────────────────────────────────
  if (!showForm) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Atendimento</h1>
            <p className="text-gray-500 mt-1">Formulários de ASO e Exames em um só lugar</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={exportExcel}
              disabled={filtered.length === 0}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white rounded-lg font-medium transition cursor-pointer"
              title="Exportar planilha Excel"
            >
              <FileSpreadsheet className="w-4 h-4" /> Excel
            </button>
            <button
              onClick={exportCSV}
              disabled={filtered.length === 0}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 text-gray-700 rounded-lg font-medium transition cursor-pointer border border-gray-300"
              title="Exportar planilha CSV"
            >
              <Download className="w-4 h-4" /> CSV
            </button>
            <button
              onClick={() => { setScanFiles([]); setShowScanDialog(true); }}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition cursor-pointer border border-gray-300"
            >
              <ScanLine className="w-4 h-4" /> Digitalização
            </button>
            <button
              onClick={openNew}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-medium transition cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Novo Exame
            </button>
          </div>
        </div>

        {successMsg && (
          <div className="flex items-center gap-2 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
            <CheckCircle2 className="w-4 h-4" /> {successMsg}
          </div>
        )}

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Buscar por empresa, funcionário ou CNPJ..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-teal-500 focus:border-teal-300 outline-none bg-white shadow-sm"
          />
        </div>

        {/* Master-Detail Table */}
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
          {/* Header */}
          <div className="grid grid-cols-[28px_1fr_1fr_1fr_1fr_1fr] sm:grid-cols-[28px_minmax(120px,1.5fr)_minmax(120px,1.3fr)_minmax(100px,1fr)_minmax(80px,1fr)_minmax(100px,1fr)] gap-0 bg-[#c9efe9] border-b border-gray-200 px-4 py-3">
            <div />
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#296d5e' }}>Funcionário</span>
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#296d5e' }}>Razão Social</span>
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#296d5e' }}>CNPJ</span>
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#296d5e' }}>Função</span>
            <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#296d5e' }}>Tipo de Exame</span>
          </div>

          {/* Rows */}
          <div className="divide-y divide-gray-100">
            {filtered.length === 0 ? (
              <div className="text-center py-16">
                <ClipboardList className="w-10 h-10 mx-auto mb-3 text-gray-300" />
                <p className="text-sm text-gray-500">Nenhum atendimento cadastrado</p>
                <p className="text-xs text-gray-400 mt-1">Clique em &quot;Novo Exame&quot; para começar</p>
              </div>
            ) : filtered.map((row) => {
              const item = row.raw;
              const rowKey = `${row._type}:${row.id}`;
              const isOpen = expandedRow === rowKey;
              const isExame = row._type === 'exame';

              const nrs = [];
              if (item.nrExtras?.nr35) nrs.push('NR35');
              if (item.nrExtras?.nr33) nrs.push('NR33');
              if (item.nrExtras?.nr10) nrs.push('NR10');
              if (item.nrExtras?.constCivil) nrs.push('Const. Civil');
              const examesMarcados = item.exames
                ? EXAMES_LIST.filter(e => item.exames[e.key]).map(e => e.label)
                : [];
              const pagLabel = { faturasMensal: 'Fatura Mensal', pixEmpresa: 'PIX Empresa', pagoFuncionario: 'Pago pelo Func.', outra: 'Outra' }[item.formaPagamento] || item.formaPagamento || '';
              const eSocialLabel = { audiomed: 'AUDIOMED', terceiros: 'Terceiros', adequacao: 'Em adequação' }[item.eSocialTipo] || item.eSocialTipo || '';
              const statusLabel = item.status === 'completed' ? 'Concluído' : item.status === 'cancelled' ? 'Cancelado' : 'Pendente';

              return (
                <div key={rowKey}>
                  {/* Master Row */}
                  <button
                    onClick={() => setExpandedRow(isOpen ? null : rowKey)}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setExpandedRow(isOpen ? null : rowKey); } }}
                    aria-expanded={isOpen}
                    className={`w-full text-left grid grid-cols-[28px_1fr_1fr_1fr_1fr_1fr] sm:grid-cols-[28px_minmax(120px,1.5fr)_minmax(120px,1.3fr)_minmax(100px,1fr)_minmax(80px,1fr)_minmax(100px,1fr)] gap-0 px-4 py-3 transition-colors duration-150 cursor-pointer group focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:ring-inset ${
                      isOpen ? 'bg-teal-50 border-l-4 border-l-teal-500' : 'hover:bg-gray-50 border-l-4 border-l-transparent'
                    }`}
                  >
                    <div className="flex items-center">
                      <svg className={`w-4 h-4 text-gray-400 group-hover:text-teal-600 transition-transform duration-200 ${isOpen ? 'rotate-90 text-teal-600' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                    <span className="text-sm font-medium text-gray-900 truncate pr-2 flex items-center gap-2 min-w-0">
                      <span className={`flex-shrink-0 text-[9px] font-semibold px-1.5 py-0.5 rounded uppercase tracking-wide ${isExame ? 'bg-blue-100 text-blue-700' : 'bg-teal-100 text-teal-700'}`}>
                        {isExame ? 'Exame' : 'Form'}
                      </span>
                      <span className="truncate">{row.nome || '—'}</span>
                    </span>
                    <span className="text-sm text-gray-700 truncate pr-2">{row.razaoSocial || '—'}</span>
                    <span className="text-sm text-gray-500 truncate pr-2">{row.cnpj || '—'}</span>
                    <span className="text-sm text-gray-500 truncate pr-2">{row.funcao || '—'}</span>
                    <span className="text-sm text-gray-700 truncate">{row.tipoExame || '—'}</span>
                  </button>

                  {/* Detail Panel */}
                  <div
                    className={`overflow-hidden transition-all duration-200 ease-in-out ${isOpen ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0'}`}
                  >
                    <div className="bg-gray-50/80 border-t border-gray-100 px-6 py-4 sm:px-8">
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                          {isExame ? 'Detalhes do exame' : 'Detalhes do formulário'}
                        </span>
                        <div className="flex gap-2">
                          {!isExame && (
                            <button onClick={() => openEdit(item)} className="text-xs text-teal-600 hover:text-teal-800 font-medium px-3 py-1 bg-teal-50 hover:bg-teal-100 rounded-lg transition cursor-pointer">
                              Editar
                            </button>
                          )}
                          <button
                            onClick={() => isExame ? handleDeleteExam(item.id) : handleDelete(item.id)}
                            className="text-xs text-red-500 hover:text-red-700 font-medium px-3 py-1 bg-red-50 hover:bg-red-100 rounded-lg transition cursor-pointer"
                          >
                            Excluir
                          </button>
                        </div>
                      </div>

                      {isExame ? (
                        /* Detalhe de Exame */
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                          <div className="space-y-3">
                            <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider pb-2 border-b border-gray-200">Empresa</h3>
                            <DetailField label="Empresa" value={item.empresa} />
                            <DetailField label="CNPJ" value={item.cnpjEmpresa} />
                          </div>
                          <div className="space-y-3">
                            <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider pb-2 border-b border-gray-200">Funcionário</h3>
                            <DetailField label="Funcionário" value={item.funcionario} />
                            <DetailField label="CPF" value={item.cpf} />
                            <DetailField label="Cargo / Função" value={item.cargo} />
                            <DetailField label="Setor" value={item.setor} />
                          </div>
                          <div className="space-y-3">
                            <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider pb-2 border-b border-gray-200">Informações do Exame</h3>
                            <DetailField label="Data" value={item.dataExame ? formatDate(item.dataExame) : '—'} />
                            <DetailField label="Tipo ASO" value={item.tipo} />
                            <DetailField label="Status" value={statusLabel} />
                            <DetailField label="Conclusão" value={item.conclusao} />
                            <DetailField label="Observações" value={item.observacoes} />
                          </div>
                        </div>
                      ) : (
                        /* Detalhe de Formulário */
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                          {/* Coluna 1: Dados da Empresa */}
                          <div className="space-y-3">
                            <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider pb-2 border-b border-gray-200">Dados da Empresa</h3>
                            <DetailField label="Razão Social" value={item.razaoSocial} />
                            <DetailField label="CNPJ" value={item.cnpj} />
                            <DetailField label="Endereço" value={item.endereco} />
                            <DetailField label="Email" value={item.email} />
                            <DetailField label="Telefone" value={item.telefone} />
                            <DetailField label="Forma de Pagamento" value={pagLabel} />
                            <DetailField label="e-Social" value={eSocialLabel} />
                          </div>

                          {/* Coluna 2: Dados do Funcionário */}
                          <div className="space-y-3">
                            <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider pb-2 border-b border-gray-200">Dados do Funcionário</h3>
                            <DetailField label="Funcionário" value={item.nome} />
                            <DetailField label="CPF" value={item.cpf} />
                            <DetailField label="RG" value={item.rg} />
                            <DetailField label="Função" value={item.funcao} />
                            <DetailField label="Setor" value={item.setor} />
                            <DetailField label="Matrícula e-Social" value={item.matriculaESocial} />
                            <DetailField label="Dt. Admissão" value={item.dtAdmissao ? formatDate(item.dtAdmissao) : '—'} />
                            <DetailField label="Dt. Nascimento" value={item.dtNascimento ? formatDate(item.dtNascimento) : '—'} />
                          </div>

                          {/* Coluna 3: Informações do Exame */}
                          <div className="space-y-3">
                            <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider pb-2 border-b border-gray-200">Informações do Exame</h3>
                            <DetailField label="Data" value={item.createdAt ? formatDate(item.createdAt.split('T')[0]) : '—'} />
                            <DetailField label="Tipo de Exame" value={tipoLabel(item.tipoExame)} />
                            <DetailField label="RENACH" value={item.renach} />
                            <DetailField label="NRs" value={nrs.length > 0 ? nrs.join(', ') : '—'} />
                            <DetailField label="Exames" value={examesMarcados.length > 0 ? examesMarcados.join(', ') : '—'} />
                            <DetailField label="Observações" value={item.observacoes} />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Modal Digitalização ── */}
        {showScanDialog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-black/50" onClick={() => setShowScanDialog(false)} />
            <div className="relative bg-white rounded-xl w-full max-w-lg shadow-xl" onClick={e => e.stopPropagation()}>
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
                <div className="flex items-center gap-2">
                  <ScanLine className="w-5 h-5 text-teal-600" />
                  <h2 className="text-lg font-semibold text-gray-900">Digitalização de Documentos</h2>
                </div>
                <button onClick={() => setShowScanDialog(false)} className="p-2 hover:bg-gray-100 rounded-lg cursor-pointer">
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>
              <div className="p-6 space-y-4">
                <p className="text-sm text-gray-500">Envie documentos para digitalização. Eles ficarão disponíveis para análise posterior.</p>
                <FileUpload onUpload={(f) => setScanFiles(prev => [...prev, ...f])} maxFiles={10} existingFiles={scanFiles} />
                <FilePreview files={scanFiles} onRemove={(i) => setScanFiles(prev => prev.filter((_, idx) => idx !== i))} />
              </div>
              <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-200">
                <button onClick={() => setShowScanDialog(false)} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium transition cursor-pointer">
                  Cancelar
                </button>
                <button onClick={handleScanSubmit} disabled={scanProcessing || scanFiles.length === 0}
                  className="flex items-center gap-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-300 text-white rounded-lg font-medium transition cursor-pointer">
                  <ScanLine className="w-4 h-4" />
                  {scanProcessing ? 'Enviando...' : `Digitalizar ${scanFiles.length || ''} documento(s)`}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ─── FORM VIEW ────────────────────────────────────────────────────────────────
  if (step === 2) {
    return (
      <GuiaExamesStep
        form={form}
        setGuia={setGuia}
        setNested={setNested}
        temAudiometria={temAudiometria}
        temAcuidadeVisual={temAcuidadeVisual}
        onBack={backToStep1}
        onCancel={() => setShowForm(false)}
        onSave={save}
        editingId={editingId}
      />
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {editingId ? 'Editar Formulário' : 'Novo Formulário ASO'}
          </h1>
          <p className="text-gray-500 mt-1">Passo 1 de 2 — Formulário ASO</p>
        </div>
        <button onClick={() => setShowForm(false)} className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition cursor-pointer">
          Cancelar
        </button>
      </div>

      {/* ── BLOCO 1: Dados da Empresa ── */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="bg-teal-700 text-white px-5 py-3">
          <h2 className="font-semibold text-sm tracking-wide uppercase">Dados da Empresa</h2>
          <p className="text-teal-200 text-xs mt-0.5">Inserir os dados da empresa para preenchimento do ASO</p>
        </div>
        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wide">Razão Social *</label>
            <EmpresaAutocomplete
              value={form.razaoSocial}
              onChange={(emp) => setForm(f => ({
                ...f,
                razaoSocial: emp.razaoSocial,
                cnpj:        emp.cnpj     ?? f.cnpj,
                endereco:    emp.endereco ?? f.endereco,
                email:       emp.email    ?? f.email,
                telefone:    emp.telefone ?? f.telefone,
              }))}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wide">CNPJ</label>
            <input value={form.cnpj} onChange={e => set('cnpj', e.target.value)}
              placeholder="00.000.000/0000-00" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wide">E-mail</label>
            <input type="email" value={form.email} onChange={e => set('email', e.target.value)}
              placeholder="contato@empresa.com" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wide">Tel. Fixo / WhatsApp</label>
            <input value={form.telefone} onChange={e => set('telefone', e.target.value)}
              placeholder="(92) 00000-0000" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none" />
          </div>
        </div>
      </div>

      {/* ── BLOCO 2: Dados do Funcionário ── */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="bg-teal-700 text-white px-5 py-3 flex items-center justify-between">
          <h2 className="font-semibold text-sm tracking-wide uppercase">Dados do Funcionário</h2>
          <span className="text-xs bg-teal-600 text-teal-100 px-2 py-0.5 rounded font-medium">É OBRIGATÓRIO APRESENTAR O RG (IDENTIDADE) PARA O ATENDIMENTO</span>
        </div>
        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wide">Nome do Funcionário *</label>
            <input
              value={form.nome}
              onChange={e => { set('nome', e.target.value); setAutoFillMsg(''); }}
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
                <AlertCircle className="w-3.5 h-3.5" /> Há funcionários com esse nome em empresas/funções diferentes. Preencha manualmente.
              </p>
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wide">Função</label>
            <input value={form.funcao} onChange={e => set('funcao', e.target.value)}
              placeholder="Cargo / Função" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wide">Setor</label>
            <input value={form.setor} onChange={e => set('setor', e.target.value)}
              placeholder="Setor / Departamento" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wide">RG (Identidade) *</label>
            <input value={form.rg} onChange={e => set('rg', e.target.value)}
              placeholder="0000000-0" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wide">CPF *</label>
            <input
              value={form.cpf}
              onChange={e => { set('cpf', e.target.value); setAutoFillMsg(''); }}
              onBlur={e => tryAutoFill(undefined, e.target.value)}
              placeholder="000.000.000-00"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wide">Matrícula no e-Social</label>
            <input value={form.matriculaESocial} onChange={e => set('matriculaESocial', e.target.value)}
              placeholder="Matrícula" className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wide">Data de Admissão</label>
            <DatePicker value={form.dtAdmissao} onChange={v => set('dtAdmissao', v)} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wide">Data de Nascimento</label>
            <DatePicker value={form.dtNascimento} onChange={v => set('dtNascimento', v)} />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wide">Forma de Pagamento</label>
            <select value={form.formaPagamento} onChange={e => set('formaPagamento', e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-teal-500 outline-none">
              <option value="">Selecione</option>
              <option value="faturasMensal">Fatura Mensal</option>
              <option value="pixEmpresa">PIX Empresa</option>
              <option value="pagoFuncionario">Pago pelo Funcionário</option>
              <option value="outra">Outra</option>
            </select>
          </div>
          {form.formaPagamento === 'outra' && (
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wide">Detalhar forma de pagamento</label>
              <textarea
                value={form.formaPagamentoDetalhe || ''}
                onChange={e => set('formaPagamentoDetalhe', e.target.value)}
                rows={2}
                placeholder="Descreva a forma de pagamento..."
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none resize-none"
              />
            </div>
          )}
        </div>
      </div>

      {/* ── BLOCO 3: Tipo de Exame ── */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="bg-teal-700 text-white px-5 py-3">
          <h2 className="font-semibold text-sm tracking-wide uppercase">Tipo de Exame</h2>
          <p className="text-teal-200 text-xs mt-0.5">Transmissão ao e-Social — Conforme PCMSO</p>
        </div>
        <div className="p-5 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {[
              { value: 'admissional',   label: 'Admissional' },
              { value: 'periodico',     label: 'Periódico' },
              { value: 'demissional',   label: 'Demissional' },
              { value: 'retorno',       label: 'Retorno ao Trabalho' },
              { value: 'mudancaFuncao', label: 'Mudança de Função' },
              { value: 'avalMedica',    label: 'Aval. Médica (monitoração pontual)' },
            ].map(opt => (
              <label key={opt.value} className={`flex items-center gap-2 p-2.5 rounded-lg border-2 cursor-pointer transition text-sm font-medium select-none ${
                form.tipoExame === opt.value
                  ? 'border-teal-600 bg-teal-50 text-teal-800'
                  : 'border-gray-200 text-gray-700 hover:border-teal-300 hover:bg-gray-50'
              }`}>
                <input type="radio" name="tipoExame" value={opt.value}
                  checked={form.tipoExame === opt.value}
                  onChange={() => set('tipoExame', opt.value)}
                  className="accent-teal-600" />
                {opt.label}
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* ── BLOCO 4: e-Social ── */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="bg-teal-700 text-white px-5 py-3">
          <h2 className="font-semibold text-sm tracking-wide uppercase">Informar detalhes para o e-Social</h2>
          <p className="text-teal-200 text-xs mt-0.5">Obrigatório</p>
        </div>
        <div className="p-5 grid grid-cols-1 sm:grid-cols-3 gap-2">
          {[
            { value: 'audiomed',  label: 'e-Social / XML (AUDIOMED)' },
            { value: 'terceiros', label: 'e-Social terceiros: RH empresa / CONT / Assessoria' },
            { value: 'adequacao', label: 'e-Social em fase de adequação' },
          ].map(opt => (
            <label key={opt.value} className={`flex items-center gap-2 p-2.5 rounded-lg border-2 cursor-pointer transition text-sm font-medium select-none ${
              form.eSocialTipo === opt.value
                ? 'border-teal-600 bg-teal-50 text-teal-800'
                : 'border-gray-200 text-gray-700 hover:border-teal-300 hover:bg-gray-50'
            }`}>
              <input type="radio" name="eSocial" value={opt.value}
                checked={form.eSocialTipo === opt.value}
                onChange={() => set('eSocialTipo', opt.value)}
                className="accent-teal-600" />
              {opt.label}
            </label>
          ))}
        </div>
      </div>

      {/* ── BLOCO 5: Extras / NRs ── */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="bg-teal-700 text-white px-5 py-3">
          <h2 className="font-semibold text-sm tracking-wide uppercase">ASO com informações extras</h2>
          <p className="text-teal-200 text-xs mt-0.5">Verifique seus PCMSO ou consulte o cliente — marque abaixo se necessário</p>
        </div>
        <div className="p-5 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { key: 'nr35',     label: 'Trab. em Altura — NR 35' },
            { key: 'nr33',     label: 'Espaço Confinado — NR 33' },
            { key: 'nr10',     label: 'Eletricidade — NR 10' },
            { key: 'constCivil', label: 'Construção Civil' },
          ].map(opt => (
            <label key={opt.key} className={`flex items-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition text-sm font-medium select-none ${
              form.nrExtras[opt.key]
                ? 'border-amber-500 bg-amber-50 text-amber-800'
                : 'border-gray-200 text-gray-700 hover:border-amber-300 hover:bg-gray-50'
            }`}>
              <input type="checkbox" checked={form.nrExtras[opt.key]}
                onChange={e => setNested('nrExtras', opt.key, e.target.checked)}
                className="accent-amber-500 w-4 h-4" />
              {opt.label}
            </label>
          ))}
        </div>
      </div>

      {/* ── BLOCO 6: Exames ── */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="bg-teal-700 text-white px-5 py-3">
          <h2 className="font-semibold text-sm tracking-wide uppercase">Exames a Realizar</h2>
          <p className="text-teal-200 text-xs mt-0.5">Transmissão ao e-Social — Conforme PCMSO — Marque os exames que serão realizados</p>
        </div>
        <div className="p-5">
          {/* RENACH */}
          <div className="mb-4 flex items-center gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <span className="text-xs font-semibold text-blue-700 whitespace-nowrap uppercase tracking-wide">Envio ao RENACH:</span>
            <div className="flex gap-4">
              {['Sim', 'Não'].map(opt => (
                <label key={opt} className="flex items-center gap-1.5 cursor-pointer text-sm text-blue-800 font-medium">
                  <input type="radio" name="renach" value={opt}
                    checked={form.renach === opt}
                    onChange={() => set('renach', opt)}
                    className="accent-blue-600" />
                  {opt}
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {EXAMES_LIST.map(exame => (
              <label key={exame.key} className={`flex items-center gap-2 p-2.5 rounded-lg border cursor-pointer transition text-sm select-none ${
                form.exames[exame.key]
                  ? 'border-teal-500 bg-teal-50 text-teal-800 font-medium'
                  : 'border-gray-200 text-gray-700 hover:border-teal-300 hover:bg-gray-50'
              }`}>
                <input
                  type="checkbox"
                  checked={form.exames[exame.key]}
                  onChange={e => setNested('exames', exame.key, e.target.checked)}
                  className="accent-teal-600 w-4 h-4 flex-shrink-0"
                />
                {exame.label}
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* ── BLOCO 7: Observações ── */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="bg-gray-100 px-5 py-3 border-b border-gray-200">
          <h2 className="font-semibold text-sm text-gray-700 uppercase tracking-wide">Observações</h2>
        </div>
        <div className="p-5">
          <textarea
            value={form.observacoes}
            onChange={e => set('observacoes', e.target.value)}
            rows={3}
            placeholder="Observações adicionais, exames específicos, instruções para ASO diferenciado..."
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none resize-none"
          />
        </div>
      </div>

      {/* ── Ações ── */}
      <div className="flex justify-end gap-3 pb-6">
        <button onClick={() => setShowForm(false)}
          className="px-5 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition cursor-pointer">
          Cancelar
        </button>
        <button
          onClick={goToStep2}
          disabled={!form.razaoSocial || !form.nome}
          className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-300 text-white rounded-lg text-sm font-medium transition cursor-pointer">
          Avançar para Guia de Exames →
        </button>
      </div>
    </div>
  );
}

// ─── PASSO 2: Guia de Exames (AUDIOMED) ───────────────────────────────────────
// Espelha o formulário físico da imagem enviada, pré-preenchido com os dados
// já informados no Passo 1 (empresa, funcionário, exames marcados, NRs).
function GuiaExamesStep({ form, setGuia, setNested, temAudiometria, temAcuidadeVisual, onBack, onCancel, onSave, editingId }) {
  const tipoLabel = ({
    admissional: 'Admissional', periodico: 'Periódico', demissional: 'Demissional',
    retorno: 'Retorno ao Trabalho', mudancaFuncao: 'Mudança de Função',
    avalMedica: 'Aval. Médica', pagoFuncionario: 'Pago pelo Funcionário', outra: 'Outra',
  })[form.tipoExame] || form.tipoExame || '—';

  const nrsAtivas = [
    form.nrExtras?.nr35 && 'NR 35 — Trab. em Altura',
    form.nrExtras?.nr33 && 'NR 33 — Espaço Confinado',
    form.nrExtras?.nr10 && 'NR 10 — Eletricidade',
    form.nrExtras?.constCivil && 'Construção Civil',
  ].filter(Boolean);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {editingId ? 'Editar Formulário' : 'Novo Formulário ASO'}
          </h1>
          <p className="text-gray-500 mt-1">Passo 2 de 2 — Guia de Exames</p>
        </div>
        <button onClick={onCancel} className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition cursor-pointer">
          Cancelar
        </button>
      </div>

      {/* ── Resumo pré-preenchido do Passo 1 ── */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="bg-teal-700 text-white px-5 py-3 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-sm tracking-wide uppercase">Guia de Exames</h2>
            <p className="text-teal-200 text-xs mt-0.5">Dados preenchidos automaticamente a partir do formulário anterior</p>
          </div>
          <div className="flex gap-3 text-xs">
            <label className="flex items-center gap-1.5 text-white cursor-pointer">
              <input type="checkbox" checked={form.guia.entregaImpresso}
                onChange={e => setGuia(['entregaImpresso'], e.target.checked)}
                className="accent-teal-300 w-3.5 h-3.5" />
              Impresso na hora
            </label>
            <label className="flex items-center gap-1.5 text-white cursor-pointer">
              <input type="checkbox" checked={form.guia.entregaEmail}
                onChange={e => setGuia(['entregaEmail'], e.target.checked)}
                className="accent-teal-300 w-3.5 h-3.5" />
              E-mail
            </label>
          </div>
        </div>
        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <DetailField label="Nome" value={form.nome} />
          <DetailField label="Função" value={form.funcao} />
          <DetailField label="RG" value={form.rg} />
          <DetailField label="Tipo" value={tipoLabel} />
          <DetailField label="Empresa / CNPJ" value={[form.razaoSocial, form.cnpj].filter(Boolean).join(' — ')} />
          <DetailField label="Data de Nascimento" value={form.dtNascimento ? formatDate(form.dtNascimento) : '—'} />
          {nrsAtivas.length > 0 && (
            <div className="sm:col-span-2 flex flex-wrap gap-2">
              {nrsAtivas.map(nr => (
                <span key={nr} className="flex items-center gap-1.5 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg">
                  <input type="checkbox" checked readOnly className="accent-amber-500 w-3.5 h-3.5 pointer-events-none" />
                  {nr}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Exames Solicitados (já marcados automaticamente conforme o Passo 1) ── */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="bg-teal-700 text-white px-5 py-3">
          <h2 className="font-semibold text-sm tracking-wide uppercase">Exames Solicitados</h2>
          <p className="text-teal-200 text-xs mt-0.5">Marcados automaticamente conforme selecionado no Passo 1 — ajuste se necessário</p>
        </div>
        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {EXAMES_LIST.map(exame => (
            <label key={exame.key} className={`flex items-center gap-2 p-2.5 rounded-lg border cursor-pointer transition text-sm select-none ${
              form.exames[exame.key]
                ? 'border-teal-500 bg-teal-50 text-teal-800 font-medium'
                : 'border-gray-200 text-gray-700 hover:border-teal-300 hover:bg-gray-50'
            }`}>
              <input
                type="checkbox"
                checked={form.exames[exame.key]}
                onChange={e => setNested('exames', exame.key, e.target.checked)}
                className="accent-teal-600 w-4 h-4 flex-shrink-0"
              />
              {exame.label}
            </label>
          ))}
        </div>
      </div>

      {/* ── Audiometria (só aparece se marcado no Passo 1) ── */}
      {temAudiometria && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="bg-teal-700 text-white px-5 py-3">
            <h2 className="font-semibold text-sm tracking-wide uppercase">Audiometria Tonal</h2>
            <p className="text-teal-200 text-xs mt-0.5">Limiares por frequência (Hz) — Via Aérea (VA) e Via Óssea (VO)</p>
          </div>
          <div className="p-5 space-y-6 overflow-x-auto">
            {[
              { side: 'od', label: 'OD — Orelha Direita' },
              { side: 'oe', label: 'OE — Orelha Esquerda' },
            ].map(({ side, label }) => (
              <div key={side}>
                <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">{label}</h3>
                <table className="w-full text-sm border-collapse min-w-[520px]">
                  <thead>
                    <tr>
                      <th className="text-left text-[11px] font-semibold text-gray-500 uppercase pb-2 pr-2 w-16">Via</th>
                      {AUDIOMETRIA_FREQS.map(f => (
                        <th key={f} className="text-center text-[11px] font-semibold text-gray-500 uppercase pb-2 px-1">{f}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {['va', 'vo'].map(via => (
                      <tr key={via}>
                        <td className="text-xs font-semibold text-gray-600 uppercase pr-2 py-1">{via}</td>
                        {AUDIOMETRIA_FREQS.map(f => (
                          <td key={f} className="px-1 py-1">
                            <input
                              value={form.guia.audiometria[side][via][f]}
                              onChange={e => setGuia(['audiometria', side, via, String(f)], e.target.value)}
                              placeholder="—"
                              className="w-14 text-center border border-gray-300 rounded-md px-1 py-1.5 text-xs focus:ring-2 focus:ring-teal-500 outline-none"
                            />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Acuidade Visual (só aparece se marcado no Passo 1) ── */}
      {temAcuidadeVisual && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="bg-teal-700 text-white px-5 py-3">
            <h2 className="font-semibold text-sm tracking-wide uppercase">Acuidade Visual</h2>
          </div>
          <div className="p-5 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wide">Usa óculos?</label>
                <div className="flex gap-4">
                  {['Sim', 'Não'].map(opt => (
                    <label key={opt} className="flex items-center gap-1.5 cursor-pointer text-sm text-gray-700">
                      <input type="radio" name="usaOculos" value={opt}
                        checked={form.guia.usaOculos === opt}
                        onChange={() => setGuia(['usaOculos'], opt)}
                        className="accent-teal-600" />
                      {opt}
                    </label>
                  ))}
                </div>
              </div>
              {form.guia.usaOculos === 'Sim' && (
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wide">Perto / Longe / Ambos</label>
                  <div className="flex gap-4">
                    {['Perto', 'Longe', 'Ambos'].map(opt => (
                      <label key={opt} className="flex items-center gap-1.5 cursor-pointer text-sm text-gray-700">
                        <input type="radio" name="usaOculosTipo" value={opt}
                          checked={form.guia.usaOculosTipo === opt}
                          onChange={() => setGuia(['usaOculosTipo'], opt)}
                          className="accent-teal-600" />
                        {opt}
                      </label>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wide">Tratamento ambulatorial?</label>
                <div className="flex gap-4">
                  {['Sim', 'Não'].map(opt => (
                    <label key={opt} className="flex items-center gap-1.5 cursor-pointer text-sm text-gray-700">
                      <input type="radio" name="tratamentoAmbulatorial" value={opt}
                        checked={form.guia.tratamentoAmbulatorial === opt}
                        onChange={() => setGuia(['tratamentoAmbulatorial'], opt)}
                        className="accent-teal-600" />
                      {opt}
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Teste p/ Longe — Quadro de Snellen</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { key: 'snellenSemCorrecao', label: 'Sem Correção' },
                  { key: 'snellenComCorrecao', label: 'Com Correção' },
                ].map(({ key, label }) => (
                  <div key={key} className="grid grid-cols-3 gap-2 items-end">
                    <span className="col-span-3 text-xs font-medium text-gray-500">{label}</span>
                    {['od', 'oe', 'ao'].map(lado => (
                      <div key={lado}>
                        <label className="block text-[10px] font-semibold text-gray-500 uppercase mb-1">{lado}</label>
                        <input value={form.guia[key][lado]} onChange={e => setGuia([key, lado], e.target.value)}
                          className="w-full border border-gray-300 rounded-md px-2 py-1.5 text-xs focus:ring-2 focus:ring-teal-500 outline-none" />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">Teste p/ Perto — Escala Jaeger</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wide">Sem Correção</label>
                  <input value={form.guia.jaegerSemCorrecao} onChange={e => setGuia(['jaegerSemCorrecao'], e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wide">Com Correção</label>
                  <input value={form.guia.jaegerComCorrecao} onChange={e => setGuia(['jaegerComCorrecao'], e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1 uppercase tracking-wide">Teste de Cores — Ishihara (10 imagens) · AO</label>
              <input value={form.guia.testeCoresIshihara} onChange={e => setGuia(['testeCoresIshihara'], e.target.value)}
                className="w-full sm:w-48 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none" />
            </div>
          </div>
        </div>
      )}

      {/* ── Ações ── */}
      <div className="flex justify-between gap-3 pb-6">
        <button onClick={onBack}
          className="px-5 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition cursor-pointer">
          ← Voltar
        </button>
        <button
          onClick={onSave}
          className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-sm font-medium transition cursor-pointer">
          {editingId ? 'Salvar Alterações' : 'Salvar Formulário'}
        </button>
      </div>
    </div>
  );
}

// ─── Autocomplete de Empresa ──────────────────────────────────────────────────
function EmpresaAutocomplete({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const wrapperRef = useRef(null);

  const suggestions = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!q || q.length < 2) return [];
    return mockEmpresas
      .filter(e => e.razaoSocial.toLowerCase().includes(q))
      .slice(0, 8);
  }, [value]);

  useEffect(() => {
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const select = (emp) => {
    onChange(emp);
    setOpen(false);
  };

  const handleKeyDown = (e) => {
    if (!open || suggestions.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlighted(h => Math.min(h + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlighted(h => Math.max(h - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      select(suggestions[highlighted]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const highlight = (text) => {
    const q = value.trim();
    if (!q) return text;
    const idx = text.toLowerCase().indexOf(q.toLowerCase());
    if (idx === -1) return text;
    return (
      <>
        {text.slice(0, idx)}
        <span className="bg-teal-100 text-teal-800 font-semibold">{text.slice(idx, idx + q.length)}</span>
        {text.slice(idx + q.length)}
      </>
    );
  };

  return (
    <div ref={wrapperRef} className="relative">
      <input
        value={value}
        onChange={e => { onChange({ razaoSocial: e.target.value }); setOpen(true); setHighlighted(0); }}
        onFocus={() => suggestions.length > 0 && setOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder="Nome da empresa"
        autoComplete="off"
        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-teal-500 outline-none"
      />
      {open && suggestions.length > 0 && (
        <ul className="absolute z-50 left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
          {suggestions.map((emp, i) => (
            <li
              key={emp.razaoSocial}
              onMouseDown={() => select(emp)}
              onMouseEnter={() => setHighlighted(i)}
              className={`px-3 py-2.5 text-sm cursor-pointer ${i === highlighted ? 'bg-teal-50 text-teal-900' : 'text-gray-700 hover:bg-gray-50'}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="truncate">{highlight(emp.razaoSocial)}</span>
                {emp.cnpj && <span className="text-xs text-gray-400 flex-shrink-0">{emp.cnpj}</span>}
              </div>
              {(emp.endereco || emp.telefone) && (
                <div className="text-xs text-gray-400 mt-0.5 truncate">
                  {[emp.endereco, emp.telefone].filter(Boolean).join(' · ')}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// Helper component to display detail fields in a consistent format
const DetailField = ({ label, value }) => (
  <div>
    <p className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1">{label}</p>
    <p className="text-sm text-gray-900 break-words">{value || '—'}</p>
  </div>
);
