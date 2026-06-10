import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { colors } from '@/constants/theme';
import { authStore } from '@/store/auth';

const ROL_LABEL: Record<string, string> = {
  personal_medico: 'Personal médico',
  jefe_turno: 'Jefe de turno',
  admin_hospital: 'Admin hospital',
  admin_sistema: 'Admin sistema',
};

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: '/icons/icons8-tablero-48.png',        roles: ['jefe_turno', 'admin_hospital', 'admin_sistema'] },
  { to: '/urgencias', label: 'Urgencias', icon: '/icons/icons8-hospital-50.png', roles: ['admin_hospital', 'admin_sistema'] },
  { to: '/cola', label: 'Colas', icon: '/icons/icons8-salud-48.png',           roles: ['personal_medico', 'jefe_turno', 'admin_hospital', 'admin_sistema'] },
  { to: '/personal', label: 'Personal', icon: '/icons/icons8-cuidado-de-la-salud-64.png', roles: ['jefe_turno', 'admin_hospital', 'admin_sistema'] },
  { to: '/sala-espera', label: 'Sala espera', icon: '/icons/icons8-panel-de-control-100.png', roles: ['personal_medico', 'jefe_turno', 'admin_hospital', 'admin_sistema'] },
  { to: '/reportes', label: 'Reportes', icon: '/icons/icons8-tablero-48.png', roles: ['admin_sistema'] },
  { to: '/usuarios', label: 'Usuarios', icon: '/icons/icons8-hospital-50.png', roles: ['admin_sistema'] },
  { to: '/demo', label: 'Demo', icon: '/icons/icons8-panel-de-control-100.png', roles: ['admin_sistema'] },
];

export function AppLayout() {
  const navigate = useNavigate();
  const user = authStore.getUser();
  const visibleItems = NAV_ITEMS.filter(item => user && item.roles.includes(user.rol));

  function handleLogout() {
    authStore.clear();
    navigate('/login', { replace: true });
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <aside style={{
        width: 220, background: colors.surface, borderRight: `1px solid ${colors.border}`,
        display: 'flex', flexDirection: 'column', position: 'fixed', top: 0, left: 0, height: '100vh',
        padding: '24px 0',
      }}>
        <div style={{ padding: '0 20px 24px', borderBottom: `1px solid ${colors.border}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{
              width: 36, height: 36, borderRadius: 10, background: colors.primary,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <img src="/icons/icons8-cuidado-de-la-salud-64.png" width={22} height={22} alt="" style={{ filter: 'brightness(0) invert(1)' }} />
            </span>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: colors.textPrimary }}>TurnoSalud</div>
              <div style={{ fontSize: 11, color: colors.textSecondary }}>Panel Admin</div>
            </div>
          </div>
        </div>

        <nav style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 4, overflowY: 'auto' }}>
          {visibleItems.map(({ to, label, icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '10px 12px', borderRadius: 10, textDecoration: 'none',
                fontSize: 14, fontWeight: isActive ? 600 : 400,
                color: isActive ? colors.primary : colors.textSecondary,
                background: isActive ? `${colors.primary}12` : 'transparent',
                transition: 'all 0.15s',
              })}
            >
              <img src={icon} width={20} height={20} alt="" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div style={{ padding: '16px 20px', borderTop: `1px solid ${colors.border}` }}>
          {user && (
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: colors.textPrimary, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.nombre}
              </div>
              <div style={{ fontSize: 11, color: colors.textSecondary, marginTop: 2 }}>
                {ROL_LABEL[user.rol] ?? user.rol}
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            style={{
              width: '100%', padding: '8px 12px', background: 'transparent',
              border: `1px solid ${colors.border}`, borderRadius: 8,
              cursor: 'pointer', fontSize: 13, color: colors.textSecondary,
              textAlign: 'left',
            }}
          >
            Cerrar sesión
          </button>
        </div>
      </aside>

      <main style={{ marginLeft: 220, flex: 1, padding: '32px 24px', minHeight: '100vh', background: colors.background }}>
        <Outlet />
      </main>
    </div>
  );
}
