import { useParams, Link } from 'react-router-dom';
import { colors } from '@/constants/theme';
import { useUrgencia, usePanelUrgencia, useHistorialEstado, useActualizarEstado } from '@/hooks/useUrgencias';
import { SaturationBadge } from '@/components/ui/SaturationBadge';
import type { NivelColapso } from '@/types';
import { useState } from 'react';

const ESTADOS: { value: NivelColapso; label: string }[] = [
  { value: 'disponible', label: 'Disponible' },
  { value: 'saturada', label: 'Saturada' },
  { value: 'colapsada', label: 'Colapsada' },
  { value: 'sin_informacion', label: 'Sin información' },
];

function MetricRow({
  label,
  propio,
  red,
  unit = '',
  formatFn,
}: {
  label: string;
  propio: number;
  red: number;
  unit?: string;
  formatFn?: (v: number) => string;
}) {
  const fmt = formatFn ?? ((v: number) => `${Math.round(v)}${unit}`);
  const diff = propio - red;
  const pct = red > 0 ? Math.abs(diff / red) * 100 : 0;
  const better = diff <= 0;
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr',
      alignItems: 'center', padding: '14px 0', borderBottom: `1px solid ${colors.border}`,
    }}>
      <div style={{ fontSize: 14, color: colors.textSecondary }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 700, color: colors.textPrimary }}>{fmt(propio)}</div>
      <div style={{ fontSize: 16, color: colors.textSecondary }}>{fmt(red)}</div>
      <div style={{
        fontSize: 13, fontWeight: 600,
        color: better ? colors.saturation.disponible : colors.saturation.colapsada,
      }}>
        {diff === 0 ? '—' : `${better ? '▼' : '▲'} ${pct.toFixed(0)}% vs red`}
      </div>
    </div>
  );
}

