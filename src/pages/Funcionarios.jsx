import { useState } from 'react';
import { useCollection } from '../hooks/useCollection';
import { Search, Plus, Edit2, Trash2, X, Users, ArrowLeft, Building2 } from 'lucide-react';
import DatePicker from '../components/DatePicker';

const emptyFuncionario = {
  nome: '',
  cpf: '',
  rg: '',
  dtNascimento: '',
  funcao: '',
  setor: '',
  empresaId: '',
  matriculaESocial: '',
  dtAdmissao: '',
  telefone: '',
  email: '',
  observacoes: '',
};

/**
 * Tela de Funcionários contextualizada por empresa.
 * Recebe a `empresa` selecionada e mostra apenas os funcionários vinculados a ela.
 * `onBack` volta para a listagem de empresas.
 */
export default function Funcionarios({ empresa, onBack }) {
  const { data: funcionarios, add, update, remove } = useCollection('funcionarios');
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyFuncionario);

  const today = new Date().toISOString().split('T')[0];

  // Identificador da empresa usado no vínculo do funcionário (razão social).
  const empresaKey = empresa?.razaoSocial || '';

  // Apenas funcionários desta empresa.
  const daEmpresa = funcionarios.filter((f) => (f.empresaId || '') === empresaKey);

  const filtered = daEmpresa.filter((f) => {
    const q = search.toLowerCase();
    return (
      (f.nome || '').toLowerCase().includes(q) ||
      (f.cpf || '').includes(q) ||
      (f.funcao || '').toLowerCase().includes(q) ||
      (f.setor || '').toLowerCase().includes(q)
    );
  });

  const admittedToday = daEmpresa.filter((f) => f.dtAdmissao === today).length;

  const openNew = () => {
    setEditing(null);
    setForm({ ...emptyFuncionario, empresaId: empresaKey });
    setShowModal(true);
  };

  const openEdit = (funcionario, e) => {
    e.stopPropagation();
    setEditing(funcionario);
    setForm({
      nome: funcionario.nome || '',
      cpf: funcionario.cpf || '',
      rg: funcionario.rg || '',
      dtNascimento: funcionario.dtNascimento || '',
      funcao: funcionario.funcao || '',
      setor: funcionario.setor || '',
      empresaId: funcionario.empresaId || empresaKey,
      matriculaESocial: funcionario.matriculaESocial || '',
      dtAdmissao: funcionario.dtAdmissao || '',
      telefone: funcionario.telefone || '',
      email: funcionario.email || '',
      observacoes: funcionario.observacoes || '',
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditing(null);
    setForm(emptyFuncionario);
  };

  const save = async () => {
    if (!form.nome.trim()) return;
    // Garante o vínculo com a empresa em contexto.
    const payload = { ...form, empresaId: empresaKey };
    if (editing) {
      await update(editing.id, payload);
    } else {
      await add({ ...payload, createdAt: new Date().toISOString().split('T')[0] });
    }
    closeModal();
  };

  const handleDelete = async (funcionario, e) => {
    e.stopPropagation();
    if (window.confirm(`Deseja excluir o funcionário "${funcionario.nome}"?`)) {
      await remove(funcionario.id);
    }
  };

  const set = (field) => (val) => setForm((f) => ({ ...f, [field]: val }));

  const formatDateBR = (dateStr) => {
    if (!dateStr) return '—';
    const [y, m, d] = dateStr.split('-');
    return `${d}/${m}/${y}`;
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb / voltar */}
      {onBack && (
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-sm font-medium text-teal-700 hover:text-teal-800 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> Voltar para Empresas
        </button>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-teal-100 flex items-center justify-center flex-shrink-0">
            <Building2 className="w-6 h-6 text-teal-700" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{empresa?.razaoSocial || 'Funcionários'}</h1>
            <p className="text-gray-500 mt-1">
              {empresa?.cnpj ? `CNPJ ${empresa.cnpj} · ` : ''}
              Funcionários vinculados a esta empresa
            </p>
          </div>
        </div>
        <button
          onClick={openNew}
          className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-medium transition cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Novo Funcionário
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard label="Total de Funcionários" value={daEmpresa.length} color="teal" />
        <StatCard label="Admitidos Hoje" value={admittedToday} color="green" />
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nome, CPF, função ou setor..."
          className="w-full pl-11 pr-4 py-2.5 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none"
        />
      </div>

      {/* Table */}
      <div className="bg-[#f9feff] rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[#c9efe9] border-b border-gray-200">
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: '#296d5e' }}>Nome</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider hidden md:table-cell" style={{ color: '#296d5e' }}>CPF</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider hidden sm:table-cell" style={{ color: '#296d5e' }}>Função</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider hidden lg:table-cell" style={{ color: '#296d5e' }}>Setor</th>
                <th className="text-left px-4 py-3 text-xs font-semibold uppercase tracking-wider hidden lg:table-cell" style={{ color: '#296d5e' }}>Admissão</th>
                <th className="text-right px-4 py-3 text-xs font-semibold uppercase tracking-wider" style={{ color: '#296d5e' }}>Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center">
                    <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                    <p className="text-gray-500 font-medium">
                      {search ? 'Nenhum funcionário encontrado' : 'Nenhum funcionário cadastrado nesta empresa'}
                    </p>
                    {!search && (
                      <p className="text-gray-400 text-sm mt-1">Clique em "Novo Funcionário" para começar</p>
                    )}
                  </td>
                </tr>
              ) : (
                filtered.map((funcionario) => (
                  <tr key={funcionario.id} className="hover:bg-gray-50 transition">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900 text-sm">{funcionario.nome}</p>
                      {funcionario.email && (
                        <p className="text-xs text-gray-500 hidden sm:block">{funcionario.email}</p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-600 hidden md:table-cell">{funcionario.cpf || '—'}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 hidden sm:table-cell">{funcionario.funcao || '—'}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 hidden lg:table-cell">{funcionario.setor || '—'}</td>
                    <td className="px-4 py-3 text-sm text-gray-600 hidden lg:table-cell">{formatDateBR(funcionario.dtAdmissao)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={(e) => openEdit(funcionario, e)}
                          className="p-2 hover:bg-gray-100 rounded-lg transition cursor-pointer"
                          title="Editar"
                        >
                          <Edit2 className="w-4 h-4 text-teal-600" />
                        </button>
                        <button
                          onClick={(e) => handleDelete(funcionario, e)}
                          className="p-2 hover:bg-red-50 rounded-lg transition cursor-pointer"
                          title="Excluir"
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </button>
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
          <div className="bg-[#f9feff] rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">
                  {editing ? 'Editar Funcionário' : 'Novo Funcionário'}
                </h2>
                {empresa?.razaoSocial && (
                  <p className="text-sm text-gray-500 mt-0.5">{empresa.razaoSocial}</p>
                )}
              </div>
              <button onClick={closeModal} className="p-2 hover:bg-gray-100 rounded-lg cursor-pointer" aria-label="Fechar">
                <X className="w-5 h-5 text-gray-400" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <Field label="Nome Completo *" value={form.nome} onChange={(v) => set('nome')(v.toUpperCase())} placeholder="NOME COMPLETO" />
              <div className="grid grid-cols-2 gap-4">
                <Field label="CPF" value={form.cpf} onChange={set('cpf')} placeholder="000.000.000-00" />
                <Field label="RG" value={form.rg} onChange={set('rg')} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Data de Nascimento</label>
                  <DatePicker value={form.dtNascimento} onChange={set('dtNascimento')} />
                </div>
                <Field label="Telefone" value={form.telefone} onChange={set('telefone')} placeholder="(00) 00000-0000" />
              </div>
              <Field label="Email" value={form.email} onChange={set('email')} type="email" />
              <div className="grid grid-cols-2 gap-4">
                <Field label="Função" value={form.funcao} onChange={set('funcao')} />
                <Field label="Setor" value={form.setor} onChange={set('setor')} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Empresa</label>
                  <input
                    value={empresa?.razaoSocial || ''}
                    readOnly
                    className="w-full px-3 py-2 border border-gray-200 bg-gray-50 text-gray-500 rounded-lg outline-none cursor-not-allowed"
                  />
                </div>
                <Field label="Matrícula eSocial" value={form.matriculaESocial} onChange={set('matriculaESocial')} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Data de Admissão</label>
                <DatePicker value={form.dtAdmissao} onChange={set('dtAdmissao')} />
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
                disabled={!form.nome.trim()}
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

function StatCard({ label, value, color }) {
  const colors = {
    teal:  'bg-teal-50 text-teal-700 border-teal-100',
    green: 'bg-green-50 text-green-700 border-green-100',
  };
  return (
    <div className={`rounded-xl border p-4 shadow-sm ${colors[color]}`}>
      <p className="text-sm font-medium opacity-80">{label}</p>
      <p className="text-3xl font-bold mt-1">{value}</p>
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
