import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { colors } from '@/constants/theme';
import { api } from '@/services/api';
import { authStore } from '@/store/auth';

export function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (authStore.isAuthenticated()) {
    const user = authStore.getUser();
    const landing = user?.rol === 'personal_medico' ? '/cola' : '/';
    return <Navigate to={landing} replace />;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.usuarios.login(email, password);
      authStore.setSession(res.token, {
        id: res.usuario.id,
        nombre: res.usuario.nombre,
        email: res.usuario.email,
        rol: res.usuario.rol,
        urgenciaAsignada: res.usuario.urgenciaAsignada,
      });
      const landing = res.usuario.rol === 'personal_medico' ? '/cola' : '/';
      navigate(landing, { replace: true });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Credenciales inválidas');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: colors.background,
    }}>
      <div style={{
        background: colors.surface, borderRadius: 16, padding: 40, width: 380,
        border: `1px solid ${colors.border}`, boxShadow: '0 4px 24px rgba(0,0,0,0.07)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 14, background: colors.primary,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 12px',
          }}>
            <span style={{ color: 'white', fontSize: 22, fontWeight: 700 }}>T</span>
          </div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: colors.textPrimary, margin: 0 }}>TurnoSalud</h1>
          <p style={{ fontSize: 13, color: colors.textSecondary, marginTop: 4 }}>Panel de gestión</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, display: 'block', marginBottom: 6 }}>
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="usuario@hospital.cl"
              required
              style={{
                width: '100%', padding: '10px 12px', borderRadius: 8, fontSize: 14,
                border: `1px solid ${colors.border}`, background: colors.background,
                color: colors.textPrimary, boxSizing: 'border-box',
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, display: 'block', marginBottom: 6 }}>
              Contraseña
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              style={{
                width: '100%', padding: '10px 12px', borderRadius: 8, fontSize: 14,
                border: `1px solid ${colors.border}`, background: colors.background,
                color: colors.textPrimary, boxSizing: 'border-box',
              }}
            />
          </div>

          {error && (
            <p style={{ fontSize: 13, color: colors.saturation.colapsada, margin: 0 }}>{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              padding: '12px', background: colors.primary, color: colors.white,
              border: 'none', borderRadius: 10, cursor: loading ? 'not-allowed' : 'pointer',
              fontSize: 14, fontWeight: 600, opacity: loading ? 0.7 : 1, marginTop: 4,
            }}
          >
            {loading ? 'Iniciando sesión...' : 'Iniciar sesión'}
          </button>
        </form>

        <div style={{ marginTop: 16, paddingTop: 16, borderTop: `1px solid ${colors.border}` }}>
          <Link
            to="/sala-publica"
            style={{
              display: 'block', width: '100%', padding: '11px', textAlign: 'center',
              background: 'transparent', border: `1px solid ${colors.border}`,
              borderRadius: 10, fontSize: 14, fontWeight: 600,
              color: colors.textSecondary, textDecoration: 'none', boxSizing: 'border-box',
            }}
          >
            Modo sala de espera
          </Link>
        </div>
      </div>
    </div>
  );
}
