import { useEffect, useState } from 'react';
import { colors } from '@/constants/theme';
import { useUrgencias } from '@/hooks/useUrgencias';
import { useColaPublica } from '@/hooks/useUrgencias';
import { useNavigate } from 'react-router-dom';

const ESTADO_COLOR: Record<string, string> = {
  en_espera: '#F97316',
  proximo: '#22C55E',
};

const ESTADO_LABEL: Record<string, string> = {
  en_espera: 'En espera',
  proximo: 'PRÓXIMO',
};

const TRIAGE_COLOR: Record<number, string> = {
  1: '#7C3AED',
  2: '#E53935',
  3: '#F97316',
  4: '#22C55E',
  5: '#3B82F6',
};

export function SalaEsperaPublica() {
  const navigate = useNavigate();
  const { data: urgencias, isLoading } = useUrgencias();
  const [search, setSearch] = useState('');
  const [urgenciaId, setUrgenciaId] = useState('');
  const [now, setNow] = useState(new Date());

  const { data: colaData } = useColaPublica(urgenciaId || null);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const filtered = (urgencias ?? []).filter((u) =>
    u.nombre.toLowerCase().includes(search.toLowerCase()) ||
    u.comuna.toLowerCase().includes(search.toLowerCase())
  );

  if (urgenciaId && colaData) {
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
              {colaData.urgencia.nombre} · {colaData.urgencia.comuna}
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
        <div style={{ flex: 1, padding: '32px 48px', overflowY: 'auto' }}>
          <div style={{ fontSize: 16, fontWeight: 600, color: 'rgba(255,255,255,0.5)', marginBottom: 20, textTransform: 'uppercase', letterSpacing: 2 }}>
            Cola de atención
          </div>

          {colaData.pacientesActivos.length === 0 ? (
            <div style={{ fontSize: 28, color: 'rgba(255,255,255,0.3)', textAlign: 'center', marginTop: 60 }}>
              No hay pacientes en espera
            </div>
          ) : (
            <div style={{ display: 'grid', gap: 12 }}>
              {colaData.pacientesActivos.map((p, idx) => (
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

        {/* Footer */}
        <div style={{
          padding: '16px 48px', borderTop: '1px solid rgba(255,255,255,0.1)',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.4)' }}>
            Actualización automática cada 10 segundos
          </div>
          <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.5)' }}>
            {colaData.pacientesActivos.length} en espera · Espera estimada: {colaData.urgencia.tiempoEstimado} min
          </div>
          <button
            onClick={() => setUrgenciaId('')}
            style={{
              padding: '8px 16px', background: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.6)',
              border: '1px solid rgba(255,255,255,0.2)', borderRadius: 8, cursor: 'pointer', fontSize: 13,
            }}
          >
            Cambiar urgencia
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: colors.background,
    }}>
      <div style={{
        background: colors.surface, borderRadius: 16, padding: 40, width: 480,
        border: `1px solid ${colors.border}`, boxShadow: '0 4px 24px rgba(0,0,0,0.07)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{
            width: 48, height: 48, borderRadius: 14, background: colors.primary,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 12px',
          }}>
            <span style={{ color: 'white', fontSize: 22, fontWeight: 700 }}>T</span>
          </div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: colors.textPrimary, margin: 0 }}>Sala de Espera</h1>
          <p style={{ fontSize: 13, color: colors.textSecondary, marginTop: 4 }}>Selecciona la urgencia a mostrar</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre o comuna..."
            style={{
              width: '100%', padding: '10px 12px', borderRadius: 8, fontSize: 14,
              border: `1px solid ${colors.border}`, background: colors.background,
              color: colors.textPrimary, boxSizing: 'border-box',
            }}
          />

          {isLoading ? (
            <p style={{ fontSize: 13, color: colors.textSecondary, textAlign: 'center' }}>Cargando urgencias...</p>
          ) : (
            <div style={{ maxHeight: 320, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
              {filtered.map((u) => (
                <button
                  key={u._id}
                  onClick={() => setUrgenciaId(u._id)}
                  style={{
                    padding: '12px 16px', background: colors.background, border: `1px solid ${colors.border}`,
                    borderRadius: 10, cursor: 'pointer', textAlign: 'left', width: '100%',
                  }}
                >
                  <div style={{ fontSize: 14, fontWeight: 600, color: colors.textPrimary }}>{u.nombre}</div>
                  <div style={{ fontSize: 12, color: colors.textSecondary, marginTop: 2 }}>{u.comuna}</div>
                </button>
              ))}
              {filtered.length === 0 && (
                <p style={{ fontSize: 13, color: colors.textSecondary, textAlign: 'center', padding: '12px 0' }}>
                  Sin resultados
                </p>
              )}
            </div>
          )}
        </div>

        <button
          onClick={() => navigate('/login')}
          style={{
            marginTop: 24, width: '100%', padding: '10px', background: 'transparent',
            border: `1px solid ${colors.border}`, borderRadius: 8, cursor: 'pointer',
            fontSize: 13, color: colors.textSecondary,
          }}
        >
          ← Volver al login
        </button>
      </div>
    </div>
  );
}
