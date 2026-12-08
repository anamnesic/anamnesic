import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User, Shield, Save, Check } from 'lucide-react';

export default function SettingsPage() {
  const { user } = useAuth();
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    clinicName: 'AUDIOMED',
    phone: '(11) 3456-7890',
    email: 'contato@ckclinic.com.br',
    address: 'Rua das Flores, 123 - Centro - São Paulo/SP',
  });

  const handleSave = () => {
    localStorage.setItem('ck_settings', JSON.stringify(form));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const roleLabels = { admin: 'Administrador', doctor: 'Dentista', receptionist: 'Recepcionista' };
  const rolePermissions = {
    admin: ['Acesso total ao sistema', 'Gerenciar usuários', 'Relatórios completos', 'Configurações do sistema'],
    doctor: ['Agenda própria', 'Prontuário dos pacientes', 'Prescrições', 'Visualização financeira parcial'],
    receptionist: ['Agenda de todos', 'Cadastro de pacientes', 'Financeiro básico', 'Sem acesso a prontuário clínico'],
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Configurações</h1>
        <p className="text-gray-500 mt-1">Perfil e configurações do sistema</p>
      </div>

      {/* User profile */}
      <div className="bg-[#f9feff] rounded-xl border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-6">
          <User className="w-5 h-5 text-teal-600" />
          <h2 className="text-lg font-semibold text-gray-900">Perfil do Usuário</h2>
        </div>
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 bg-teal-100 rounded-full flex items-center justify-center">
            <span className="text-2xl font-bold text-teal-700">{user?.name?.charAt(0)}</span>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{user?.name}</h3>
            <p className="text-gray-500">{user?.email}</p>
            <span className="inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 bg-teal-100 text-teal-800 rounded-full text-xs font-medium">
              <Shield className="w-3 h-3" /> {roleLabels[user?.role]}
            </span>
          </div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Permissões do perfil:</h4>
          <ul className="space-y-1">
            {(rolePermissions[user?.role] || []).map((perm, i) => (
              <li key={i} className="flex items-center gap-2 text-sm text-gray-600">
                <Check className="w-4 h-4 text-teal-600" /> {perm}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Clinic settings */}
      <div className="bg-[#f9feff] rounded-xl border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Dados da Clínica</h2>
        <div className="space-y-4 max-w-lg">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nome da Clínica</label>
            <input value={form.clinicName} onChange={e => setForm({...form, clinicName: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
            <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input value={form.email} onChange={e => setForm({...form, email: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Endereço</label>
            <input value={form.address} onChange={e => setForm({...form, address: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none" />
          </div>
          <button onClick={handleSave} className="flex items-center gap-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg font-medium transition cursor-pointer">
            {saved ? <><Check className="w-4 h-4" /> Salvo!</> : <><Save className="w-4 h-4" /> Salvar Configurações</>}
          </button>
        </div>
      </div>

      {/* Demo info */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
        <h3 className="font-medium text-amber-800 mb-2">ℹ️ Modo Demonstração</h3>
        <p className="text-sm text-amber-700">
          Este sistema está em modo de demonstração. Os dados são armazenados localmente no navegador (localStorage).
          Para uso em produção, conecte a um backend com banco de dados (Supabase recomendado).
        </p>
      </div>
    </div>
  );
}
