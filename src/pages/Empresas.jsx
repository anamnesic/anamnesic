import { useState } from 'react';
import mockEmpresas from '../utils/mockEmpresas.json';
import { Search, Plus, Edit2, Trash2, X, Building2, Users, ChevronRight } from 'lucide-react';
import Funcionarios from './Funcionarios';

const emptyEmpresa = {
  razaoSocial: '',
  cnpj: '',
  email: '',
  telefone: '',
  contato: '',
  formaPagamento: 'Fatura Mensal',
  observacoes: '',
};

// Carrega empresas mock com IDs estáveis
const initialEmpresas = mockEmpresas.map((e, i) => ({
  ...emptyEmpresa,
  ...e,
  id: `mock-${i + 1}`,
}));

export default function Empresas() {
  const [empresas, setEmpresas] = useState(initialEmpresas);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyEmpresa);
  const [selectedEmpresa, setSelectedEmpresa] = useState(null);

  const filtered = empresas.filter(e => {
    const q = search.toLowerCase();
    return (
      (e.razaoSocial || '').toLowerCase().includes(q) ||
      (e.cnpj || '').includes(q)
    );
  });

  const openNew = () => {
    setEditing(null);
    setForm(emptyEmpresa);
    setShowModal(true);
  };

  const openEdit = (empresa, e) => {
    e.stopPropagation();
    setEditing(empresa);
    setForm({ ...emptyEmpresa, ...empresa });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditing(null);
    setForm(emptyEmpresa);
  };

  const save = () => {
    if (!form.razaoSocial.trim()) return;
    if (editing) {
      setEmpresas(prev => prev.map(e => e.id === editing.id ? { ...e, ...form } : e));
    } else {
      setEmpresas(prev => [...prev, { ...form, id: `new-${Date.now()}` }]);
    }
    closeModal();
  };

  const handleDelete = (empresa, e) => {
    e.stopPropagation();
    if (window.confirm(`Excluir "${empresa.razaoSocial}"?`)) {
      setEmpresas(prev => prev.filter(item => item.id !== empresa.id));
    }
  };

  const set = (field) => (val) => setForm(f => ({ ...f, [field]: val }));

  // Se uma empresa está selecionada, mostra a tela de funcionários no contexto dela.
  if (selectedEmpresa) {
    return (
      <Funcionarios
        empresa={selectedEmpresa}
        onBack={() => setSelectedEmpresa(null)}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Empresas</h1>
          <p className="text-gray-500 mt-1">{empresas.length} empresas cadastradas · clique para ver os funcionários</p>
        </div>
        <button
          onClick={openNew}
          className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-medium transition cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Nova Empresa
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nome ou CNPJ..."
          className="w-full pl-11 pr-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
        />
      </div>

      {/* Table */}
      <div className="bg-[#f9feff] rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm whitespace-nowrap">
            <thead>
              <tr className="bg-[#c9efe9] border-b border-gray-200">
                <th className="text-left px-3 py-3 text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#296d5e' }}>Nome</th>
                <th className="text-left px-3 py-3 text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#296d5e' }}>CNPJ</th>
                <th className="text-left px-3 py-3 text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#296d5e' }}>Email</th>
                <th className="text-left px-3 py-3 text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#296d5e' }}>Telefone</th>
                <th className="text-right px-3 py-3 text-[11px] font-semibold uppercase tracking-wider" style={{ color: '#296d5e' }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-16 text-center">
                    <Building2 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 font-medium">
                      {search ? 'Nenhuma empresa encontrada' : 'Nenhuma empresa cadastrada'}
                    </p>
                  </td>
                </tr>
              ) : (
                filtered.map((empresa, index) => (
                  <tr
                    key={empresa.id}
                    onClick={() => setSelectedEmpresa(empresa)}
                    className={`${index % 2 === 0 ? 'bg-white' : 'bg-teal-50/40'} hover:bg-teal-50 transition border-b border-gray-100 cursor-pointer`}
                    title="Ver funcionários"
                  >
                    <td className="px-3 py-2.5 font-medium text-gray-900 max-w-[220px] truncate">{empresa.razaoSocial}</td>
                    <td className="px-3 py-2.5 text-gray-600">{empresa.cnpj || '—'}</td>
                    <td className="px-3 py-2.5 text-gray-600">{empresa.email || '—'}</td>
                    <td className="px-3 py-2.5 text-gray-600">{empresa.telefone || '—'}</td>
                    <td className="px-3 py-2.5 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={(e) => { e.stopPropagation(); setSelectedEmpresa(empresa); }}
                          className="p-1.5 hover:bg-teal-100 rounded-lg transition cursor-pointer"
                          title="Ver funcionários"
                        >
                          <Users className="w-4 h-4 text-teal-600" />
                        </button>
                        <button
                          onClick={(e) => openEdit(empresa, e)}
                          className="p-1.5 hover:bg-gray-100 rounded-lg transition cursor-pointer"
                          title="Editar"
                        >
                          <Edit2 className="w-4 h-4 text-teal-600" />
                        </button>
                        <button
                          onClick={(e) => handleDelete(empresa, e)}
                          className="p-1.5 hover:bg-red-50 rounded-lg transition cursor-pointer"
                          title="Excluir"
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </button>
                        <ChevronRight className="w-4 h-4 text-gray-300" />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-[#f9feff] rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">
                {editing ? 'Editar Empresa' : 'Nova Empresa'}
              </h2>
              <button onClick={closeModal} className="p-2 hover:bg-gray-100 rounded-lg cursor-pointer" aria-label="Fechar">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <Field label="Nome *" value={form.razaoSocial} onChange={set('razaoSocial')} />
              <Field label="CNPJ" value={form.cnpj} onChange={set('cnpj')} placeholder="00.000.000/0001-00" />
              <div className="grid grid-cols-2 gap-4">
                <Field label="Email" value={form.email} onChange={set('email')} type="email" />
                <Field label="Telefone" value={form.telefone} onChange={set('telefone')} placeholder="(00) 0000-0000" />
              </div>
              <Field label="Contato (Responsável)" value={form.contato} onChange={set('contato')} />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Forma de Pagamento</label>
                <select
                  value={form.formaPagamento}
                  onChange={(e) => set('formaPagamento')(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none bg-white"
                >
                  <option value="Fatura Mensal">Fatura Mensal</option>
                  <option value="PIX Empresa">PIX Empresa</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Observações</label>
                <textarea
                  value={form.observacoes}
                  onChange={(e) => set('observacoes')(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none resize-none"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
              <button
                onClick={closeModal}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={save}
                disabled={!form.razaoSocial.trim()}
                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 disabled:bg-gray-300 text-white rounded-lg font-medium transition cursor-pointer"
              >
                {editing ? 'Salvar' : 'Cadastrar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Field({ label, value, onChange, type = 'text', placeholder = '' }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
      />
    </div>
  );
}
