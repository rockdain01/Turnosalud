import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useUrgencias, useActualizarEstado } from '@/hooks/useUrgencias';
import { SaturationBadge } from '@/components/ui/SaturationBadge';
import { colors } from '@/constants/theme';
import type { NivelColapso } from '@/types';

const ESTADOS: { value: NivelColapso; label: string }[] = [
  { value: 'disponible', label: 'Disponible' },
  { value: 'saturada', label: 'Saturada' },
  { value: 'colapsada', label: 'Colapsada' },
  { value: 'sin_informacion', label: 'Sin información' },
];

export function Urgencias() {
  const { data: urgencias, isLoading } = useUrgencias();
  const actualizarEstado = useActualizarEstado();

  const [estadoModal, setEstadoModal] = useState<string | null>(null);
  const [nuevoEstado, setNuevoEstado] = useState<NivelColapso>('disponible');
  const [vigencia, setVigencia] = useState(60);
  const [estadoMsg, setEstadoMsg] = useState<{ id: string; msg: string } | null>(null);

  function openEstadoModal(urgenciaId: string, estadoActual: NivelColapso) {
    setEstadoModal(urgenciaId);
    setNuevoEstado(estadoActual);
    setVigencia(60);
  }

  async function handleActualizarEstado(e: React.FormEvent) {
    e.preventDefault();
    if (!estadoModal) return;
    try {
      const res = await actualizarEstado.mutateAsync({
        id: estadoModal,
        nuevoEstado,
        vigenciaMinutos: vigencia,
      });
      setEstadoMsg({ id: estadoModal, msg: res.mensaje });
      setEstadoModal(null);
    } catch (err: unknown) {
      setEstadoMsg({ id: estadoModal, msg: err instanceof Error ? err.message : 'Error' });
      setEstadoModal(null);
    }
  }

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: colors.textPrimary }}>Urgencias</h1>
        <p style={{ fontSize: 13, color: colors.textSecondary, marginTop: 4 }}>
          {urgencias?.length ?? 0} centros registrados
        </p>
      </div>

      {estadoModal && (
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
                  Vigencia en minutos (luego retoma cálculo automático)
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
                  {actualizarEstado.isPending ? 'Aplicando...' : 'Aplicar'}
                </button>
                <button
                  type="button"
                  onClick={() => setEstadoModal(null)}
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
        <p style={{ color: colors.textSecondary }}>Cargando...</p>
      ) : (
        <div style={{ display: 'grid', gap: 16 }}>
          {urgencias?.map((u) => (
            <div key={u._id} style={{
              background: colors.surface, borderRadius: 16, padding: 20,
              border: `1px solid ${colors.border}`,
            }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 16, alignItems: 'start' }}>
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

                  {estadoMsg?.id === u._id && (
                    <p style={{ fontSize: 12, color: colors.saturation.disponible, marginTop: 8, fontWeight: 600 }}>
                      {estadoMsg.msg}
                    </p>
                  )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <Link
                    to={`/cola?urgenciaId=${u._id}`}
                    style={{
                      padding: '8px 16px', background: colors.primary, color: colors.white,
                      borderRadius: 8, textDecoration: 'none', fontSize: 13, fontWeight: 600,
                      whiteSpace: 'nowrap', textAlign: 'center',
                    }}
                  >
                    Ver cola →
                  </Link>
                  <Link
                    to={`/urgencias/${u._id}/panel`}
                    style={{
                      padding: '8px 16px', background: 'transparent', color: colors.primary,
                      border: `1px solid ${colors.primary}`, borderRadius: 8,
                      textDecoration: 'none', fontSize: 13, fontWeight: 600,
                      whiteSpace: 'nowrap', textAlign: 'center',
                    }}
                  >
                    Ver panel
                  </Link>
                  <button
                    onClick={() => openEstadoModal(u._id, u.estadoActual.nivelColapso as NivelColapso)}
                    style={{
                      padding: '8px 16px', background: 'transparent', color: colors.textSecondary,
                      border: `1px solid ${colors.border}`, borderRadius: 8,
                      cursor: 'pointer', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap',
                    }}
                  >
                    Cambiar estado
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
