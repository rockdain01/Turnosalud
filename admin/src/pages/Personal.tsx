import { useState } from 'react';
import { colors } from '@/constants/theme';
import { authStore } from '@/store/auth';
import {
  useFinalizarTurno,
  useIniciarTurno,
  usePersonalActivos,
  usePersonalHistorial,
  useUrgencias,
} from '@/hooks/useUrgencias';

const ROL_PERSONAL = ['medico', 'enfermero', 'tecnico'] as const;
const ROL_LABELS: Record<string, string> = {
  medico: 'Médico',
  enfermero: 'Enfermero/a',
  tecnico: 'Técnico',
  jefe_turno: 'Jefe de turno',
  admin_hospital: 'Admin hospital',
};

export function Personal() {
  const user = authStore.getUser();
  if (user?.rol === 'personal_medico') {
    return <MiTurno />;
  }
  return <GestionPersonal />;
}

// Vista de autogestión para personal médico: solo puede iniciar/finalizar su propio turno.
function MiTurno() {
  const user = authStore.getUser();
  const urgenciaId = user?.urgenciaAsignada ?? '';
  const { data: activos, isLoading } = usePersonalActivos(urgenciaId || null);
  const iniciar = useIniciarTurno();
  const finalizar = useFinalizarTurno();
  const [error, setError] = useState<string | null>(null);

  const miTurno = activos?.personal.find((p) => p.personalId === user?.id);

  async function handleIniciar() {
    if (!urgenciaId || !user) return;
    setError(null);
    try {
      await iniciar.mutateAsync({ urgenciaId, personalId: user.id, nombre: user.nombre, rol: 'medico' });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al iniciar turno');
    }
  }

  async function handleFinalizar() {
    if (!urgenciaId || !user) return;
    setError(null);
    try {
      await finalizar.mutateAsync({ urgenciaId, personalId: user.id });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error al finalizar turno');
    }
  }

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: colors.textPrimary }}>Mi turno</h1>
        <p style={{ fontSize: 13, color: colors.textSecondary, marginTop: 4 }}>
          Registra el inicio y el término de tu turno
        </p>
      </div>

      {!urgenciaId ? (
        <div style={{
          padding: 40, textAlign: 'center', color: colors.textSecondary,
          background: colors.surface, borderRadius: 16, border: `1px solid ${colors.border}`,
        }}>
          No tienes una urgencia asignada. Contacta a tu jefe de turno o administrador.
        </div>
      ) : isLoading ? (
        <p style={{ color: colors.textSecondary }}>Cargando...</p>
      ) : (
        <div style={{
          background: colors.surface, borderRadius: 16, border: `1px solid ${colors.border}`,
          padding: 32, maxWidth: 420,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <span style={{
              width: 10, height: 10, borderRadius: '50%',
              background: miTurno ? colors.saturation.disponible : colors.textDisabled,
            }} />
            <span style={{ fontSize: 14, fontWeight: 600, color: colors.textPrimary }}>
              {miTurno ? 'En turno' : 'Fuera de turno'}
            </span>
          </div>

          {miTurno ? (
            <>
              <p style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 24 }}>
                Iniciaste tu turno a las{' '}
                <strong style={{ color: colors.textPrimary }}>
                  {new Date(miTurno.horaInicioTurno).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })}
                </strong>
              </p>
              <button
                onClick={handleFinalizar}
                disabled={finalizar.isPending}
                style={{
                  width: '100%', padding: '12px', background: colors.saturation.saturada, color: colors.white,
                  border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: 600,
                  opacity: finalizar.isPending ? 0.6 : 1,
                }}
              >
                {finalizar.isPending ? 'Finalizando...' : 'Finalizar turno'}
              </button>
            </>
          ) : (
            <>
              <p style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 24 }}>
                Marca el inicio de tu turno para que quede registrada la hora.
              </p>
              <button
                onClick={handleIniciar}
                disabled={iniciar.isPending}
                style={{
                  width: '100%', padding: '12px', background: colors.saturation.disponible, color: colors.white,
                  border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: 600,
                  opacity: iniciar.isPending ? 0.6 : 1,
                }}
              >
                {iniciar.isPending ? 'Iniciando...' : 'Iniciar turno'}
              </button>
            </>
          )}

          {error && (
            <p style={{ fontSize: 13, color: colors.saturation.colapsada, marginTop: 16, marginBottom: 0 }}>{error}</p>
          )}
        </div>
      )}
    </div>
  );
}

