import { useState } from 'react';
import { useCollection } from '../hooks/useCollection';
import { Plus, AlertTriangle, Package, Edit2, X, ArrowUp, ArrowDown } from 'lucide-react';

export default function Inventory() {
  const { data: items, add, update } = useCollection('inventory');
  const [showModal, setShowModal] = useState(false);
  const [showMovement, setShowMovement] = useState(null);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', quantity: '', minStock: '', unit: 'un', category: '' });
  const [movementQty, setMovementQty] = useState('');

  const save = async () => {
    const item = {
      ...form,
      quantity: parseInt(form.quantity),
      minStock: parseInt(form.minStock),
      lastEntry: new Date().toISOString().split('T')[0],
    };
    if (editing) {
      await update(editing.id, item);
    } else {
      await add(item);
    }
    closeModal();
  };

  const closeModal = () => { setShowModal(false); setEditing(null); setForm({ name: '', quantity: '', minStock: '', unit: 'un', category: '' }); };

  const openEdit = (item) => {
    setEditing(item);
    setForm({ name: item.name, quantity: item.quantity.toString(), minStock: item.minStock.toString(), unit: item.unit, category: item.category });
    setShowModal(true);
  };

  const addMovement = async (item, type) => {
    const qty = parseInt(movementQty);
    if (!qty || qty <= 0) return;
    const newQty = type === 'in' ? item.quantity + qty : Math.max(0, item.quantity - qty);
    await update(item.id, {
      quantity: newQty,
      ...(type === 'in' ? { lastEntry: new Date().toISOString().split('T')[0] } : {}),
    });
    setShowMovement(null);
    setMovementQty('');
  };

  const lowStockItems = items.filter(i => i.quantity <= i.minStock);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Estoque</h1>
          <p className="text-gray-500 mt-1">{items.length} itens cadastrados</p>
        </div>
        <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-medium transition cursor-pointer">
          <Plus className="w-4 h-4" /> Novo Item
        </button>
      </div>

      {/* Low stock alert */}
      {lowStockItems.length > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <h3 className="font-semibold text-red-800">Alerta de Estoque Baixo</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {lowStockItems.map(item => (
              <span key={item.id} className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-medium">
                {item.name}: {item.quantity} {item.unit} (mín: {item.minStock})
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Items grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map(item => (
          <div key={item.id} className={`bg-[#f9feff] rounded-xl border p-5 ${item.quantity <= item.minStock ? 'border-red-300' : 'border-gray-200'}`}>
            <div className="flex items-start justify-between mb-3">
              <div>
                <h3 className="font-semibold text-gray-900">{item.name}</h3>
                <p className="text-sm text-gray-500">{item.category}</p>
              </div>
              <button onClick={() => openEdit(item)} className="p-1.5 hover:bg-gray-100 rounded-lg cursor-pointer" aria-label="Editar item">
                <Edit2 className="w-4 h-4 text-gray-400" />
              </button>
            </div>

            <div className="flex items-end justify-between mb-4">
              <div>
                <p className="text-3xl font-bold text-gray-900">{item.quantity}</p>
                <p className="text-sm text-gray-500">{item.unit} em estoque</p>
              </div>
              {item.quantity <= item.minStock && (
                <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> Baixo
                </span>
              )}
            </div>

            <div className="text-xs text-gray-500 mb-3">
              Estoque mín: {item.minStock} {item.unit} • Última entrada: {item.lastEntry}
            </div>

            {showMovement === item.id ? (
              <div className="flex gap-2 items-center">
                <input type="number" value={movementQty} onChange={e => setMovementQty(e.target.value)} min="1"
                  className="flex-1 px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-teal-500 outline-none" placeholder="Qtd" />
                <button onClick={() => addMovement(item, 'in')} className="p-1.5 bg-green-100 hover:bg-green-200 rounded-lg cursor-pointer" aria-label="Registrar entrada">
                  <ArrowUp className="w-4 h-4 text-green-700" />
                </button>
                <button onClick={() => addMovement(item, 'out')} className="p-1.5 bg-red-100 hover:bg-red-200 rounded-lg cursor-pointer" aria-label="Registrar saída">
                  <ArrowDown className="w-4 h-4 text-red-700" />
                </button>
                <button onClick={() => { setShowMovement(null); setMovementQty(''); }} className="p-1.5 hover:bg-gray-100 rounded-lg cursor-pointer" aria-label="Cancelar movimento">
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              </div>
            ) : (
              <button onClick={() => setShowMovement(item.id)} className="w-full py-2 text-sm font-medium text-teal-700 bg-teal-50 hover:bg-teal-100 rounded-lg transition cursor-pointer">
                Movimentar Estoque
              </button>
            )}
          </div>
        ))}
      </div>

      {items.length === 0 && (
        <div className="bg-[#f9feff] rounded-xl border border-gray-200 p-12 text-center text-gray-500">
          <Package className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p>Nenhum item cadastrado no estoque</p>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Overlay com animação */}
          <div 
            className="fixed inset-0 bg-black/50 transition-opacity duration-200 ease-out mobile-overlay"
            onClick={closeModal}
            style={{ animation: 'fadeIn 150ms ease-out' }}
          />
          
          {/* Modal com animação de escala */}
          <div 
            className="relative bg-[#f9feff] rounded-xl w-full max-w-md shadow-xl transform transition-all duration-200 ease-out modal-animate"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">{editing ? 'Editar Item' : 'Novo Item'}</h2>
              <button onClick={closeModal} className="p-2 hover:bg-gray-100 rounded-lg cursor-pointer" aria-label="Fechar"><X className="w-5 h-5 text-gray-400" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Produto *</label>
                <input value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none" />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Quantidade *</label>
                  <input type="number" value={form.quantity} onChange={e => setForm({...form, quantity: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Estoque Mín *</label>
                  <input type="number" value={form.minStock} onChange={e => setForm({...form, minStock: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Unidade</label>
                  <select value={form.unit} onChange={e => setForm({...form, unit: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none">
                    <option value="un">un</option>
                    <option value="cx">cx</option>
                    <option value="pct">pct</option>
                    <option value="ml">ml</option>
                    <option value="g">g</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
                <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none">
                  <option value="">Selecione</option>
                  <option>Materiais</option>
                  <option>Consumíveis</option>
                  <option>Medicamentos</option>
                  <option>Equipamentos</option>
                  <option>Outros</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 p-6 border-t border-gray-200">
              <button onClick={closeModal} className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg font-medium transition cursor-pointer">Cancelar</button>
              <button onClick={save} disabled={!form.name || !form.quantity || !form.minStock}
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
