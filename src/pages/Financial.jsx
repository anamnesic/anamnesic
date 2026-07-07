import { useState } from 'react';
import { useCollection } from '../hooks/useCollection';
import { formatDate, formatCurrency, PAYMENT_METHODS, EXPENSE_CATEGORIES } from '../utils/helpers';
import { Plus, TrendingUp, TrendingDown, DollarSign, X, ArrowUpRight, ArrowDownRight, Filter, ListPlus } from 'lucide-react';
import DatePicker from '../components/DatePicker';

const MONTHS = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

export default function Financial() {
  const { data: records, add, update } = useCollection('financial');
  const { data: patients } = useCollection('patients');
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState('income');
  const [filter, setFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0]);
  const [dateRangeFilter, setDateRangeFilter] = useState('day'); // 'day', 'month', 'year'
  const [form, setForm] = useState({ description: '', amount: '', date: new Date().toISOString().split('T')[0], paymentMethod: '', category: '', status: 'paid', patientId: '' });

  const income = records.filter(r => r.type === 'income');
  const expenses = records.filter(r => r.type === 'expense');
  const totalIncome = income.filter(r => r.status === 'paid').reduce((s, r) => s + r.amount, 0);
  const totalExpenses = expenses.filter(r => r.status === 'paid').reduce((s, r) => s + r.amount, 0);
  const pendingIncome = income.filter(r => r.status === 'pending').reduce((s, r) => s + r.amount, 0);

  const filtered = filter === 'all' ? records : records.filter(r => r.type === filter);
  
  const getDateRangeStart = () => {
    const selectedDate = new Date(dateFilter);
    if (dateRangeFilter === 'day') {
      return dateFilter;
    } else if (dateRangeFilter === 'month') {
      return selectedDate.toISOString().split('T')[0].substring(0, 7); // YYYY-MM
    } else if (dateRangeFilter === 'year') {
      return selectedDate.toISOString().split('T')[0].substring(0, 4); // YYYY
    }
  };

  const dateFiltered = filtered.filter(r => {
    const rangeStart = getDateRangeStart();
    if (dateRangeFilter === 'day') {
      return r.date === rangeStart;
    } else if (dateRangeFilter === 'month') {
      return r.date.substring(0, 7) === rangeStart;
    } else if (dateRangeFilter === 'year') {
      return r.date.substring(0, 4) === rangeStart;
    }
    return true;
  });

  const sorted = [...dateFiltered].sort((a, b) => b.date.localeCompare(a.date));

  const openNew = (type) => {
    setModalType(type);
    setForm({ description: '', amount: '', date: new Date().toISOString().split('T')[0], paymentMethod: '', category: '', status: 'paid', patientId: '' });
    setShowModal(true);
  };

  const save = async () => {
    const record = {
      type: modalType,
      description: form.description,
      amount: parseFloat(form.amount),
      date: form.date,
      status: form.status,
      ...(modalType === 'income' ? { paymentMethod: form.paymentMethod, patientId: form.patientId } : { category: form.category }),
    };
    await add(record);
    setShowModal(false);
  };

  const toggleStatus = async (id) => {
    const record = records.find(r => r.id === id);
    await update(id, { status: record.status === 'paid' ? 'pending' : 'paid' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Faturamento</h1>
          <p className="text-gray-500 mt-1">Controle de receitas e despesas</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => openNew('income')} className="flex items-center gap-2 px-4 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition cursor-pointer">
            <ArrowUpRight className="w-4 h-4" /> Receita
          </button>
          <button onClick={() => openNew('expense')} className="flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition cursor-pointer">
            <ArrowDownRight className="w-4 h-4" /> Despesa
          </button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="group bg-white rounded-xl border border-gray-100 p-3 sm:p-5 shadow-sm hover:shadow-md hover:border-green-100 transition-all duration-200 ease-out">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-2 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-green-50 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform duration-200">
              <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
            </div>
            <div className="text-center sm:text-left min-w-0">
              <p className="text-[10px] sm:text-sm text-gray-500 font-medium leading-tight">Receitas</p>
              <p className="text-xs sm:text-xl font-bold text-green-600 leading-tight truncate group-hover:scale-105 transition-transform duration-200">{formatCurrency(totalIncome)}</p>
            </div>
          </div>
          {pendingIncome > 0 && (
            <div className="mt-1.5 sm:mt-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <p className="text-[9px] sm:text-xs text-yellow-600 bg-yellow-50 rounded px-1.5 py-0.5 truncate animate-pulse">
                {formatCurrency(pendingIncome)} pendentes
              </p>
            </div>
          )}
        </div>
        <div className="group bg-white rounded-xl border border-gray-100 p-3 sm:p-5 shadow-sm hover:shadow-md hover:border-red-100 transition-all duration-200 ease-out">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-2 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-red-50 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform duration-200">
              <TrendingDown className="w-4 h-4 sm:w-5 sm:h-5 text-red-600" />
            </div>
            <div className="text-center sm:text-left min-w-0">
              <p className="text-[10px] sm:text-sm text-gray-500 font-medium leading-tight">Despesas</p>
              <p className="text-xs sm:text-xl font-bold text-red-600 leading-tight truncate group-hover:scale-105 transition-transform duration-200">{formatCurrency(totalExpenses)}</p>
            </div>
          </div>
        </div>
        <div className="group bg-white rounded-xl border border-gray-100 p-3 sm:p-5 shadow-sm hover:shadow-md hover:border-teal-100 transition-all duration-200 ease-out">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-2 sm:gap-3">
            <div className="w-8 h-8 sm:w-10 sm:h-10 bg-teal-50 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform duration-200">
              <DollarSign className="w-4 h-4 sm:w-5 sm:h-5 text-teal-600" />
            </div>
            <div className="text-center sm:text-left min-w-0">
              <p className="text-[10px] sm:text-sm text-gray-500 font-medium leading-tight">Saldo</p>
              <p className={`text-xs sm:text-xl font-bold leading-tight truncate group-hover:scale-105 transition-transform duration-200 ${totalIncome - totalExpenses >= 0 ? 'text-teal-600' : 'text-red-600'}`}>
                {formatCurrency(totalIncome - totalExpenses)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4">
        {/* Botões de tipo */}
        <div className="flex gap-1 sm:gap-3">
          <button
            onClick={() => setFilter('all')}
            className={`flex items-center justify-center gap-1 sm:gap-2 flex-1 sm:flex-none px-2 sm:px-5 py-2 sm:py-3 rounded-lg text-[10px] sm:text-sm font-medium transition-all cursor-pointer border sm:border-2 ${
              filter === 'all'
                ? 'bg-teal-600 text-white border-teal-700'
                : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-teal-300 hover:bg-teal-50'
            }`}
          >
            <ListPlus className="w-3 h-3 sm:w-5 sm:h-5" />
            <span>Todos</span>
          </button>
          <button
            onClick={() => setFilter('income')}
            className={`flex items-center justify-center gap-1 sm:gap-2 flex-1 sm:flex-none px-2 sm:px-5 py-2 sm:py-3 rounded-lg text-[10px] sm:text-sm font-medium transition-all cursor-pointer border sm:border-2 ${
              filter === 'income'
                ? 'bg-green-600 text-white border-green-700'
                : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-green-300 hover:bg-green-50'
            }`}
          >
            <ArrowUpRight className="w-3 h-3 sm:w-5 sm:h-5" />
            <span>Receitas</span>
          </button>
          <button
            onClick={() => setFilter('expense')}
            className={`flex items-center justify-center gap-1 sm:gap-2 flex-1 sm:flex-none px-2 sm:px-5 py-2 sm:py-3 rounded-lg text-[10px] sm:text-sm font-medium transition-all cursor-pointer border sm:border-2 ${
              filter === 'expense'
                ? 'bg-red-600 text-white border-red-700'
                : 'bg-gray-50 text-gray-700 border-gray-200 hover:border-red-300 hover:bg-red-50'
            }`}
          >
            <ArrowDownRight className="w-3 h-3 sm:w-5 sm:h-5" />
            <span>Despesas</span>
          </button>
        </div>

        {/* Dia/Mês/Ano + input de data */}
        <div className="flex flex-col gap-1 sm:flex-row sm:gap-3 sm:items-center">
          <div className="flex gap-1 sm:gap-2">
            {['day', 'month', 'year'].map((range, i) => (
              <button
                key={range}
                onClick={() => setDateRangeFilter(range)}
                className={`flex-1 sm:flex-none px-2 sm:px-4 py-1.5 sm:py-2.5 rounded-lg text-[10px] sm:text-sm font-medium transition-all cursor-pointer border sm:border-2 ${
                  dateRangeFilter === range
                    ? 'bg-teal-600 text-white border-teal-700'
                    : 'bg-gray-50 text-gray-700 border-gray-300 hover:border-teal-300'
                }`}
              >
                {['Dia', 'Mês', 'Ano'][i]}
              </button>
            ))}
          </div>
          {dateRangeFilter === 'month' ? (
            <div className="flex gap-1 sm:gap-2">
              <select
                value={dateFilter.substring(5, 7)}
                onChange={e => setDateFilter(`${dateFilter.substring(0, 5)}${e.target.value}-01`)}
                className="flex-1 sm:flex-none px-2 sm:px-4 py-1.5 sm:py-2.5 border sm:border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none text-[10px] sm:text-sm font-medium text-gray-700 bg-white"
              >
                {MONTHS.map((month, i) => (
                  <option key={i} value={String(i + 1).padStart(2, '0')}>{month}</option>
                ))}
              </select>
              <input
                type="number"
                value={dateFilter.substring(0, 4)}
                onChange={e => setDateFilter(`${e.target.value}-${dateFilter.substring(5, 7)}-01`)}
                min="2000"
                max="2100"
                className="w-16 sm:w-24 px-2 sm:px-3 py-1.5 sm:py-2.5 border sm:border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none text-[10px] sm:text-sm font-medium text-gray-700"
              />
            </div>
          ) : (
            <input
              type={dateRangeFilter === 'year' ? 'number' : 'date'}
              value={dateRangeFilter === 'year' ? dateFilter.substring(0, 4) : dateFilter}
              onChange={e => {
                if (dateRangeFilter === 'year') setDateFilter(`${e.target.value}-01-01`);
                else setDateFilter(e.target.value);
              }}
              min={dateRangeFilter === 'year' ? '2000' : undefined}
              max={dateRangeFilter === 'year' ? '2100' : undefined}
              className="w-full sm:w-auto px-2 sm:px-4 py-1.5 sm:py-2.5 border sm:border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none text-[10px] sm:text-sm font-medium text-gray-700"
            />
          )}
        </div>
      </div>

      {/* Records list */}
      <div className="bg-white rounded-xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-[#f2f6fc] border-b border-gray-200">
                <th className="text-left px-2 sm:px-4 py-2 sm:py-3 text-[10px] sm:text-xs font-semibold text-gray-500 uppercase">Tipo</th>
                <th className="text-left px-2 sm:px-4 py-2 sm:py-3 text-[10px] sm:text-xs font-semibold text-gray-500 uppercase">Descrição</th>
                <th className="text-left px-2 sm:px-4 py-2 sm:py-3 text-[10px] sm:text-xs font-semibold text-gray-500 uppercase hidden sm:table-cell">Data</th>
                <th className="text-right px-2 sm:px-4 py-2 sm:py-3 text-[10px] sm:text-xs font-semibold text-gray-500 uppercase">Valor</th>
                <th className="text-center px-2 sm:px-4 py-2 sm:py-3 text-[10px] sm:text-xs font-semibold text-gray-500 uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {sorted.length === 0 ? (
                <tr><td colSpan={5} className="text-center py-12 text-gray-500">Nenhum registro encontrado</td></tr>
              ) : sorted.map(record => (
                <tr key={record.id} className="hover:bg-gray-50 transition">
                  <td className="px-2 sm:px-4 py-2 sm:py-3">
                    <span className={`inline-flex items-center justify-center gap-0 sm:gap-1 w-6 h-6 sm:w-auto sm:h-auto sm:px-2 sm:py-1 rounded-full text-xs font-medium ${record.type === 'income' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                      {record.type === 'income' ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                      <span className="hidden sm:inline">{record.type === 'income' ? 'Receita' : 'Despesa'}</span>
                    </span>
                  </td>
                  <td className="px-2 sm:px-4 py-2 sm:py-3 max-w-[120px] sm:max-w-none">
                    <p className="font-medium text-gray-900 text-xs sm:text-sm truncate">{record.description}</p>
                    <p className="text-[10px] sm:text-xs text-gray-500 truncate">{record.paymentMethod || record.category}</p>
                  </td>
                  <td className="px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm text-gray-600 hidden sm:table-cell">{formatDate(record.date)}</td>
                  <td className={`px-2 sm:px-4 py-2 sm:py-3 text-right font-semibold text-xs sm:text-sm ${record.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                    {record.type === 'income' ? '+' : '-'}{formatCurrency(record.amount)}
                  </td>
                  <td className="px-2 sm:px-4 py-2 sm:py-3 text-center">
                    <button onClick={() => toggleStatus(record.id)}
                      className={`w-[56px] sm:w-[72px] h-7 sm:h-[32px] rounded-lg text-[10px] sm:text-xs font-bold tracking-wide transition-all cursor-pointer border-2 shadow-sm active:scale-95 ${record.status === 'paid' ? 'bg-green-500 text-white border-green-600 hover:bg-green-600 hover:shadow-md' : 'bg-yellow-400 text-white border-yellow-500 hover:bg-yellow-500 hover:shadow-md'}`}>
                      {record.status === 'paid' ? 'PAGO' : 'PENDENTE'}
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Overlay com animação */}
          <div 
            className="fixed inset-0 bg-black/50 transition-opacity duration-200 ease-out mobile-overlay"
            onClick={() => setShowModal(false)}
            style={{ animation: 'fadeIn 150ms ease-out' }}
          />
          
          {/* Modal com animação de escala */}
          <div 
            className="relative bg-white rounded-xl w-full max-w-md shadow-xl transform transition-all duration-200 ease-out modal-animate"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">{modalType === 'income' ? 'Nova Receita' : 'Nova Despesa'}</h2>
              <button onClick={() => setShowModal(false)} className="p-2 hover:bg-gray-100 rounded-lg cursor-pointer" aria-label="Fechar"><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Descrição *</label>
                <input value={form.description} onChange={e => setForm({...form, description: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none" placeholder="Ex: Limpeza - João da Silva" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Valor (R$) *</label>
                  <input type="number" step="0.01" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Data *</label>
                  <DatePicker value={form.date} onChange={v => setForm({...form, date: v})} />
                </div>
              </div>
              {modalType === 'income' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Forma de Pagamento</label>
                  <select value={form.paymentMethod} onChange={e => setForm({...form, paymentMethod: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none">
                    <option value="">Selecione</option>
                    {PAYMENT_METHODS.map(m => <option key={m}>{m}</option>)}
                  </select>
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
                  <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none">
                    <option value="">Selecione</option>
                    {EXPENSE_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select value={form.status} onChange={e => setForm({...form, status: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none">
                  <option value="paid">Pago</option>
                  <option value="pending">Pendente</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium transition cursor-pointer">Cancelar</button>
              <button onClick={save} disabled={!form.description || !form.amount || !form.date}
                className={`px-4 py-2 text-white rounded-lg font-medium transition cursor-pointer ${modalType === 'income' ? 'bg-green-600 hover:bg-green-700 disabled:bg-gray-300' : 'bg-red-600 hover:bg-red-700 disabled:bg-gray-300'}`}>
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
