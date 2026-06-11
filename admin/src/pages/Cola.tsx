import { SaturationBadge } from '@/components/ui/SaturationBadge';
import { colors, ESTADO_LABELS } from '@/constants/theme';
import {
  useAtenderPaciente,
  useActualizarEstado,
  useAumentarEspera,
  useColaByUrgencia,
  useEnviarMensajeMasivo,
  useIngresarPaciente,
  useUrgencias,
} from '@/hooks/useUrgencias';
import type { NivelColapso } from '@/types';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { authStore } from '@/store/auth';

const ESTADOS: { value: NivelColapso; label: string }[] = [
  { value: 'disponible', label: 'Disponible' },
  { value: 'saturada', label: 'Saturada' },
  { value: 'colapsada', label: 'Colapsada' },
  { value: 'sin_informacion', label: 'Sin información' },
];

const MOTIVOS_PREDETERMINADOS = [
  'Alta demanda de pacientes',
  'Ingreso de paciente grave',
  'Falta de personal disponible',
  'Saturación de urgencias',
  'Emergencia médica en curso',
  'Otro motivo...',
];

const TRIAGE_OPTIONS = [
  { value: 1, label: 'Crítico', color: '#7C3AED' },
  { value: 2, label: 'Muy urgente', color: '#E53935' },
  { value: 3, label: 'Urgente', color: '#F97316' },
  { value: 4, label: 'Menos urgente', color: '#22C55E' },
  { value: 5, label: 'No urgente', color: '#3B82F6' },
];

