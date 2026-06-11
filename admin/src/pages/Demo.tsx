import { SaturationBadge } from '@/components/ui/SaturationBadge';
import { colors } from '@/constants/theme';
import { useDemoReset, useUrgencias } from '@/hooks/useUrgencias';
import type { NivelColapso } from '@/types';
import { useState } from 'react';

export function Demo() {
  const [confirmed, setConfirmed] = useState(false);
  const reset = useDemoReset();
  const { data: urgencias, dataUpdatedAt } = useUrgencias();

  async function handleReset() {
    if (!confirmed) {
      setConfirmed(true);
      return;
    }
    await reset.mutateAsync();
    setConfirmed(false);
  }

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: colors.textPrimary }}>Control Demo</h1>
        <p style={{ fontSize: 13, color: colors.textSecondary, marginTop: 4 }}>Reiniciar o monitorear el estado de la demo</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 28 }}>
        <div style={{ background: colors.surface, borderRadius: 16, padding: 24, border: `1px solid ${colors.border}` }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: colors.textPrimary, marginBottom: 8 }}>Reiniciar Demo</h2>
          <p style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 16 }}>
            Elimina todos los pacientes y urgencias actuales, y recrea el estado inicial con datos de seed.
          </p>
          {!confirmed ? (
            <button
              onClick={() => setConfirmed(true)}
              style={{
                padding: '10px 20px', background: colors.primary, color: colors.white,
                border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: 600,
              }}
            >
              Reiniciar demo
            </button>
          ) : (
            <div style={{ display: 'flex', gap: 12 }}>
              <button
                onClick={handleReset}
                disabled={reset.isPending}
                style={{
                  padding: '10px 20px', background: colors.saturation.colapsada, color: colors.white,
                  border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: 600,
                  opacity: reset.isPending ? 0.6 : 1,
                }}
              >
                {reset.isPending ? 'Reiniciando...' : 'Confirmar reinicio'}
              </button>
              <button
                onClick={() => setConfirmed(false)}
                style={{
                  padding: '10px 20px', background: 'transparent', color: colors.textSecondary,
                  border: `1px solid ${colors.border}`, borderRadius: 10, cursor: 'pointer', fontSize: 14,
                }}
              >
                Cancelar
              </button>
            </div>
          )}
          {reset.isSuccess && reset.data && (
            <div style={{ marginTop: 12, fontSize: 13, color: colors.saturation.disponible, fontWeight: 600 }}>
              <p style={{ margin: '0 0 4px' }}>Demo reiniciada correctamente</p>
              <p style={{ margin: 0, fontSize: 12, color: colors.textSecondary, fontWeight: 400 }}>
                {reset.data.urgenciasCreadas} urgencias · {reset.data.pacientesActivos} pacientes activos · {reset.data.pacientesHistorico} históricos · {reset.data.usuariosDemo} usuarios demo
              </p>
            </div>
          )}
        </div>

        <div style={{ background: colors.surface, borderRadius: 16, padding: 24, border: `1px solid ${colors.border}` }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: colors.textPrimary, marginBottom: 8 }}>Estado en tiempo real</h2>
          <p style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 4 }}>
            Polling automático cada 15 segundos
          </p>
          <p style={{ fontSize: 11, color: colors.textDisabled }}>
            Última actualización: {dataUpdatedAt ? new Date(dataUpdatedAt).toLocaleTimeString('es-CL') : '-'}
          </p>
          <div style={{ display: 'flex', gap: 4, marginTop: 12 }}>
            <div style={{ width: 8, height: 8, borderRadius: 4, background: colors.saturation.disponible, animation: 'pulse 2s infinite' }} />
            <span style={{ fontSize: 12, color: colors.saturation.disponible, fontWeight: 600 }}>Live</span>
          </div>
        </div>
      </div>

      <div style={{ background: colors.surface, borderRadius: 16, border: `1px solid ${colors.border}`, overflow: 'hidden' }}>
        <div style={{ padding: '14px 20px', borderBottom: `1px solid ${colors.border}` }}>
          <h2 style={{ fontSize: 16, fontWeight: 600, color: colors.textPrimary }}>Estado actual del sistema</h2>
        </div>
        <div style={{ padding: 20, display: 'grid', gap: 12 }}>
          {urgencias?.map((u) => (
            <div key={u._id} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '12px 16px', background: colors.background, borderRadius: 10,
              flexWrap: 'wrap', gap: 8,
            }}>
              <div>
                <span style={{ fontSize: 14, fontWeight: 600, color: colors.textPrimary }}>{u.nombre}</span>
                <span style={{ fontSize: 12, color: colors.textSecondary, marginLeft: 8 }}>{u.comuna}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <SaturationBadge nivel={u.estadoActual.nivelColapso as NivelColapso} />
                <span style={{ fontSize: 13, color: colors.textSecondary }}>{u.estadoActual.pacientesEnEspera} pacientes</span>
                <span style={{ fontSize: 13, color: colors.textSecondary }}>{u.estadoActual.tiempoEstimado} min</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
