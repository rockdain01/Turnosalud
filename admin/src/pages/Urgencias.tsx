import { useUrgencias } from '@/hooks/useUrgencias';
import { SaturationBadge } from '@/components/ui/SaturationBadge';
import { colors } from '@/constants/theme';
import { Link } from 'react-router-dom';

export function Urgencias() {
  const { data: urgencias, isLoading } = useUrgencias();

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: colors.textPrimary }}>Urgencias</h1>
        <p style={{ fontSize: 13, color: colors.textSecondary, marginTop: 4 }}>
          {urgencias?.length ?? 0} centros registrados
        </p>
      </div>

      {isLoading ? (
        <p style={{ color: colors.textSecondary }}>Cargando...</p>
      ) : (
        <div style={{ display: 'grid', gap: 16 }}>
          {urgencias?.map((u) => (
            <div key={u._id} style={{
              background: colors.surface, borderRadius: 16, padding: 20,
              border: `1px solid ${colors.border}`, display: 'grid',
              gridTemplateColumns: '1fr auto', gap: 16, alignItems: 'start',
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 16, fontWeight: 700, color: colors.textPrimary }}>{u.nombre}</span>
                  <SaturationBadge nivel={u.estadoActual.nivelColapso} />
                </div>
                <p style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 4 }}>{u.direccion}</p>
                <p style={{ fontSize: 12, color: colors.textDisabled }}>{u.comuna}</p>
                <div style={{ display: 'flex', gap: 24, marginTop: 12 }}>
                  {[
                    { label: 'En espera', value: u.estadoActual.pacientesEnEspera },
                    { label: 'Personal', value: u.estadoActual.personalDisponible },
                    { label: 'Espera', value: `${u.estadoActual.tiempoEstimado} min` },
                    { label: 'Capacidad', value: u.capacidadBase },
                  ].map(({ label, value }) => (
                    <div key={label}>
                      <div style={{ fontSize: 18, fontWeight: 700, color: colors.textPrimary }}>{value}</div>
                      <div style={{ fontSize: 11, color: colors.textSecondary }}>{label}</div>
                    </div>
                  ))}
                </div>
              </div>
              <Link
                to={`/cola?urgenciaId=${u._id}`}
                style={{
                  padding: '8px 16px', background: colors.primary, color: colors.white,
                  borderRadius: 8, textDecoration: 'none', fontSize: 13, fontWeight: 600,
                  whiteSpace: 'nowrap',
                }}
              >
                Ver cola →
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
