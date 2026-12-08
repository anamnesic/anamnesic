import { useState, useMemo, useRef, useEffect } from 'react';
import { useCollection } from '../hooks/useCollection';
import { Plus, X, Search, Edit2, Trash2, ClipboardList, Clock, CheckCircle, CalendarClock, RotateCcw } from 'lucide-react';
import DatePicker from '../components/DatePicker';
import mockEmpresas from '../utils/mockEmpresas.json';

// Exames que costumam ficar pendentes (funcionário não entrega/não consegue fazer)
const EXAMES_PENDENTES = [
  'Parasitológico de fezes',
  'Rotina (sumário) de urina',
  'Toxicológico',
  'BETA HCG Qualitativo',
  'Hemograma com contagem de plaquetas',
  'Glicemia',
  'Colesterol Total',
  'Triglicerídeos',
  'Creatinina',
  'Ureia',
  'TGO',
  'TGP',
  'Gama GT',
  'Ácido Úrico',
  'Sífilis - VDRL',
  'Hepatite B - HBsAG',
  'Hepatite C - anti-HCV',
  'Molecular Simples',
  'Etanol Urina',
  'Audiometria',
  'Espirometria',
  'EEG - Eletroencefalograma',
  'ECG - Eletrocardiograma',
  'RX de Tórax',
  'RX de Coluna Lombo-Sacra',
  'Acuidade Visual',
  'Teste Ergométrico',
];

const MEDICOS = ['Dr. Admin', 'Dra. Ana Silva'];

const PENDENCIA_STATUS = {
  pending: { label: 'Pendente', color: 'bg-yellow-100 text-yellow-800' },
  rescheduled: { label: 'Remarcado', color: 'bg-blue-100 text-blue-800' },
  resolved: { label: 'Entregue', color: 'bg-green-100 text-green-800' },
};

const EMPTY_FORM = { funcionarioId: '', medico: '', empresa: '', date: '', dataRemarcar: '', examesPendentes: [], outro: false, notasOutro: '', status: 'pending' };

const formatBR = (d) => (d ? d.split('-').reverse().join('/') : '—');

