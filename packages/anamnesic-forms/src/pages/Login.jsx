import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Lock, Mail, AlertCircle, User, Stethoscope } from 'lucide-react';

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('doctor');
  const [specialty, setSpecialty] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register, loginDemo } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isRegister) {
        await register(email, password, name, role, specialty);
      } else {
        await login(email, password);
      }
      navigate('/');
    } catch (err) {
      const msg = err.code === 'auth/invalid-credential' ? 'Email ou senha inválidos'
        : err.code === 'auth/email-already-in-use' ? 'Este email já está cadastrado'
        : err.code === 'auth/weak-password' ? 'A senha deve ter pelo menos 6 caracteres'
        : err.code === 'auth/invalid-email' ? 'Email inválido'
        : err.message || 'Erro ao autenticar';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleBypass = async () => {
    setError('');
    setLoading(true);
    try {
      loginDemo();
      navigate('/');
    } catch (err) {
      setError(err.message || 'Erro ao entrar no modo demonstração');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-gray-50 to-gray-200">
      <div className="w-full max-w-md">
        <div className="bg-[#f9fdfe] backdrop-blur-sm border border-gray-200/50 shadow-xl rounded-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-teal-600 to-teal-700 px-8 py-10 text-center">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-3xl">🦷</span>
            </div>
            <h1 className="text-2xl font-bold text-white">AUDIO<span style={{color: '#299675'}}>MED</span></h1>
            <p className="text-teal-100 mt-1 text-sm">ERP Odontológico</p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 flex flex-col gap-4">
            {error && (
              <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                {error}
              </div>
            )}

            {isRegister && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Nome</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)}
                      placeholder="Seu nome completo"
                      className="w-full pl-11 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition" required />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Perfil</label>
                    <select value={role} onChange={(e) => setRole(e.target.value)}
                      className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none">
                      <option value="admin">Administrador</option>
                      <option value="doctor">Dentista</option>
                      <option value="receptionist">Recepcionista</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Especialidade</label>
                    <div className="relative">
                      <Stethoscope className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input type="text" value={specialty} onChange={(e) => setSpecialty(e.target.value)}
                        placeholder="Ortodontia..."
                        className="w-full pl-11 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 outline-none" />
                    </div>
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                  placeholder="seu@email.com"
                  className="w-full pl-11 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition" required />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Senha</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500 outline-none transition"
                  required minLength={6} />
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-2.5 bg-teal-600 hover:bg-teal-700 disabled:bg-teal-400 text-white font-medium rounded-lg transition duration-200 cursor-pointer">
              {loading ? 'Aguarde...' : isRegister ? 'Criar Conta' : 'Entrar'}
            </button>

            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-xs text-gray-400">ou</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>

            <button type="button" onClick={handleBypass} disabled={loading}
              className="w-full py-2.5 border border-teal-600 text-teal-700 hover:bg-teal-50 disabled:opacity-50 font-medium rounded-lg transition duration-200 cursor-pointer">
              Entrar sem login (Demo)
            </button>

            <p className="text-center text-sm text-gray-500">
              {isRegister ? 'Já tem conta?' : 'Não tem conta?'}{' '}
              <button type="button" onClick={() => { setIsRegister(!isRegister); setError(''); }}
                className="text-teal-600 hover:text-teal-700 font-medium cursor-pointer">
                {isRegister ? 'Fazer login' : 'Criar conta'}
              </button>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
