import { createContext, useContext, useState, useEffect } from 'react';
import { loginWithEmail, registerWithEmail, logout as firebaseLogout, onAuthChange, ensureUserProfile } from '../services/auth';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthChange(async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        try {
          const userProfile = await ensureUserProfile(firebaseUser);
          setProfile(userProfile);
        } catch (err) {
          console.error('Error loading user profile:', err);
          setProfile({
            id: firebaseUser.uid,
            name: firebaseUser.displayName || firebaseUser.email,
            email: firebaseUser.email,
            role: 'doctor',
            specialty: '',
          });
        }
      } else {
        setUser(null);
        setProfile(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const login = async (email, password) => {
    await loginWithEmail(email, password);
  };

  const loginDemo = () => {
    const demoProfile = {
      id: 'demo-user',
      name: 'Demonstração',
      email: 'demo@audiomed.com',
      role: 'admin',
      specialty: 'Medicina Ocupacional',
    };
    setUser({ uid: 'demo-user', email: demoProfile.email, displayName: demoProfile.name });
    setProfile(demoProfile);
    setLoading(false);
  };

  const register = async (email, password, name, role, specialty) => {
    await registerWithEmail(email, password, name, role, specialty);
  };

  const logout = async () => {
    await firebaseLogout();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-teal-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{
      user: profile,
      firebaseUser: user,
      login,
      loginDemo,
      register,
      logout,
      isAuthenticated: !!user,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