export default function Appointments() {
  const { data: appointments, add, update, remove } = useCollection('appointments');
  const { data: funcionarios } = useCollection('funcionarios');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  // Soma 7 dias a uma data yyyy-mm-dd
  const addWeek = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr + 'T00:00:00');
    d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
  };

  const handleDateChange = (v) => setForm(f => ({ ...f, date: v, dataRemarcar: addWeek(v) }));

  const toggleExame = (exame) => {
    setForm(f => ({
      ...f,
      examesPendentes: f.examesPendentes.includes(exame)
        ? f.examesPendentes.filter(e => e !== exame)
        : [...f.examesPendentes, exame],
    }));
  };

  const stats = useMemo(() => ({
    total: appointments.length,
    pending: appointments.filter(a => (a.status || 'pending') === 'pending').length,
    rescheduled: appointments.filter(a => a.status === 'rescheduled').length,
    resolved: appointments.filter(a => a.status === 'resolved').length,
  }), [appointments]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return appointments
      .filter(a => {
        const exames = (a.examesPendentes || (a.examePendente ? [a.examePendente] : [])).join(' ');
        return (
          (a.funcionarioNome || a.patientName || '').toLowerCase().includes(q) ||
          (a.empresa || '').toLowerCase().includes(q) ||
          (a.medico || a.doctor || '').toLowerCase().includes(q) ||
          exames.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }, [appointments, search]);

  const save = async () => {
    const funcionario = funcionarios.find(f => f.id === form.funcionarioId);
    const apt = {
      ...form,
      patientName: funcionario?.nome || 'Funcionário',
      funcionarioNome: funcionario?.nome || '',
      status: form.status || 'pending',
    };
    if (editing) {
      await update(editing.id, apt);
    } else {
      await add(apt);
    }
    closeModal();
  };

  const closeModal = () => { setShowModal(false); setEditing(null); setForm(EMPTY_FORM); };

  const openNew = () => {
    const today = new Date().toISOString().split('T')[0];
    setEditing(null);
    setForm({ ...EMPTY_FORM, date: today, dataRemarcar: addWeek(today) });
    setShowModal(true);
  };

  const openEdit = (apt) => {
    setEditing(apt);
    const exames = apt.examesPendentes || (apt.examePendente && apt.examePendente !== 'Outro' ? [apt.examePendente] : []);
    setForm({
      funcionarioId: apt.funcionarioId || '',
      medico: apt.medico || apt.doctor || '',
      empresa: apt.empresa || apt.procedure || '',
      date: apt.date || '',
      dataRemarcar: apt.dataRemarcar || addWeek(apt.date),
      examesPendentes: exames,
      outro: apt.outro ?? (apt.examePendente === 'Outro' || !!apt.notasOutro),
      notasOutro: apt.notasOutro || apt.notes || '',
      status: apt.status || 'pending',
    });
    setShowModal(true);
  };

  const handleDelete = async (apt) => {
    if (window.confirm(`Excluir a pendência de "${apt.funcionarioNome || apt.patientName}"?`)) {
      await remove(apt.id);
    }
  };

  const cycleStatus = async (apt) => {
    const order = ['pending', 'rescheduled', 'resolved'];
    const current = apt.status || 'pending';
    const next = order[(order.indexOf(current) + 1) % order.length];
    await update(apt.id, { status: next });
  };

  const handleResetData = () => {
    if (confirm('⚠️ Deseja resetar todos os dados? Isso vai recarregar a página.')) {
      window.resetMockData?.();
    }
  };

  const canSave = form.funcionarioId && form.medico && form.empresa && form.date &&
    (form.examesPendentes.length > 0 || (form.outro && form.notasOutro.trim()));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Pendências</h1>
          <p className="text-gray-500 mt-1">Exames pendentes de entrega pelos funcionários</p>
        </div>
        <button onClick={openNew} className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-medium transition cursor-pointer">
          <Plus className="w-4 h-4" /> Nova Pendência
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Total', value: stats.total, Icon: ClipboardList, color: 'teal' },
          { label: 'Pendentes', value: stats.pending, Icon: Clock, color: 'yellow' },
          { label: 'Remarcados', value: stats.rescheduled, Icon: CalendarClock, color: 'blue' },
          { label: 'Entregues', value: stats.resolved, Icon: CheckCircle, color: 'green' },
        ].map(({ label, value, Icon, color }) => (
          <div key={label} className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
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
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por funcionário, empresa, médico ou exame..."
          className="w-full pl-11 pr-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
        />
      </div>

      {/* Table */}
      <div className="bg-[#f9feff] rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-[#c9efe9] border-b border-gray-200">
                <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#296d5e' }}>Funcionário</th>
                <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider hidden md:table-cell" style={{ color: '#296d5e' }}>Médico</th>
                <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#296d5e' }}>Exames Pendentes</th>
                <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider hidden sm:table-cell" style={{ color: '#296d5e' }}>Visita</th>
                <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider hidden sm:table-cell" style={{ color: '#296d5e' }}>Remarcar</th>
                <th className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#296d5e' }}>Status</th>
                <th className="text-right px-4 py-3 text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#296d5e' }}>Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-16 text-center">
                    <ClipboardList className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 font-medium">{search ? 'Nenhuma pendência encontrada' : 'Nenhuma pendência registrada'}</p>
                    {!search && (
                      <div className="mt-4 flex flex-col items-center gap-2">
                        <p className="text-gray-400 text-sm">Clique em "Nova Pendência" para começar</p>
                        {appointments.length === 0 && (
                          <button onClick={handleResetData} className="inline-flex items-center gap-2 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg text-sm font-medium transition cursor-pointer">
                            <RotateCcw className="w-4 h-4" /> Carregar Demo
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              ) : (
                filtered.map((apt) => {
                  const exames = apt.examesPendentes || (apt.examePendente ? [apt.examePendente] : []);
                  const st = PENDENCIA_STATUS[apt.status || 'pending'] || PENDENCIA_STATUS.pending;
                  return (
                    <tr key={apt.id} className="hover:bg-teal-50/40 transition">
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900">{apt.funcionarioNome || apt.patientName || '—'}</p>
                        <p className="text-xs text-gray-400 truncate max-w-[200px]">{apt.empresa || '—'}</p>
                      </td>
                      <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{apt.medico || apt.doctor || '—'}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-1 max-w-[280px]">
                          {exames.map(e => (
                            <span key={e} className="inline-block px-2 py-0.5 bg-teal-100 text-teal-800 rounded-full text-xs">{e}</span>
                          ))}
                          {apt.outro && apt.notasOutro && (
                            <span className="inline-block px-2 py-0.5 bg-amber-100 text-amber-800 rounded-full text-xs" title={apt.notasOutro}>Outro</span>
                          )}
                          {exames.length === 0 && !apt.notasOutro && <span className="text-gray-400">—</span>}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-gray-600 hidden sm:table-cell whitespace-nowrap">{formatBR(apt.date)}</td>
                      <td className="px-4 py-3 text-gray-600 hidden sm:table-cell whitespace-nowrap">{formatBR(apt.dataRemarcar)}</td>
                      <td className="px-4 py-3">
                        <button onClick={() => cycleStatus(apt)} className={`px-2.5 py-1 rounded-full text-xs font-medium transition cursor-pointer ${st.color}`} title="Clique para alterar o status">
                          {st.label}
                        </button>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => openEdit(apt)} className="p-2 hover:bg-gray-100 rounded-lg transition cursor-pointer" title="Editar">
                            <Edit2 className="w-4 h-4 text-teal-600" />
                          </button>
                          <button onClick={() => handleDelete(apt)} className="p-2 hover:bg-red-50 rounded-lg transition cursor-pointer" title="Excluir">
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-[#f9feff] rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">{editing ? 'Editar Pendência' : 'Nova Pendência'}</h2>
              <button onClick={closeModal} className="p-2 hover:bg-gray-100 rounded-lg cursor-pointer" aria-label="Fechar"><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Funcionário *</label>
                <select value={form.funcionarioId} onChange={e => setForm({...form, funcionarioId: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none bg-white">
                  <option value="">Selecione um funcionário</option>
                  {funcionarios.map(f => <option key={f.id} value={f.id}>{f.nome}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Médico *</label>
                <select value={form.medico} onChange={e => setForm({...form, medico: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none bg-white">
                  <option value="">Selecione um médico</option>
                  {MEDICOS.map(m => <option key={m}>{m}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Empresa *</label>
                <select value={form.empresa} onChange={e => setForm({...form, empresa: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none bg-white">
                  <option value="">Selecione a empresa</option>
                  {mockEmpresas.map(emp => <option key={emp.razaoSocial} value={emp.razaoSocial}>{emp.razaoSocial}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Data da Visita *</label>
                  <DatePicker value={form.date} onChange={handleDateChange} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Remarcar para</label>
                  <DatePicker value={form.dataRemarcar} onChange={v => setForm({...form, dataRemarcar: v})} />
                  <p className="text-xs text-gray-400 mt-1">Ajustado para a semana seguinte. Você pode editar.</p>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Exames Pendentes *</label>
                <ExameSearchSelect
                  selected={form.examesPendentes}
                  outro={form.outro}
                  onToggle={toggleExame}
                  onToggleOutro={() => setForm(f => ({ ...f, outro: !f.outro }))}
                />
              </div>
              {form.outro && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Especifique a pendência</label>
                  <textarea value={form.notasOutro} onChange={e => setForm({...form, notasOutro: e.target.value})} rows={3}
                    placeholder="Descreva o exame ou material que está pendente..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none resize-none" />
                </div>
              )}
              {editing && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select value={form.status} onChange={e => setForm({...form, status: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none bg-white">
                    {Object.entries(PENDENCIA_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </div>
              )}
            </div>
            <div className="flex justify-end gap-3 p-4 sm:p-6 border-t border-gray-200">
              <button onClick={closeModal} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium transition cursor-pointer">Cancelar</button>
              <button onClick={save} disabled={!canSave}
                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-300 text-white rounded-lg font-medium transition cursor-pointer">
                {editing ? 'Salvar' : 'Registrar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Dropdown de busca de exames (multi-seleção) ──────────────────────────────
function ExameSearchSelect({ selected, outro, onToggle, onToggleOutro }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = EXAMES_PENDENTES.filter(e => e.toLowerCase().includes(q));
    return list;
  }, [query]);

  const showOutroOption = 'outro'.includes(query.trim().toLowerCase()) || query.trim() === '';

  return (
    <div ref={wrapperRef} className="relative">
      {/* Chips selecionados */}
      {(selected.length > 0 || outro) && (
        <div className="flex flex-wrap gap-1 mb-2">
          {selected.map(exame => (
            <span key={exame} className="inline-flex items-center gap-1 px-2 py-0.5 bg-teal-100 text-teal-800 rounded-full text-xs">
              {exame}
              <button type="button" onClick={() => onToggle(exame)} className="hover:text-teal-950 cursor-pointer" aria-label={`Remover ${exame}`}>
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
          {outro && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-amber-100 text-amber-800 rounded-full text-xs">
              Outro
              <button type="button" onClick={onToggleOutro} className="hover:text-amber-950 cursor-pointer" aria-label="Remover Outro">
                <X className="w-3 h-3" />
              </button>
            </span>
          )}
        </div>
      )}

      {/* Barra de busca */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          value={query}
          onChange={e => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder="Pesquisar exame..."
          className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none text-sm"
        />
      </div>

      {open && (
        <ul className="absolute z-20 mt-1 w-full bg-white border border-gray-200 rounded-lg shadow-xl max-h-52 overflow-y-auto">
          {suggestions.length === 0 && !showOutroOption && (
            <li className="px-3 py-2 text-sm text-gray-400">Nenhum exame encontrado</li>
          )}
          {suggestions.map(exame => {
            const isSel = selected.includes(exame);
            return (
              <li key={exame}
                onClick={() => onToggle(exame)}
                className={`px-3 py-2 text-sm cursor-pointer flex items-center gap-2 ${isSel ? 'bg-teal-50 text-teal-900 font-medium' : 'text-gray-700 hover:bg-gray-50'}`}
              >
                <input type="checkbox" readOnly checked={isSel} className="accent-teal-600 w-4 h-4 pointer-events-none" />
                <span className="truncate">{exame}</span>
              </li>
            );
          })}
          {showOutroOption && (
            <li onClick={onToggleOutro}
              className={`px-3 py-2 text-sm cursor-pointer flex items-center gap-2 border-t border-gray-100 ${outro ? 'bg-amber-50 text-amber-900 font-medium' : 'text-gray-700 hover:bg-gray-50'}`}
            >
              <input type="checkbox" readOnly checked={outro} className="accent-amber-600 w-4 h-4 pointer-events-none" />
              <span>Outro (especificar)</span>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
