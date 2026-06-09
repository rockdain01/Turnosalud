import { NavLink, Outlet } from 'react-router-dom';
import { colors } from '@/constants/theme';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: '/icons/icons8-tablero-48.png' },
  { to: '/urgencias', label: 'Urgencias', icon: '/icons/icons8-hospital-50.png' },
  { to: '/cola', label: 'Colas', icon: '/icons/icons8-salud-48.png' },
  { to: '/personal', label: 'Personal', icon: '/icons/icons8-cuidado-de-la-salud-64.png' },
  { to: '/sala-espera', label: 'Sala espera', icon: '/icons/icons8-panel-de-control-100.png' },
  { to: '/reportes', label: 'Reportes', icon: '/icons/icons8-tablero-48.png' },
  { to: '/usuarios', label: 'Usuarios', icon: '/icons/icons8-hospital-50.png' },
  { to: '/demo', label: 'Demo', icon: '/icons/icons8-panel-de-control-100.png' },
];

export function AppLayout() {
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
          {NAV_ITEMS.map(({ to, label, icon }) => (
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
          <div style={{ fontSize: 11, color: colors.textDisabled }}>
            Polling activo · 15s
          </div>
        </div>
      </aside>

      <main style={{ marginLeft: 220, flex: 1, padding: '32px 24px', minHeight: '100vh', background: colors.background }}>
        <Outlet />
      </main>
    </div>
  );
}
