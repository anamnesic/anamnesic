import { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import {
  Users, Calendar, DollarSign,
  Settings, LogOut, FileText, User, X,
  Building2
} from 'lucide-react';
import caduceuLogo from '../assets/ChatGPT Image 17 de jun. de 2026, 15_52_39.png';
import { useMobileInteraction } from '../hooks/useMobileInteraction';

const navItems = [
  { path: '/scan',         icon: FileText,      label: 'Atendimento' },
  { path: '/patients',     icon: Users,         label: 'Funcionários' },
  { path: '/empresas',     icon: Building2,     label: 'Empresas' },
  { path: '/appointments', icon: Calendar,      label: 'Pendências' },
  { path: '/financial',    icon: DollarSign,    label: 'Faturamento' },
  { path: '/settings',     icon: Settings,      label: 'Configurações' },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  useMobileInteraction(sidebarOpen, setSidebarOpen);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const roleLabels = { admin: 'Administrador', doctor: 'Dentista', receptionist: 'Recepcionista' };

  return (
    <div className="flex h-screen flex-col lg:flex-row">
      {/* Mobile top bar */}
      <header className="fixed top-0 left-0 right-0 z-50 lg:hidden bg-[#f9fdfe] border-b border-gray-200 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            className="p-2 hover:bg-gray-100 rounded-lg transition"
            onClick={() => setSidebarOpen(true)}
            aria-label="Abrir menu"
          >
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>

          <div className="flex items-center gap-2">
            <div className="w-8 h-8 flex-shrink-0">
              <img src={caduceuLogo} alt="AUDIOMED" className="w-full h-full object-contain" />
            </div>
            <span className="font-bold text-gray-900 text-sm">AUDIO<span style={{color: '#299675'}}>MED</span></span>
          </div>
        </div>

        {/* Perfil do usuário na barra mobile */}
        <button
          className="p-1 hover:bg-gray-100 rounded-full transition cursor-pointer"
          onClick={() => setSidebarOpen(true)}
          aria-label="Abrir menu de perfil"
        >
          <div className="w-9 h-9 bg-teal-100 rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-semibold text-teal-700">
              {user?.name?.charAt(0)?.toUpperCase() || <User className="w-4 h-4" />}
            </span>
          </div>
        </button>
      </header>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`fixed lg:static top-0 left-0 bottom-0 z-50 w-64 bg-[#f9fdfe] border-r border-gray-200 flex flex-col transform transition-transform duration-200 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        {/* Logo header */}
        <div className="flex items-center gap-4 px-6 h-16 border-b border-gray-200 flex-shrink-0">
          <div className="w-10 h-10 flex-shrink-0">
            <img src={caduceuLogo} alt="AUDIOMED" className="w-full h-full object-contain" />
          </div>
          <h1 className="font-bold text-gray-900 text-lg leading-tight">AUDIO<span style={{color: '#299675'}}>MED</span></h1>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {navItems.map(({ path, icon: Icon, label }) => (
            <NavLink
              key={path}
              to={path}
              end={path === '/'}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ease-out ${
                  isActive
                    ? 'bg-teal-100 text-teal-800 scale-105 shadow-sm shadow-teal-200/50 font-semibold'
                    : 'text-gray-600 scale-100 hover:scale-105 hover:bg-gray-100 hover:text-gray-900 hover:shadow-sm hover:shadow-gray-200/50'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* User info at bottom - hidden on mobile */}
        <div className="hidden lg:block border-t border-gray-200 p-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center flex-shrink-0">
              <span className="text-base font-semibold text-teal-700">{user?.name?.charAt(0)?.toUpperCase() || <User className="w-4 h-4" />}</span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-gray-900 truncate">{user?.name || 'Usuário'}</p>
              <p className="text-xs text-gray-500 truncate">{roleLabels[user?.role] || user?.role || ''}</p>
            </div>
            <button
              onClick={() => setShowLogoutConfirm(true)}
              className="p-2 hover:bg-red-50 rounded-lg transition cursor-pointer"
              title="Sair"
            >
              <LogOut className="w-4 h-4 text-gray-400 hover:text-red-500" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 mt-14 lg:mt-0">
        <main className="flex-1 overflow-auto p-4 lg:p-6">
          <Outlet />
        </main>
      </div>

      {/* Logout confirmation modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Overlay com animação */}
          <div 
            className="fixed inset-0 bg-black/50 transition-opacity duration-200 ease-out"
            onClick={() => setShowLogoutConfirm(false)}
            style={{ animation: 'fadeIn 150ms ease-out' }}
          />
          
          {/* Modal com animação de escala */}
          <div 
            className="relative bg-white rounded-xl w-full max-w-sm p-6 shadow-xl transform transition-all duration-200 ease-out scale-95 opacity-0"
            style={{ animation: 'modalSlideIn 200ms ease-out forwards' }}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-red-50 rounded-full flex items-center justify-center">
                <LogOut className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-gray-900">Sair da conta</h3>
                <p className="text-sm text-gray-500">Deseja sair desta conta?</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition cursor-pointer"
              >
                Não
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 px-4 py-2.5 bg-red-600 rounded-lg text-sm font-medium text-white hover:bg-red-700 transition cursor-pointer"
              >
                Sim
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
