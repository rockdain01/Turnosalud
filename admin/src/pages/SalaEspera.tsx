import { useEffect, useState } from 'react';
import { colors } from '@/constants/theme';
import { useUrgencias } from '@/hooks/useUrgencias';
import { useColaByUrgencia } from '@/hooks/useUrgencias';
import { API_BASE_URL } from '@/constants/api';
import { authStore } from '@/store/auth';

const ESTADO_COLOR: Record<string, string> = {
  en_espera: '#F97316',
  proximo: '#22C55E',
  atendido: '#6B7280',
  cancelado: '#6B7280',
};

const ESTADO_LABEL: Record<string, string> = {
  en_espera: 'En espera',
  proximo: 'PRÓXIMO',
  atendido: 'Atendido',
};

const TRIAGE_COLOR: Record<number, string> = {
  1: '#7C3AED',
  2: '#E53935',
  3: '#F97316',
  4: '#22C55E',
  5: '#3B82F6',
};

const QR_URL = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(API_BASE_URL)}`;

export function SalaEspera() {
  const user = authStore.getUser();
  const isRestricted = user?.rol !== 'admin_sistema';
  const { data: urgencias } = useUrgencias();
  const [urgenciaId, setUrgenciaId] = useState(isRestricted ? (user?.urgenciaAsignada ?? '') : '');
  const [fullscreen, setFullscreen] = useState(false);
  const [now, setNow] = useState(new Date());

  const { data: colaData } = useColaByUrgencia(urgenciaId || null);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const pacientesActivos = colaData?.pacientesActivos.filter(
    (p) => p.estado === 'en_espera' || p.estado === 'proximo'
  ) ?? [];

  if (fullscreen && urgenciaId) {
    const urgencia = urgencias?.find((u) => u._id === urgenciaId);
    return (
      <div style={{
        position: 'fixed', inset: 0, background: '#0a0f1e', color: 'white',
        display: 'flex', flexDirection: 'column', zIndex: 9999,
      }}>
        {/* Header */}
        <div style={{
          padding: '24px 48px', borderBottom: '1px solid rgba(255,255,255,0.1)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div>
            <div style={{ fontSize: 28, fontWeight: 800, color: colors.primary }}>TurnoSalud</div>
            <div style={{ fontSize: 18, color: 'rgba(255,255,255,0.7)', marginTop: 4 }}>
              {urgencia?.nombre}
            </div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 36, fontWeight: 700 }}>
              {now.toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' })}
            </div>
            <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.5)', marginTop: 4 }}>
              {now.toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' })}
            </div>
          </div>
        </div>

        {/* Queue */}
        <div style={{ flex: 1, display: 'flex', gap: 0, overflow: 'hidden' }}>
          <div style={{ flex: 1, padding: '32px 48px', overflowY: 'auto' }}>
            <div style={{ fontSize: 16, fontWeight: 600, color: 'rgba(255,255,255,0.5)', marginBottom: 20, textTransform: 'uppercase', letterSpacing: 2 }}>
              Cola de atención
            </div>

            {pacientesActivos.length === 0 ? (
              <div style={{ fontSize: 28, color: 'rgba(255,255,255,0.3)', textAlign: 'center', marginTop: 60 }}>
                No hay pacientes en espera
              </div>
            ) : (
              <div style={{ display: 'grid', gap: 12 }}>
                {pacientesActivos.map((p, idx) => (
                  <div
                    key={p._id}
                    style={{
                      display: 'grid', gridTemplateColumns: '60px 1fr auto auto auto',
                      alignItems: 'center', gap: 24,
                      background: p.estado === 'proximo'
                        ? 'rgba(34,197,94,0.15)'
                        : 'rgba(255,255,255,0.05)',
                      borderRadius: 12, padding: '16px 28px',
                      border: p.estado === 'proximo'
                        ? '2px solid rgba(34,197,94,0.5)'
                        : '1px solid rgba(255,255,255,0.08)',
                    }}
                  >
                    <div style={{ fontSize: 28, fontWeight: 800, color: 'rgba(255,255,255,0.3)' }}>
                      {idx + 1}
                    </div>
                    <div style={{ fontSize: 40, fontWeight: 800, letterSpacing: 8, color: 'white', fontFamily: 'monospace' }}>
                      {p.codigoAcceso}
                    </div>
                    <div style={{
                      padding: '6px 16px', borderRadius: 999,
                      background: `${TRIAGE_COLOR[p.triage]}30`,
                      color: TRIAGE_COLOR[p.triage],
                      fontSize: 18, fontWeight: 700,
                    }}>
                      T{p.triage}
                    </div>
                    <div style={{ fontSize: 28, fontWeight: 700, color: 'rgba(255,255,255,0.7)', minWidth: 80, textAlign: 'right' }}>
                      {p.tiempoEstimado} min
                    </div>
                    <div style={{
                      padding: '6px 20px', borderRadius: 999, minWidth: 120, textAlign: 'center',
                      background: `${ESTADO_COLOR[p.estado]}25`,
                      color: ESTADO_COLOR[p.estado],
                      fontSize: 16, fontWeight: 700,
                    }}>
                      {ESTADO_LABEL[p.estado] ?? p.estado}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* QR panel */}
          <div style={{
            width: 280, background: 'rgba(255,255,255,0.04)',
            borderLeft: '1px solid rgba(255,255,255,0.08)',
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            justifyContent: 'center', gap: 20, padding: 32,
          }}>
            <img
              src={QR_URL}
              alt="QR código"
              width={180}
              height={180}
              style={{ borderRadius: 12, background: 'white', padding: 8 }}
            />
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 16, fontWeight: 600, color: 'white' }}>Consulta tu turno</div>
              <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', marginTop: 6, lineHeight: 1.5 }}>
                Escanea con tu smartphone e ingresa tu código de acceso
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          padding: '16px 48px', borderTop: '1px solid rgba(255,255,255,0.1)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.4)' }}>
            Actualización automática cada 30 segundos
          </div>
          <div style={{
            display: 'flex', gap: 24, fontSize: 14, color: 'rgba(255,255,255,0.5)',
          }}>
            <span>{pacientesActivos.length} en espera</span>
            {colaData && <span>Espera estimada: {colaData.urgencia.estadoActual.tiempoEstimado} min</span>}
          </div>
          <button
            onClick={() => setFullscreen(false)}
            style={{
              padding: '8px 16px', background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.6)',
              border: '1px solid rgba(255,255,255,0.2)', borderRadius: 8, cursor: 'pointer', fontSize: 13,
            }}
          >
            Salir pantalla completa
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: colors.textPrimary }}>Pantalla sala de espera</h1>
        <p style={{ fontSize: 13, color: colors.textSecondary, marginTop: 4 }}>
          Display para TV o monitor en sala de espera. Muestra cola por número de ficha.
        </p>
      </div>

      {isRestricted && !urgenciaId && (
        <div style={{
          background: '#FFF3CD', border: '1px solid #FFC107', borderRadius: 12,
          padding: '16px 20px', color: '#856404', fontSize: 14, marginBottom: 20,
        }}>
          No tienes urgencia asignada. Contacta al administrador del sistema.
        </div>
      )}

      <div style={{
        background: colors.surface, borderRadius: 16, padding: 24, border: `1px solid ${colors.border}`,
        marginBottom: 24, display: 'flex', gap: 16, alignItems: 'flex-end', flexWrap: 'wrap',
      }}>
        {!isRestricted && (
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, display: 'block', marginBottom: 6 }}>
              Urgencia
            </label>
            <select
              value={urgenciaId}
              onChange={(e) => setUrgenciaId(e.target.value)}
              style={{
                padding: '10px 16px', borderRadius: 10, border: `1px solid ${colors.border}`,
                fontSize: 14, color: colors.textPrimary, background: colors.background, minWidth: 280,
              }}
            >
              <option value="">— Seleccionar urgencia —</option>
              {urgencias?.map((u) => (
                <option key={u._id} value={u._id}>{u.nombre} ({u.comuna})</option>
              ))}
            </select>
          </div>
        )}

        <button
          onClick={() => setFullscreen(true)}
          disabled={!urgenciaId}
          style={{
            padding: '10px 24px', background: urgenciaId ? colors.primary : colors.border,
            color: colors.white, border: 'none', borderRadius: 10,
            cursor: urgenciaId ? 'pointer' : 'not-allowed', fontSize: 14, fontWeight: 600,
          }}
        >
          Pantalla completa
        </button>
      </div>

      {urgenciaId && colaData && (
        <div style={{ background: colors.surface, borderRadius: 16, border: `1px solid ${colors.border}`, overflow: 'hidden' }}>
          <div style={{ padding: '14px 20px', borderBottom: `1px solid ${colors.border}`, display: 'flex', gap: 20 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: colors.textPrimary }}>
              En espera: {pacientesActivos.length}
            </span>
            <span style={{ fontSize: 13, color: colors.textSecondary }}>
              Tiempo estimado: {colaData.urgencia.estadoActual.tiempoEstimado} min
            </span>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: colors.background }}>
                {['#', 'Ficha', 'Triage', 'Espera', 'Estado'].map((h) => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: colors.textSecondary }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pacientesActivos.map((p, idx) => (
                <tr key={p._id} style={{
                  borderTop: `1px solid ${colors.border}`,
                  background: p.estado === 'proximo' ? `${colors.saturation.disponible}08` : 'transparent',
                }}>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: colors.textDisabled }}>{idx + 1}</td>
                  <td style={{ padding: '12px 16px', fontSize: 22, fontWeight: 800, letterSpacing: 4, color: colors.textPrimary, fontFamily: 'monospace' }}>
                    {p.codigoAcceso}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{
                      padding: '3px 12px', borderRadius: 999, fontSize: 13, fontWeight: 700,
                      background: `${TRIAGE_COLOR[p.triage]}20`, color: TRIAGE_COLOR[p.triage],
                    }}>
                      T{p.triage}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 16, fontWeight: 700, color: colors.textPrimary }}>
                    {p.tiempoEstimado} min
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{
                      padding: '4px 14px', borderRadius: 999, fontSize: 13, fontWeight: 600,
                      background: `${ESTADO_COLOR[p.estado]}20`, color: ESTADO_COLOR[p.estado],
                    }}>
                      {ESTADO_LABEL[p.estado] ?? p.estado}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {pacientesActivos.length === 0 && (
            <div style={{ padding: 40, textAlign: 'center', color: colors.textSecondary, fontSize: 14 }}>
              No hay pacientes en espera
            </div>
          )}
        </div>
      )}
    </div>
  );
}