// Vista de gestión para jefe de turno / admin hospital / admin sistema.
function GestionPersonal() {
  const user = authStore.getUser();
  const isRestricted = user?.rol !== 'admin_sistema';
  const { data: urgencias } = useUrgencias();
  const [urgenciaId, setUrgenciaId] = useState(isRestricted ? (user?.urgenciaAsignada ?? '') : '');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ personalId: '', nombre: '', rol: 'medico' as typeof ROL_PERSONAL[number] });
  const [formError, setFormError] = useState<string | null>(null);
  const [showHistorial, setShowHistorial] = useState(false);

  const { data: activos, isLoading: loadingActivos } = usePersonalActivos(urgenciaId || null);
  const { data: historial } = usePersonalHistorial(showHistorial ? urgenciaId || null : null);
  const iniciar = useIniciarTurno();
  const finalizar = useFinalizarTurno();

  const puedeIniciarPropio = user?.rol === 'jefe_turno' || user?.rol === 'admin_hospital';
  const yaEnTurnoPropio = activos?.personal.some((p) => p.personalId === user?.id) ?? false;
  const [errorPropio, setErrorPropio] = useState<string | null>(null);

  async function handleIniciar(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    if (!urgenciaId) return;
    try {
      await iniciar.mutateAsync({ urgenciaId, ...form });
      setShowForm(false);
      setForm({ personalId: '', nombre: '', rol: 'medico' });
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Error al iniciar turno');
    }
  }

  async function handleIniciarPropio() {
    if (!urgenciaId || !user) return;
    setErrorPropio(null);
    try {
      await iniciar.mutateAsync({
        urgenciaId, personalId: user.id, nombre: user.nombre,
        rol: user.rol as 'jefe_turno' | 'admin_hospital',
      });
    } catch (err: unknown) {
      setErrorPropio(err instanceof Error ? err.message : 'Error al iniciar tu turno');
    }
  }

  async function handleFinalizar(personalId: string) {
    if (!urgenciaId) return;
    await finalizar.mutateAsync({ urgenciaId, personalId });
  }

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: colors.textPrimary }}>Turnos de personal</h1>
        <p style={{ fontSize: 13, color: colors.textSecondary, marginTop: 4 }}>
          Gestiona entradas y salidas del personal médico
        </p>
      </div>

      <div style={{ marginBottom: 20, display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
        {!isRestricted && (
          <select
            value={urgenciaId}
            onChange={(e) => { setUrgenciaId(e.target.value); setShowHistorial(false); }}
            style={{
              padding: '10px 16px', borderRadius: 10, border: `1px solid ${colors.border}`,
              fontSize: 14, color: colors.textPrimary, background: colors.surface, minWidth: 280,
            }}
          >
            <option value="">— Seleccionar urgencia —</option>
            {urgencias?.map((u) => (
              <option key={u._id} value={u._id}>{u.nombre} ({u.comuna})</option>
            ))}
          </select>
        )}

        {urgenciaId && (
          <>
            <button
              onClick={() => setShowForm(true)}
              style={{
                padding: '10px 20px', background: colors.saturation.disponible, color: colors.white,
                border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: 600,
              }}
            >
              + Iniciar turno
            </button>
            {puedeIniciarPropio && !yaEnTurnoPropio && (
              <button
                onClick={handleIniciarPropio}
                disabled={iniciar.isPending}
                style={{
                  padding: '10px 20px', background: 'transparent', color: colors.saturation.disponible,
                  border: `1px solid ${colors.saturation.disponible}`, borderRadius: 10, cursor: 'pointer',
                  fontSize: 14, fontWeight: 600, opacity: iniciar.isPending ? 0.6 : 1,
                }}
              >
                {iniciar.isPending ? 'Iniciando...' : 'Iniciar mi turno'}
              </button>
            )}
            <button
              onClick={() => setShowHistorial(!showHistorial)}
              style={{
                padding: '10px 20px', background: 'transparent', color: colors.primary,
                border: `1px solid ${colors.primary}`, borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: 600,
              }}
            >
              {showHistorial ? 'Ocultar historial' : 'Ver historial (30 días)'}
            </button>
          </>
        )}
      </div>

      {errorPropio && (
        <p style={{ fontSize: 13, color: colors.saturation.colapsada, marginTop: -12, marginBottom: 16 }}>
          {errorPropio}
        </p>
      )}

      {showForm && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
        }}>
          <div style={{
            background: colors.surface, borderRadius: 16, padding: 32, width: 400,
            border: `1px solid ${colors.border}`,
          }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: colors.textPrimary, marginBottom: 24 }}>
              Iniciar turno
            </h2>
            <form onSubmit={handleIniciar} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, display: 'block', marginBottom: 6 }}>
                  ID del personal
                </label>
                <input
                  value={form.personalId}
                  onChange={(e) => setForm({ ...form, personalId: e.target.value })}
                  placeholder="Ej: MED-001"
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
                  Nombre
                </label>
                <input
                  value={form.nombre}
                  onChange={(e) => setForm({ ...form, nombre: e.target.value })}
                  placeholder="Ej: Dr. Juan Pérez"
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
                  Rol
                </label>
                <select
                  value={form.rol}
                  onChange={(e) => setForm({ ...form, rol: e.target.value as typeof ROL_PERSONAL[number] })}
                  style={{
                    width: '100%', padding: '10px 12px', borderRadius: 8, fontSize: 14,
                    border: `1px solid ${colors.border}`, background: colors.background,
                    color: colors.textPrimary, boxSizing: 'border-box',
                  }}
                >
                  {ROL_PERSONAL.map((r) => (
                    <option key={r} value={r}>{ROL_LABELS[r]}</option>
                  ))}
                </select>
              </div>
              {formError && (
                <p style={{ fontSize: 13, color: colors.saturation.colapsada, margin: 0 }}>{formError}</p>
              )}
              <div style={{ display: 'flex', gap: 12 }}>
                <button
                  type="submit"
                  disabled={iniciar.isPending}
                  style={{
                    flex: 1, padding: '12px', background: colors.saturation.disponible, color: colors.white,
                    border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: 600,
                    opacity: iniciar.isPending ? 0.6 : 1,
                  }}
                >
                  {iniciar.isPending ? 'Iniciando...' : 'Iniciar turno'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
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

      {urgenciaId && (
        <>
          <div style={{ background: colors.surface, borderRadius: 16, border: `1px solid ${colors.border}`, overflow: 'hidden', marginBottom: 20 }}>
            <div style={{ padding: '14px 20px', borderBottom: `1px solid ${colors.border}`, display: 'flex', justifyContent: 'space-between' }}>
              <h2 style={{ fontSize: 16, fontWeight: 600, color: colors.textPrimary, margin: 0 }}>
                Personal en turno activo
              </h2>
              {activos && (
                <span style={{ fontSize: 13, fontWeight: 600, color: colors.saturation.disponible }}>
                  {activos.totalActivos} activo{activos.totalActivos !== 1 ? 's' : ''}
                </span>
              )}
            </div>
            {loadingActivos ? (
              <div style={{ padding: 24, color: colors.textSecondary, fontSize: 14 }}>Cargando...</div>
            ) : !activos || activos.personal.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center', color: colors.textSecondary, fontSize: 14 }}>
                No hay personal en turno activo
              </div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: colors.background }}>
                    {['ID', 'Nombre', 'Rol', 'Inicio turno', 'Acción'].map((h) => (
                      <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: colors.textSecondary }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {activos.personal.map((p) => (
                    <tr key={p.personalId} style={{ borderTop: `1px solid ${colors.border}` }}>
                      <td style={{ padding: '12px 16px', fontSize: 13, color: colors.textSecondary, fontFamily: 'monospace' }}>{p.personalId}</td>
                      <td style={{ padding: '12px 16px', fontSize: 14, fontWeight: 600, color: colors.textPrimary }}>{p.nombre}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{
                          padding: '3px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600,
                          background: `${colors.primary}15`, color: colors.primary,
                        }}>
                          {ROL_LABELS[p.rol] ?? p.rol}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: 13, color: colors.textSecondary }}>
                        {new Date(p.horaInicioTurno).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td style={{ padding: '12px 16px' }}>
                        <button
                          onClick={() => handleFinalizar(p.personalId)}
                          disabled={finalizar.isPending}
                          style={{
                            padding: '6px 14px', background: colors.saturation.saturada, color: colors.white,
                            border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 12, fontWeight: 600,
                            opacity: finalizar.isPending ? 0.6 : 1,
                          }}
                        >
                          Finalizar turno
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {showHistorial && historial && (
            <div style={{ background: colors.surface, borderRadius: 16, border: `1px solid ${colors.border}`, overflow: 'hidden' }}>
              <div style={{ padding: '14px 20px', borderBottom: `1px solid ${colors.border}` }}>
                <h2 style={{ fontSize: 16, fontWeight: 600, color: colors.textPrimary, margin: 0 }}>
                  Historial de turnos · {historial.periodoConsultado}
                </h2>
              </div>
              {historial.turnos.length === 0 ? (
                <div style={{ padding: 40, textAlign: 'center', color: colors.textSecondary, fontSize: 14 }}>
                  Sin turnos en los últimos 30 días
                </div>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: colors.background }}>
                      {['Nombre', 'Rol', 'Inicio', 'Fin', 'Duración'].map((h) => (
                        <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: colors.textSecondary }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {historial.turnos.map((t, i) => (
                      <tr key={i} style={{ borderTop: `1px solid ${colors.border}` }}>
                        <td style={{ padding: '12px 16px', fontSize: 14, fontWeight: 600, color: colors.textPrimary }}>{t.nombre}</td>
                        <td style={{ padding: '12px 16px' }}>
                          <span style={{ padding: '3px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600, background: `${colors.primary}15`, color: colors.primary }}>
                            {ROL_LABELS[t.rol] ?? t.rol}
                          </span>
                        </td>
                        <td style={{ padding: '12px 16px', fontSize: 13, color: colors.textSecondary }}>
                          {new Date(t.horaInicio).toLocaleString('es-CL', { dateStyle: 'short', timeStyle: 'short' })}
                        </td>
                        <td style={{ padding: '12px 16px', fontSize: 13, color: colors.textSecondary }}>
                          {t.horaFin ? new Date(t.horaFin).toLocaleString('es-CL', { dateStyle: 'short', timeStyle: 'short' }) : '—'}
                        </td>
                        <td style={{ padding: '12px 16px', fontSize: 13, color: colors.textPrimary }}>
                          {t.duracionMinutos != null ? `${t.duracionMinutos} min` : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
