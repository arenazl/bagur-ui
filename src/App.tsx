import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'sonner';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import Contactos from './pages/Contactos';
import Clients from './pages/Clients';
import Contracts from './pages/Contracts';
import Payments from './pages/Payments';
import Construction from './pages/Construction';
import Zonificacion from './pages/Zonificacion';
import Proveedores from './pages/Proveedores';
import CACIndices from './pages/CACIndices';
import Finanzas from './pages/Finanzas';
import Entregas from './pages/Entregas';
import Postventa from './pages/Postventa';
import Acopios from './pages/Acopios';
import Cobranzas from './pages/Cobranzas';
import SaludFinanciera from './pages/SaludFinanciera';
import Settings from './pages/Settings';

function App() {
  return (
    <>
      <Toaster position="top-right" richColors />
      <Routes>
        <Route path="/login" element={<Login />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Layout>
                <Dashboard />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/projects"
          element={
            <ProtectedRoute>
              <Layout>
                <Projects />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/projects/:id"
          element={
            <ProtectedRoute>
              <Layout>
                <ProjectDetail />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/contactos"
          element={
            <ProtectedRoute roles={['admin', 'comercial']}>
              <Layout>
                <Contactos />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/clients"
          element={
            <ProtectedRoute roles={['admin', 'comercial']}>
              <Layout>
                <Clients />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/contracts"
          element={
            <ProtectedRoute roles={['admin', 'comercial']}>
              <Layout>
                <Contracts />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/payments"
          element={
            <ProtectedRoute roles={['admin', 'comercial']}>
              <Layout>
                <Payments />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/construction"
          element={
            <ProtectedRoute roles={['admin', 'obra']}>
              <Layout>
                <Construction />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/zonificacion"
          element={
            <ProtectedRoute roles={['admin']}>
              <Layout>
                <Zonificacion />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/cac-indices"
          element={
            <ProtectedRoute roles={['admin']}>
              <Layout>
                <CACIndices />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/proveedores"
          element={
            <ProtectedRoute roles={['admin']}>
              <Layout>
                <Proveedores />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/finanzas"
          element={
            <ProtectedRoute roles={['admin']}>
              <Layout>
                <Finanzas />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/entregas"
          element={
            <ProtectedRoute roles={['admin', 'obra']}>
              <Layout>
                <Entregas />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/postventa"
          element={
            <ProtectedRoute roles={['admin']}>
              <Layout>
                <Postventa />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/acopios"
          element={
            <ProtectedRoute roles={['admin', 'obra']}>
              <Layout>
                <Acopios />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/cobranzas"
          element={
            <ProtectedRoute roles={['admin', 'comercial']}>
              <Layout>
                <Cobranzas />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/salud-financiera"
          element={
            <ProtectedRoute roles={['admin']}>
              <Layout>
                <SaludFinanciera />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <Layout>
                <Settings />
              </Layout>
            </ProtectedRoute>
          }
        />

        <Route path="/" element={<Navigate to="/projects" replace />} />
        <Route path="*" element={<Navigate to="/projects" replace />} />
      </Routes>
    </>
  );
}

export default App;
