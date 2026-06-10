import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppLayout } from '@/components/layout/AppLayout';
import { Dashboard } from '@/pages/Dashboard';
import { Urgencias } from '@/pages/Urgencias';
import { Cola } from '@/pages/Cola';
import { Demo } from '@/pages/Demo';
import { Usuarios } from '@/pages/Usuarios';
import { Reportes } from '@/pages/Reportes';
import { Personal } from '@/pages/Personal';
import { SalaEspera } from '@/pages/SalaEspera';
import { PanelUrgencia } from '@/pages/PanelUrgencia';
import { Login } from '@/pages/Login';
import { authStore } from '@/store/auth';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 2, retryDelay: 1000 } },
});

function ProtectedRoute({ roles }: { roles?: string[] }) {
  const user = authStore.getUser();
  if (!authStore.isAuthenticated() || !user) {
    return <Navigate to="/login" replace />;
  }
  if (roles && !roles.includes(user.rol)) {
    const landing = user.rol === 'personal_medico' ? '/cola' : '/';
    return <Navigate to={landing} replace />;
  }
  return <Outlet />;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>

              <Route element={<ProtectedRoute roles={['jefe_turno', 'admin_hospital', 'admin_sistema']} />}>
                <Route index element={<Dashboard />} />
              </Route>

              <Route element={<ProtectedRoute roles={['admin_hospital', 'admin_sistema']} />}>
                <Route path="urgencias" element={<Urgencias />} />
                <Route path="urgencias/:id/panel" element={<PanelUrgencia />} />
              </Route>

              <Route element={<ProtectedRoute roles={['personal_medico', 'jefe_turno', 'admin_hospital', 'admin_sistema']} />}>
                <Route path="cola" element={<Cola />} />
                <Route path="sala-espera" element={<SalaEspera />} />
              </Route>

              <Route element={<ProtectedRoute roles={['jefe_turno', 'admin_hospital', 'admin_sistema']} />}>
                <Route path="personal" element={<Personal />} />
              </Route>

              <Route element={<ProtectedRoute roles={['admin_sistema']} />}>
                <Route path="reportes" element={<Reportes />} />
                <Route path="usuarios" element={<Usuarios />} />
                <Route path="demo" element={<Demo />} />
              </Route>

            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