export function Cola() {
  const user = authStore.getUser();
  const isRestricted = user?.rol !== 'admin_sistema';
  const canCambiarEstado = user?.rol === 'admin_sistema' || user?.rol === 'admin_hospital';
  const [searchParams, setSearchParams] = useSearchParams();
  const [motivoEspera, setMotivoEspera] = useState('');
  const [motivoCustom, setMotivoCustom] = useState(false);
  const [minutosEspera, setMinutosEspera] = useState(10);
  const [selectedTriage, setSelectedTriage] = useState<number | null>(null);
  const [codigoGenerado, setCodigoGenerado] = useState<string | null>(null);
  const [mensajeMasivo, setMensajeMasivo] = useState('');
  const [tipoMensaje, setTipoMensaje] = useState('info');
  const [mensajeEnviado, setMensajeEnviado] = useState<string | null>(null);
  const [showEstadoModal, setShowEstadoModal] = useState(false);
  const [nuevoEstado, setNuevoEstado] = useState<NivelColapso>('disponible');
  const [vigencia, setVigencia] = useState(60);
  const [estadoMsg, setEstadoMsg] = useState<string | null>(null);

  const urgenciaId = isRestricted
    ? (user?.urgenciaAsignada ?? '')
    : (searchParams.get('urgenciaId') ?? '');
  const { data: urgencias } = useUrgencias();
  const { data: colaData, isLoading, isError: colaError } = useColaByUrgencia(urgenciaId || null);
  const atender = useAtenderPaciente();
  const aumentar = useAumentarEspera();
  const ingresar = useIngresarPaciente();
  const enviarMasivo = useEnviarMensajeMasivo();
  const actualizarEstado = useActualizarEstado();

  const urgenciaSelected = urgencias?.find((u) => u._id === urgenciaId);

  async function handleActualizarEstado(e: React.FormEvent) {
    e.preventDefault();
    if (!urgenciaId) return;
    try {
      const res = await actualizarEstado.mutateAsync({ id: urgenciaId, nuevoEstado, vigenciaMinutos: vigencia });
      setEstadoMsg(res.mensaje);
      setShowEstadoModal(false);
    } catch (err: unknown) {
      setEstadoMsg(err instanceof Error ? err.message : 'Error al actualizar estado');
      setShowEstadoModal(false);
    }
  }

  async function handleIngresar() {
    if (!selectedTriage || !urgenciaId) return;
    const result = await ingresar.mutateAsync({ urgenciaId, triage: selectedTriage });
    setCodigoGenerado(result.paciente.codigoAcceso);
    setSelectedTriage(null);
  }

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: colors.textPrimary }}>Gestión de Colas</h1>
        <p style={{ fontSize: 13, color: colors.textSecondary, marginTop: 4 }}>
          {isRestricted ? 'Cola de tu urgencia asignada' : 'Selecciona una urgencia para ver y gestionar su cola'}
        </p>
      </div>

      {isRestricted && !urgenciaId && (
        <div style={{
          background: '#FFF3CD', border: '1px solid #FFC107', borderRadius: 12,
          padding: '16px 20px', color: '#856404', fontSize: 14,
        }}>
          No tienes urgencia asignada. Contacta al administrador del sistema.
        </div>
      )}

      {!isRestricted && (
        <div style={{ marginBottom: 20 }}>
          <select
            value={urgenciaId}
            onChange={(e) => { setSearchParams({ urgenciaId: e.target.value }); setCodigoGenerado(null); }}
            style={{
              padding: '10px 16px', borderRadius: 10, border: `1px solid ${colors.border}`,
              fontSize: 14, color: colors.textPrimary, background: colors.surface,
              minWidth: 280, cursor: 'pointer',
            }}
          >
            <option value="">— Seleccionar urgencia —</option>
            {urgencias?.map((u) => (
              <option key={u._id} value={u._id}>{u.nombre} ({u.comuna})</option>
            ))}
          </select>
        </div>
      )}

      {urgenciaId && colaError && (
        <div style={{
          background: '#FEE2E2', border: '1px solid #EF4444', borderRadius: 12,
          padding: '16px 20px', color: '#991B1B', fontSize: 14,
        }}>
          Error al cargar la cola. Tu sesión puede haber expirado o no tienes acceso a esta urgencia. Cierra sesión y vuelve a entrar.
        </div>
      )}

      {showEstadoModal && urgenciaId && (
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
                  onClick={() => setShowEstadoModal(false)}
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

      {urgenciaId && !colaError && (
        <div style={{ display: 'grid', gap: 20 }}>

          {/* Agregar paciente */}
          <div style={{ background: colors.surface, borderRadius: 16, padding: 24, border: `1px solid ${colors.border}` }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, color: colors.textPrimary, marginBottom: 16 }}>
              Agregar paciente a cola
            </h2>

            {codigoGenerado ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, padding: '16px 0' }}>
                <div style={{ fontSize: 13, color: colors.textSecondary }}>Código generado — entregar al paciente</div>
                <div style={{
                  fontSize: 40, fontWeight: 800, letterSpacing: 10, color: colors.primary,
                  background: `${colors.primary}10`, padding: '16px 32px', borderRadius: 12,
                  border: `2px solid ${colors.primary}`,
                }}>
                  {codigoGenerado}
                </div>
                <button
                  onClick={() => setCodigoGenerado(null)}
                  style={{
                    marginTop: 8, padding: '8px 20px', background: 'transparent',
                    border: `1px solid ${colors.border}`, borderRadius: 8,
                    cursor: 'pointer', fontSize: 13, color: colors.textSecondary,
                  }}
                >
                  Agregar otro paciente
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: colors.textPrimary, marginBottom: 10 }}>
                    Nivel de triage
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
                    {TRIAGE_OPTIONS.map((t) => {
                      const isSelected = selectedTriage === t.value;
                      return (
                        <button
                          key={t.value}
                          onClick={() => setSelectedTriage(t.value)}
                          style={{
                            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                            padding: '12px 8px', borderRadius: 10, cursor: 'pointer',
                            border: `2px solid ${t.color}`,
                            background: isSelected ? t.color : `${t.color}12`,
                            transition: 'all 0.15s',
                          }}
                        >
                          <span style={{ fontSize: 20, fontWeight: 800, color: isSelected ? '#fff' : t.color }}>
                            {t.value}
                          </span>
                          <span style={{ fontSize: 10, fontWeight: 600, color: isSelected ? '#fff' : t.color, textAlign: 'center', lineHeight: 1.3 }}>
                            {t.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  onClick={handleIngresar}
                  disabled={!selectedTriage || ingresar.isPending}
                  style={{
                    padding: '12px 24px', background: colors.primary, color: colors.white,
                    border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: 600,
                    opacity: !selectedTriage || ingresar.isPending ? 0.5 : 1, alignSelf: 'flex-start',
                  }}
                >
                  {ingresar.isPending ? 'Generando código...' : '+ Ingresar paciente a cola'}
                </button>

                {ingresar.isError && (
                  <p style={{ fontSize: 13, color: colors.saturation.colapsada, margin: 0 }}>
                    Error al ingresar paciente. Intenta nuevamente.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Controles de la cola */}
          <div style={{
            background: colors.surface, borderRadius: 16, padding: 20,
            border: `1px solid ${colors.border}`, display: 'flex',
            justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16,
          }}>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: colors.textPrimary }}>{urgenciaSelected?.nombre ?? '...'}</h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 6 }}>
                {urgenciaSelected && <SaturationBadge nivel={urgenciaSelected.estadoActual.nivelColapso as NivelColapso} />}
                <span style={{ fontSize: 13, color: colors.textSecondary }}>
                  {urgenciaSelected ? `${urgenciaSelected.estadoActual.pacientesEnEspera} en espera · ${urgenciaSelected.estadoActual.tiempoEstimado} min` : ''}
                </span>
              </div>
              {estadoMsg && (
                <p style={{ fontSize: 12, color: colors.saturation.disponible, marginTop: 8, fontWeight: 600, margin: '8px 0 0' }}>
                  {estadoMsg}
                </p>
              )}
              <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
                {user?.rol !== 'personal_medico' && (
                  <Link
                    to={`/urgencias/${urgenciaId}/panel`}
                    style={{
                      padding: '7px 14px', background: 'transparent', color: colors.primary,
                      border: `1px solid ${colors.primary}`, borderRadius: 8,
                      textDecoration: 'none', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap',
                    }}
                  >
                    Ver panel
                  </Link>
                )}
                {canCambiarEstado && urgenciaSelected && (
                  <button
                    onClick={() => {
                      setNuevoEstado(urgenciaSelected.estadoActual.nivelColapso as NivelColapso);
                      setVigencia(60);
                      setEstadoMsg(null);
                      setShowEstadoModal(true);
                    }}
                    style={{
                      padding: '7px 14px', background: 'transparent', color: colors.textSecondary,
                      border: `1px solid ${colors.border}`, borderRadius: 8,
                      cursor: 'pointer', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap',
                    }}
                  >
                    Cambiar estado
                  </button>
                )}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
              <input
                type="number"
                value={minutosEspera}
                onChange={(e) => setMinutosEspera(Number(e.target.value))}
                min={1}
                style={{ width: 70, padding: '8px 10px', borderRadius: 8, border: `1px solid ${colors.border}`, fontSize: 14 }}
              />
              <select
                value={motivoCustom ? '__custom__' : motivoEspera}
                onChange={(e) => {
                  if (e.target.value === '__custom__') {
                    setMotivoCustom(true);
                    setMotivoEspera('');
                  } else {
                    setMotivoCustom(false);
                    setMotivoEspera(e.target.value);
                  }
                }}
                style={{ padding: '8px 12px', borderRadius: 8, border: `1px solid ${colors.border}`, fontSize: 14, minWidth: 200, color: colors.textPrimary, background: colors.surface }}
              >
                <option value="">Seleccionar motivo...</option>
                {MOTIVOS_PREDETERMINADOS.map((m) => (
                  <option key={m} value={m === 'Otro motivo...' ? '__custom__' : m}>
                    {m}
                  </option>
                ))}
              </select>
              {motivoCustom && (
                <input
                  value={motivoEspera}
                  onChange={(e) => setMotivoEspera(e.target.value)}
                  placeholder="Describe el motivo..."
                  style={{ padding: '8px 12px', borderRadius: 8, border: `1px solid ${colors.border}`, fontSize: 14, minWidth: 200 }}
                />
              )}
              <button
                onClick={() => aumentar.mutate({ urgenciaId, minutos: minutosEspera, motivo: motivoEspera })}
                disabled={aumentar.isPending}
                style={{
                  padding: '8px 16px', background: colors.saturation.saturada, color: colors.white,
                  border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 600,
                  opacity: aumentar.isPending ? 0.6 : 1,
                }}
              >
                Aumentar espera
              </button>
            </div>
          </div>

          {/* Mensaje masivo */}
          <div style={{ background: colors.surface, borderRadius: 16, padding: 20, border: `1px solid ${colors.border}` }}>
            <h2 style={{ fontSize: 16, fontWeight: 700, color: colors.textPrimary, marginBottom: 16 }}>
              Mensaje a pacientes en espera
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <textarea
                value={mensajeMasivo}
                onChange={(e) => { setMensajeMasivo(e.target.value); setMensajeEnviado(null); }}
                placeholder="Redacta tu mensaje para todos los pacientes en espera..."
                rows={3}
                style={{
                  padding: '10px 14px', borderRadius: 8, border: `1px solid ${colors.border}`,
                  fontSize: 14, color: colors.textPrimary, background: colors.background,
                  resize: 'vertical', fontFamily: 'inherit',
                }}
              />
              <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <select
                  value={tipoMensaje}
                  onChange={(e) => setTipoMensaje(e.target.value)}
                  style={{ padding: '8px 12px', borderRadius: 8, border: `1px solid ${colors.border}`, fontSize: 14, color: colors.textPrimary, background: colors.surface }}
                >
                  <option value="info">Informativo</option>
                  <option value="aumento_espera">Aumento de espera</option>
                  <option value="atencion_proxima">Atención próxima</option>
                </select>
                <button
                  onClick={async () => {
                    if (!mensajeMasivo.trim() || !urgenciaId) return;
                    const res = await enviarMasivo.mutateAsync({ urgenciaId, mensaje: mensajeMasivo.trim(), tipo: tipoMensaje });
                    setMensajeEnviado(`Mensaje enviado a ${res.pacientesNotificados} pacientes`);
                    setMensajeMasivo('');
                  }}
                  disabled={!mensajeMasivo.trim() || enviarMasivo.isPending}
                  style={{
                    padding: '8px 18px', background: colors.primary, color: colors.white,
                    border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14, fontWeight: 600,
                    opacity: !mensajeMasivo.trim() || enviarMasivo.isPending ? 0.5 : 1,
                  }}
                >
                  {enviarMasivo.isPending ? 'Enviando...' : 'Enviar mensaje'}
                </button>
              </div>
              {mensajeEnviado && (
                <p style={{ fontSize: 13, color: colors.saturation.disponible, margin: 0 }}>{mensajeEnviado}</p>
              )}
              {enviarMasivo.isError && (
                <p style={{ fontSize: 13, color: colors.saturation.colapsada, margin: 0 }}>Error al enviar mensaje.</p>
              )}
            </div>
          </div>

          {/* Tabla de pacientes */}
          {isLoading ? (
            <p style={{ color: colors.textSecondary }}>Cargando cola...</p>
          ) : colaData ? (
            <div style={{ background: colors.surface, borderRadius: 16, border: `1px solid ${colors.border}`, overflow: 'hidden' }}>
              <div style={{ padding: '14px 20px', borderBottom: `1px solid ${colors.border}`, display: 'flex', gap: 16 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: colors.textPrimary }}>
                  Activos: {colaData.resumen.pacientesActivos}
                </span>
                <span style={{ fontSize: 13, color: colors.textSecondary }}>
                  Atendidos: {colaData.resumen.pacientesAtendidos}
                </span>
                <span style={{ fontSize: 13, color: colors.textSecondary }}>
                  Total: {colaData.resumen.totalPacientesHistorico}
                </span>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: colors.background }}>
                    {['#', 'Código', 'Triage', 'Estado', 'Espera', 'Ingreso', 'Acción'].map((h) => (
                      <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: colors.textSecondary }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[...colaData.pacientesActivos]
                    .sort((a, b) => {
                      if (a.triage !== b.triage) return a.triage - b.triage;
                      return new Date(a.horaIngreso).getTime() - new Date(b.horaIngreso).getTime();
                    })
                    .concat(colaData.pacientesAtendidos)
                    .map((p, i) => {
                      const estadoColor = colors.estado[p.estado] ?? colors.textSecondary;
                      const estadoLabel = ESTADO_LABELS[p.estado] ?? p.estado;
                      const triageOpt = TRIAGE_OPTIONS.find((t) => t.value === p.triage);
                      return (
                        <tr key={p._id} style={{ borderTop: `1px solid ${colors.border}` }}>
                          <td style={{ padding: '12px 16px', fontSize: 13, color: colors.textDisabled }}>
                            {p.estado !== 'atendido' ? i + 1 : '—'}
                          </td>
                          <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 700, letterSpacing: 1, color: colors.textPrimary }}>
                            {p.codigoAcceso}
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <span style={{
                              display: 'inline-flex', alignItems: 'center', gap: 6,
                              padding: '2px 10px', borderRadius: 999,
                              background: triageOpt ? `${triageOpt.color}20` : colors.background,
                              color: triageOpt?.color ?? colors.textSecondary,
                              fontSize: 12, fontWeight: 600,
                            }}>
                              {p.triage} · {triageOpt?.label ?? '—'}
                            </span>
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            <span style={{
                              display: 'inline-block', padding: '2px 10px', borderRadius: 999,
                              background: `${estadoColor}20`, color: estadoColor, fontSize: 12, fontWeight: 600,
                            }}>
                              {estadoLabel}
                            </span>
                          </td>
                          <td style={{ padding: '12px 16px', fontSize: 13, color: colors.textPrimary }}>{p.tiempoEstimado} min</td>
                          <td style={{ padding: '12px 16px', fontSize: 12, color: colors.textSecondary }}>
                            {new Date(p.horaIngreso).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })}
                          </td>
                          <td style={{ padding: '12px 16px' }}>
                            {p.estado !== 'atendido' && (
                              <button
                                onClick={() => atender.mutate(p.codigoAcceso)}
                                disabled={atender.isPending}
                                style={{
                                  padding: '6px 14px', background: colors.saturation.disponible, color: colors.white,
                                  border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 12, fontWeight: 600,
                                }}
                              >
                                 Atender
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
              {colaData.pacientes.length === 0 && (
                <div style={{ padding: 40, textAlign: 'center', color: colors.textSecondary, fontSize: 14 }}>
                  No hay pacientes registrados
                </div>
              )}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
