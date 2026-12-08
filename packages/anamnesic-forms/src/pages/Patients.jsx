import { useState, useMemo, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Search, Plus, X, Users } from 'lucide-react';
import { useCollection } from '../hooks/useCollection';
import DatePicker from '../components/DatePicker';
import mockEmpresas from '../utils/mockEmpresas.json';

const modosPagamento = ['Fatura Mensal', 'PIX Empresa', 'Pago pelo Funcionário', 'Outra'];
const rowColors = ['bg-white', 'bg-teal-50/40'];

const MOCK_SEED = [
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
  },
];

const emptyForm = {
  nome: '',
  empresaId: '',
  funcao: '',
  setor: '',
  matriculaESocial: '',
  rg: '',
  cpf: '',
  dtAdmissao: '',
  dtNascimento: '',
  formaPagamento: '',
};

export default function Patients() {
  const { data: funcionarios, add, update, remove } = useCollection('funcionarios');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const filtered = funcionarios.filter(f =>
    (f.nome || '').toLowerCase().includes(search.toLowerCase()) ||
    (f.funcao || '').toLowerCase().includes(search.toLowerCase()) ||
    (f.cpf || '').includes(search) ||
    (f.empresaId || '').toLowerCase().includes(search.toLowerCase())
  );

  const openNew = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (func) => {
    setEditing(func);
    setForm({
      nome:             func.nome             || '',
      empresaId:        func.empresaId        || '',
      funcao:           func.funcao           || '',
      setor:            func.setor            || '',
      matriculaESocial: func.matriculaESocial || '',
      rg:               func.rg               || '',
      cpf:              func.cpf              || '',
      dtAdmissao:       func.dtAdmissao       || '',
      dtNascimento:     func.dtNascimento     || '',
      formaPagamento:   func.formaPagamento   || '',
    });
    setShowModal(true);
  };

  const save = async () => {
    if (!form.nome.trim()) return;
    if (editing) {
      await update(editing.id, form);
    } else {
      await add({ ...form, createdAt: new Date().toISOString() });
    }
    setShowModal(false);
    setEditing(null);
    setForm(emptyForm);
  };

  const handleDelete = async (func, e) => {
    e.stopPropagation();
    if (window.confirm(`Deseja excluir "${func.nome}"?`)) {
      await remove(func.id);
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '—';
    const [y, m, d] = dateStr.split('-');
    return `${d}/${m}/${y}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Funcionários</h1>
          <p className="text-gray-500 mt-1">{funcionarios.length} registros</p>
        </div>
        <button onClick={openNew} className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-medium transition cursor-pointer">
          <Plus className="w-4 h-4" /> Novo Funcionário
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nome, função, empresa ou CPF..."
          className="w-full pl-11 pr-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm whitespace-nowrap">
            <thead>
              <tr className="bg-[#c9efe9] border-b border-gray-200">
                <th className="text-left px-3 py-3 text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#296d5e' }}>Nome</th>
                <th className="text-left px-3 py-3 text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#296d5e' }}>Empresa</th>
                <th className="text-left px-3 py-3 text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#296d5e' }}>Função</th>
                <th className="text-left px-3 py-3 text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#296d5e' }}>Setor</th>
                <th className="text-left px-3 py-3 text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#296d5e' }}>CPF</th>
                <th className="text-left px-3 py-3 text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#296d5e' }}>RG</th>
                <th className="text-left px-3 py-3 text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#296d5e' }}>Dt. Admissão</th>
                <th className="text-left px-3 py-3 text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#296d5e' }}>Dt. Nascimento</th>
                <th className="text-left px-3 py-3 text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#296d5e' }}>Forma de PGTO</th>
                <th className="px-3 py-3" />
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center py-16">
                    <Users className="w-10 h-10 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500">{search ? 'Nenhum funcionário encontrado' : 'Nenhum funcionário cadastrado'}</p>
                    {!search && <p className="text-gray-400 text-sm mt-1">Clique em "Novo Funcionário" para começar</p>}
                  </td>
                </tr>
              ) : filtered.map((func, index) => (
                <tr
                  key={func.id}
                  onClick={() => openEdit(func)}
                  className={`${rowColors[index % 2]} hover:bg-teal-50 transition cursor-pointer border-b border-gray-100`}
                >
                  <td className="px-3 py-3 font-medium text-gray-900">{func.nome}</td>
                  <td className="px-3 py-3 text-gray-600">{func.empresaId || '—'}</td>
                  <td className="px-3 py-3 text-gray-600">{func.funcao || '—'}</td>
                  <td className="px-3 py-3 text-gray-600">{func.setor || '—'}</td>
                  <td className="px-3 py-3 text-gray-600">{func.cpf || '—'}</td>
                  <td className="px-3 py-3 text-gray-600">{func.rg || '—'}</td>
                  <td className="px-3 py-3 text-gray-600">{formatDate(func.dtAdmissao)}</td>
                  <td className="px-3 py-3 text-gray-600">{formatDate(func.dtNascimento)}</td>
                  <td className="px-3 py-3 text-gray-600">{func.formaPagamento || '—'}</td>
                  <td className="px-3 py-3 text-right">
                    <button
                      onClick={(e) => handleDelete(func, e)}
                      className="p-1.5 hover:bg-red-50 rounded-lg transition cursor-pointer"
                      title="Excluir"
                    >
                      <X className="w-4 h-4 text-red-400" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">{editing ? 'Editar Funcionário' : 'Novo Funcionário'}</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-lg cursor-pointer" aria-label="Fechar">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome *</label>
                <input value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value.toUpperCase() })} placeholder="NOME COMPLETO"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Empresa</label>
                <EmpresaAutocomplete
                  value={form.empresaId}
                  onChange={(emp) => setForm(f => ({ ...f, empresaId: emp.razaoSocial }))}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Função</label>
                  <input value={form.funcao} onChange={e => setForm({ ...form, funcao: e.target.value })} placeholder="Cargo / Função"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Setor</label>
                  <input value={form.setor} onChange={e => setForm({ ...form, setor: e.target.value })} placeholder="Setor / Departamento"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Matrícula e-Social</label>
                  <input value={form.matriculaESocial} onChange={e => setForm({ ...form, matriculaESocial: e.target.value })} placeholder="Matrícula"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">RG</label>
                  <input value={form.rg} onChange={e => setForm({ ...form, rg: e.target.value })} placeholder="0000000-0"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">CPF *</label>
                <input value={form.cpf} onChange={e => setForm({ ...form, cpf: e.target.value })} placeholder="000.000.000-00"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Dt. Admissão</label>
                  <DatePicker value={form.dtAdmissao} onChange={v => setForm({ ...form, dtAdmissao: v })} />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Dt. Nascimento</label>
                  <DatePicker value={form.dtNascimento} onChange={v => setForm({ ...form, dtNascimento: v })} />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Forma de Pagamento</label>
                <select value={form.formaPagamento} onChange={e => setForm({ ...form, formaPagamento: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none">
                  <option value="">Selecione...</option>
                  {modosPagamento.map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium transition cursor-pointer">
                Cancelar
              </button>
              <button onClick={save} disabled={!form.nome.trim()}
                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-300 text-white rounded-lg font-medium transition cursor-pointer">
                {editing ? 'Salvar' : 'Cadastrar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function EmpresaAutocomplete({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const [dropPos, setDropPos] = useState({ top: 0, left: 0, width: 0 });
  const wrapperRef = useRef(null);
  const dropRef = useRef(null);

  const suggestions = useMemo(() => {
    const q = (value || '').trim().toLowerCase();
    if (q.length < 2) return [];
    return mockEmpresas.filter(e => e.razaoSocial.toLowerCase().includes(q)).slice(0, 8);
  }, [value]);

  useEffect(() => {
    if (suggestions.length > 0 && wrapperRef.current) {
      const rect = wrapperRef.current.getBoundingClientRect();
      setDropPos({ top: rect.bottom + window.scrollY + 4, left: rect.left + window.scrollX, width: rect.width });
      setOpen(true);
    } else {
      setOpen(false);
    }
  }, [suggestions]);

  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target) &&
          dropRef.current && !dropRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  const select = (emp) => { onChange(emp); setOpen(false); };

  const handleKeyDown = (e) => {
    if (!open || !suggestions.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setHighlighted(h => Math.min(h + 1, suggestions.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setHighlighted(h => Math.max(h - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); select(suggestions[highlighted]); }
    else if (e.key === 'Escape') setOpen(false);
  };

  const highlight = (text) => {
    const q = (value || '').trim();
    if (!q) return text;
    const idx = text.toLowerCase().indexOf(q.toLowerCase());
    if (idx === -1) return text;
    return (<>{text.slice(0, idx)}<span className="bg-teal-100 text-teal-800 font-semibold">{text.slice(idx, idx + q.length)}</span>{text.slice(idx + q.length)}</>);
  };

  return (
    <div ref={wrapperRef}>
      <input
        value={value || ''}
        onChange={e => { onChange({ razaoSocial: e.target.value }); setHighlighted(0); }}
        onKeyDown={handleKeyDown}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder="Digite o nome da empresa..."
        autoComplete="off"
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none text-sm"
      />
      {open && suggestions.length > 0 && createPortal(
        <ul ref={dropRef}
          style={{ position: 'absolute', top: dropPos.top, left: dropPos.left, width: dropPos.width, zIndex: 9999 }}
          className="bg-white border border-gray-200 rounded-lg shadow-xl max-h-56 overflow-y-auto">
          {suggestions.map((emp, i) => (
            <li key={emp.razaoSocial} onMouseDown={() => select(emp)} onMouseEnter={() => setHighlighted(i)}
              className={`px-3 py-2 text-sm cursor-pointer ${i === highlighted ? 'bg-teal-50 text-teal-900' : 'text-gray-700 hover:bg-gray-50'}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="truncate font-medium">{highlight(emp.razaoSocial)}</span>
                {emp.cnpj && <span className="text-xs text-gray-400 flex-shrink-0">{emp.cnpj}</span>}
              </div>
              {emp.endereco && <div className="text-xs text-gray-400 mt-0.5 truncate">{emp.endereco}</div>}
            </li>
          ))}
        </ul>,
        document.body
      )}
    </div>
  );
}
