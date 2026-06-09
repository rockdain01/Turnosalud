import { useState } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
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

function UsuariosGuard() {
  const [authed, setAuthed] = useState(authStore.isAuthenticated());

  if (!authed) {
    return <Login onLogin={() => setAuthed(true)} />;
  }

  return <Usuarios />;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route element={<AppLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="urgencias" element={<Urgencias />} />
            <Route path="urgencias/:id/panel" element={<PanelUrgencia />} />
            <Route path="cola" element={<Cola />} />
            <Route path="personal" element={<Personal />} />
            <Route path="sala-espera" element={<SalaEspera />} />
            <Route path="reportes" element={<Reportes />} />
            <Route path="usuarios" element={<UsuariosGuard />} />
            <Route path="demo" element={<Demo />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