export function PanelUrgencia() {
  const { id } = useParams<{ id: string }>();
  const { data: urgencia } = useUrgencia(id ?? '');
  const { data: panel, isLoading } = usePanelUrgencia(id ?? null);
  const { data: historial } = useHistorialEstado(id ?? null);
  const actualizarEstado = useActualizarEstado();

  const [showEstadoForm, setShowEstadoForm] = useState(false);
  const [nuevoEstado, setNuevoEstado] = useState<NivelColapso>('disponible');
  const [vigencia, setVigencia] = useState(60);
  const [estadoMsg, setEstadoMsg] = useState<string | null>(null);

  async function handleActualizarEstado(e: React.FormEvent) {
    e.preventDefault();
    if (!id) return;
    try {
      const res = await actualizarEstado.mutateAsync({ id, nuevoEstado, vigenciaMinutos: vigencia });
      setEstadoMsg(res.mensaje);
      setShowEstadoForm(false);
    } catch (err: unknown) {
      setEstadoMsg(err instanceof Error ? err.message : 'Error al actualizar estado');
    }
  }

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <Link to="/urgencias" style={{ fontSize: 13, color: colors.primary, textDecoration: 'none' }}>
          ← Volver a urgencias
        </Link>
      </div>

      <div style={{ marginBottom: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: colors.textPrimary }}>
            {urgencia?.nombre ?? 'Cargando...'}
          </h1>
          <p style={{ fontSize: 13, color: colors.textSecondary, marginTop: 4 }}>
            Panel comparativo · {urgencia?.comuna}
          </p>
        </div>
        {urgencia && (
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <SaturationBadge nivel={urgencia.estadoActual.nivelColapso as NivelColapso} />
            <button
              onClick={() => { setShowEstadoForm(true); setEstadoMsg(null); }}
              style={{
                padding: '10px 18px', background: colors.primary, color: colors.white,
                border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 13, fontWeight: 600,
              }}
            >
              Cambiar estado
            </button>
          </div>
        )}
      </div>

      {estadoMsg && (
        <div style={{
          padding: '12px 16px', borderRadius: 10, marginBottom: 16,
          background: `${colors.saturation.disponible}15`,
          color: colors.saturation.disponible, fontSize: 13, fontWeight: 600,
        }}>
          {estadoMsg}
        </div>
      )}

      {showEstadoForm && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
        }}>
          <div style={{ background: colors.surface, borderRadius: 16, padding: 32, width: 380, border: `1px solid ${colors.border}` }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: colors.textPrimary, marginBottom: 24 }}>
              Actualizar estado manualmente
            </h2>
            <form onSubmit={handleActualizarEstado} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, display: 'block', marginBottom: 6 }}>
                  Nuevo estado
                </label>
                <select
                  value={nuevoEstado}
                  onChange={(e) => setNuevoEstado(e.target.value as NivelColapso)}
                  style={{
                    width: '100%', padding: '10px 12px', borderRadius: 8, fontSize: 14,
                    border: `1px solid ${colors.border}`, background: colors.background, color: colors.textPrimary,
                  }}
                >
                  {ESTADOS.map((e) => (
                    <option key={e.value} value={e.value}>{e.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, display: 'block', marginBottom: 6 }}>
                  Vigencia (minutos antes de retomar cálculo automático)
                </label>
                <input
                  type="number"
                  value={vigencia}
                  onChange={(e) => setVigencia(Number(e.target.value))}
                  min={1}
                  style={{
                    width: '100%', padding: '10px 12px', borderRadius: 8, fontSize: 14,
                    border: `1px solid ${colors.border}`, background: colors.background,
                    color: colors.textPrimary, boxSizing: 'border-box',
                  }}
                />
              </div>
              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <button
                  type="submit"
                  disabled={actualizarEstado.isPending}
                  style={{
                    flex: 1, padding: '12px', background: colors.primary, color: colors.white,
                    border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: 600,
                    opacity: actualizarEstado.isPending ? 0.6 : 1,
                  }}
                >
                  {actualizarEstado.isPending ? 'Actualizando...' : 'Aplicar cambio'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowEstadoForm(false)}
                  style={{
                    padding: '12px 20px', background: 'transparent', color: colors.textSecondary,
                    border: `1px solid ${colors.border}`, borderRadius: 10, cursor: 'pointer', fontSize: 14,
                  }}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isLoading ? (
        <p style={{ color: colors.textSecondary }}>Cargando panel...</p>
      ) : panel ? (
        <>
          <div style={{
            background: colors.surface, borderRadius: 16, padding: 24,
            border: `1px solid ${colors.border}`, marginBottom: 20,
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', marginBottom: 16, gap: 0 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: colors.textDisabled, textTransform: 'uppercase', letterSpacing: 1 }}>Métrica</div>
              <div style={{ fontSize: 12, fontWeight: 600, color: colors.primary, textTransform: 'uppercase', letterSpacing: 1 }}>Esta urgencia</div>
              <div style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, textTransform: 'uppercase', letterSpacing: 1 }}>Promedio red ({panel.totalUrgenciasRed})</div>
              <div style={{ fontSize: 12, fontWeight: 600, color: colors.textDisabled, textTransform: 'uppercase', letterSpacing: 1 }}>Diferencia</div>
            </div>

            <MetricRow
              label="Pacientes en espera"
              propio={panel.metricas.pacientesEnEspera}
              red={panel.promedioRed.pacientesEnEspera}
            />
            <MetricRow
              label="Tiempo promedio espera"
              propio={panel.metricas.tiempoPromedioEspera}
              red={panel.promedioRed.tiempoPromedioEspera}
              unit=" min"
            />
            <MetricRow
              label="Nivel de ocupación"
              propio={panel.metricas.nivelOcupacion}
              red={panel.promedioRed.nivelOcupacion}
              formatFn={(v) => `${Math.round(v * 100)}%`}
            />

            <p style={{ fontSize: 11, color: colors.textDisabled, marginTop: 16, marginBottom: 0 }}>
              Última actualización: {new Date(panel.ultimaActualizacion).toLocaleString('es-CL')}
            </p>
          </div>

          {historial && historial.historial.length > 0 && (
            <div style={{ background: colors.surface, borderRadius: 16, border: `1px solid ${colors.border}`, overflow: 'hidden' }}>
              <div style={{ padding: '14px 20px', borderBottom: `1px solid ${colors.border}` }}>
                <h2 style={{ fontSize: 16, fontWeight: 600, color: colors.textPrimary, margin: 0 }}>
                  Historial de cambios manuales
                </h2>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: colors.background }}>
                    {['Fecha', 'Admin', 'Estado anterior', 'Estado nuevo', 'Vigencia'].map((h) => (
                      <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: colors.textSecondary }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {historial.historial.map((entry, i) => (
                    <tr key={i} style={{ borderTop: `1px solid ${colors.border}` }}>
                      <td style={{ padding: '12px 16px', fontSize: 13, color: colors.textSecondary }}>
                        {new Date(entry.timestamp).toLocaleString('es-CL')}
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: 13, color: colors.textPrimary }}>{entry.adminId}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <SaturationBadge nivel={entry.estadoAnterior} />
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <SaturationBadge nivel={entry.estadoNuevo} />
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: 13, color: colors.textSecondary }}>
                        {entry.vigenciaMinutos} min
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      ) : (
        <p style={{ color: colors.textSecondary }}>Sin datos de panel disponibles</p>
      )}
    </div>
  );
}
