import { NavLink, Outlet } from 'react-router-dom';
import { colors } from '@/constants/theme';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: '📊' },
  { to: '/urgencias', label: 'Urgencias', icon: '🏥' },
  { to: '/cola', label: 'Colas', icon: '👥' },
  { to: '/demo', label: 'Demo', icon: '🔄' },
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
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18,
            }}>🏥</span>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: colors.textPrimary }}>TurnoSalud</div>
              <div style={{ fontSize: 11, color: colors.textSecondary }}>Panel Admin</div>
            </div>
          </div>
        </div>

        <nav style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: 4 }}>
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
              <span style={{ fontSize: 17 }}>{icon}</span>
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
