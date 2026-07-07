import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Layout from './components/Layout';
import ErrorBoundary from './components/ErrorBoundary';
import Login from './pages/Login';
import Exams from './pages/Exams';
import Patients from './pages/Patients';
import Appointments from './pages/Appointments';
import Financial from './pages/Financial';
import Settings from './pages/Settings';
import DocumentScan from './pages/DocumentScan';
import Empresas from './pages/Empresas';


function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" />;
}

// Envolve cada página em um ErrorBoundary isolado
function Page({ children }) {
  return <ErrorBoundary>{children}</ErrorBoundary>;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
            <Route index element={<Page><DocumentScan /></Page>} />
            <Route path="scan" element={<Page><DocumentScan /></Page>} />
            <Route path="exams" element={<Page><Exams /></Page>} />
            <Route path="patients" element={<Page><Patients /></Page>} />
            <Route path="appointments" element={<Page><Appointments /></Page>} />
            <Route path="financial" element={<Page><Financial /></Page>} />
            <Route path="settings" element={<Page><Settings /></Page>} />
            <Route path="empresas" element={<Page><Empresas /></Page>} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
