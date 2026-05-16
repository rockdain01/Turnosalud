import { MetricCard } from '@/components/ui/MetricCard';
import { SaturationBadge } from '@/components/ui/SaturationBadge';
import { colors } from '@/constants/theme';
import { useUrgencias } from '@/hooks/useUrgencias';
import { Link } from 'react-router-dom';

export function Dashboard() {
  const { data: urgencias, isLoading, dataUpdatedAt } = useUrgencias();

  const stats = urgencias
    ? {
        total: urgencias.length,
        disponibles: urgencias.filter((u) => u.estadoActual.nivelColapso === 'disponible').length,
        saturadas: urgencias.filter((u) => u.estadoActual.nivelColapso === 'saturada').length,
        colapsadas: urgencias.filter((u) => u.estadoActual.nivelColapso === 'colapsada').length,
        totalPacientes: urgencias.reduce((s, u) => s + u.estadoActual.pacientesEnEspera, 0),
        avgEspera: urgencias.length
          ? Math.round(urgencias.reduce((s, u) => s + u.estadoActual.tiempoEstimado, 0) / urgencias.length)
          : 0,
      }
    : null;

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: colors.textPrimary }}>Dashboard</h1>
        <p style={{ fontSize: 13, color: colors.textSecondary, marginTop: 4 }}>
          {dataUpdatedAt
            ? `Última actualización: ${new Date(dataUpdatedAt).toLocaleTimeString('es-CL')}`
            : 'Cargando datos...'}
        </p>
      </div>

      {isLoading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
          {[...Array(6)].map((_, i) => (
            <div key={i} style={{ height: 100, background: colors.border, borderRadius: 16, animation: 'pulse 1.5s infinite' }} />
          ))}
        </div>
      ) : stats ? (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16, marginBottom: 32 }}>
            <MetricCard icon={<img src="/icons/icons8-hospital-50.png" width={28} height={28} alt="" />} label="Urgencias totales" value={stats.total} />
            <MetricCard icon={<img src="/icons/icons8-salud-48.png" width={28} height={28} alt="" />} label="Disponibles" value={stats.disponibles} accent={colors.saturation.disponible} />
            <MetricCard icon={<img src="/icons/icons8-cuidado-de-la-salud-64.png" width={28} height={28} alt="" />} label="Saturadas" value={stats.saturadas} accent={colors.saturation.saturada} />
            <MetricCard icon={<img src="/icons/icons8-cuidado-de-la-salud-64.png" width={28} height={28} alt="" />} label="Colapsadas" value={stats.colapsadas} accent={colors.saturation.colapsada} />
            <MetricCard icon={<img src="/icons/icons8-salud-48.png" width={28} height={28} alt="" />} label="Pacientes en espera" value={stats.totalPacientes} />
            <MetricCard icon={<img src="/icons/icons8-tablero-48.png" width={28} height={28} alt="" />} label="Espera promedio" value={`${stats.avgEspera} min`} />
          </div>

          <div style={{ background: colors.surface, borderRadius: 16, border: `1px solid ${colors.border}`, overflow: 'hidden' }}>
            <div style={{ padding: '16px 20px', borderBottom: `1px solid ${colors.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: 16, fontWeight: 600, color: colors.textPrimary }}>Estado de urgencias</h2>
              <Link to="/urgencias" style={{ fontSize: 13, color: colors.primary, textDecoration: 'none', fontWeight: 600 }}>Ver todas →</Link>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: colors.background }}>
                  {['Nombre', 'Comuna', 'Estado', 'En espera', 'Personal', 'Espera estimada'].map((h) => (
                    <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: colors.textSecondary }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {urgencias!.map((u) => (
                  <tr key={u._id} style={{ borderTop: `1px solid ${colors.border}` }}>
                    <td style={{ padding: '12px 16px', fontSize: 14, fontWeight: 600, color: colors.textPrimary }}>
                      <Link to={`/cola?urgenciaId=${u._id}`} style={{ color: 'inherit', textDecoration: 'none' }}>{u.nombre}</Link>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: colors.textSecondary }}>{u.comuna}</td>
                    <td style={{ padding: '12px 16px' }}><SaturationBadge nivel={u.estadoActual.nivelColapso} /></td>
                    <td style={{ padding: '12px 16px', fontSize: 14, fontWeight: 600, color: colors.textPrimary }}>{u.estadoActual.pacientesEnEspera}</td>
                    <td style={{ padding: '12px 16px', fontSize: 14, color: colors.textPrimary }}>{u.estadoActual.personalDisponible}</td>
                    <td style={{ padding: '12px 16px', fontSize: 14, color: colors.textPrimary }}>{u.estadoActual.tiempoEstimado} min</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </div>
  );
}
