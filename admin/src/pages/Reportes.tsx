import { useState } from 'react';
import { colors } from '@/constants/theme';
import { useReporteHistorico } from '@/hooks/useReportes';
import { useUrgencias } from '@/hooks/useUrgencias';
import { api } from '@/services/api';
import { authStore } from '@/store/auth';

const FRANJAS = [
  { value: 'todas', label: 'Todas las franjas' },
  { value: 'manana', label: 'Mañana (08–14h)' },
  { value: 'tarde', label: 'Tarde (14–20h)' },
  { value: 'noche', label: 'Noche (20–08h)' },
];

const AGRUPACIONES = [
  { value: 'dia', label: 'Por día' },
  { value: 'semana', label: 'Por semana' },
  { value: 'mes', label: 'Por mes' },
  { value: 'franja', label: 'Por franja horaria' },
];

function toDateStr(d: Date) {
  return d.toISOString().split('T')[0];
}

const defaultHasta = toDateStr(new Date());
const defaultDesde = toDateStr(new Date(Date.now() - 30 * 86400_000));

export function Reportes() {
  const user = authStore.getUser();
  const isAdminHospital = user?.rol === 'admin_hospital';
  const { data: urgencias } = useUrgencias();
  const [urgenciaId, setUrgenciaId] = useState(isAdminHospital ? (user?.urgenciaAsignada ?? '') : '');
  const [fechaDesde, setFechaDesde] = useState(defaultDesde);
  const [fechaHasta, setFechaHasta] = useState(defaultHasta);
  const [franja, setFranja] = useState('todas');
  const [agrupar, setAgrupar] = useState('dia');
  const [submitted, setSubmitted] = useState(false);

  const filtros = submitted
    ? { urgenciaId: urgenciaId || undefined, fechaDesde, fechaHasta, franjaHoraria: franja, agruparPor: agrupar }
    : null;

  const { data, isLoading, error } = useReporteHistorico(filtros);

  async function handleExport(formato: 'csv' | 'pdf') {
    const blob = await api.reportes.getExport({
      urgenciaId: urgenciaId || undefined,
      fechaDesde,
      fechaHasta,
      franjaHoraria: franja,
      formato,
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reporte-historico.${formato}`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: colors.textPrimary }}>Reportes históricos</h1>
        <p style={{ fontSize: 13, color: colors.textSecondary, marginTop: 4 }}>
          Demanda por urgencia y franja horaria
        </p>
      </div>

      <div style={{
        background: colors.surface, borderRadius: 16, padding: 24, border: `1px solid ${colors.border}`,
        marginBottom: 24, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16,
      }}>
        <div>
          <label style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, display: 'block', marginBottom: 6 }}>
            Urgencia
          </label>
          {isAdminHospital ? (
            <p style={{ fontSize: 14, color: colors.textPrimary, margin: 0, padding: '9px 12px', background: colors.background, borderRadius: 8, border: `1px solid ${colors.border}` }}>
              {urgencias?.find((u) => u._id === user?.urgenciaAsignada)?.nombre ?? 'Tu urgencia asignada'}
            </p>
          ) : (
            <select
              value={urgenciaId}
              onChange={(e) => setUrgenciaId(e.target.value)}
              style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: `1px solid ${colors.border}`, fontSize: 14, color: colors.textPrimary, background: colors.background }}
            >
              <option value="">Todas las urgencias</option>
              {urgencias?.map((u) => (
                <option key={u._id} value={u._id}>{u.nombre}</option>
              ))}
            </select>
          )}
        </div>

        <div>
          <label style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, display: 'block', marginBottom: 6 }}>
            Desde
          </label>
          <input
            type="date"
            value={fechaDesde}
            onChange={(e) => setFechaDesde(e.target.value)}
            style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: `1px solid ${colors.border}`, fontSize: 14, color: colors.textPrimary, background: colors.background, boxSizing: 'border-box' }}
          />
        </div>

        <div>
          <label style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, display: 'block', marginBottom: 6 }}>
            Hasta
          </label>
          <input
            type="date"
            value={fechaHasta}
            onChange={(e) => setFechaHasta(e.target.value)}
            style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: `1px solid ${colors.border}`, fontSize: 14, color: colors.textPrimary, background: colors.background, boxSizing: 'border-box' }}
          />
        </div>

        <div>
          <label style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, display: 'block', marginBottom: 6 }}>
            Franja horaria
          </label>
          <select
            value={franja}
            onChange={(e) => setFranja(e.target.value)}
            style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: `1px solid ${colors.border}`, fontSize: 14, color: colors.textPrimary, background: colors.background }}
          >
            {FRANJAS.map((f) => (
              <option key={f.value} value={f.value}>{f.label}</option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, display: 'block', marginBottom: 6 }}>
            Agrupar por
          </label>
          <select
            value={agrupar}
            onChange={(e) => setAgrupar(e.target.value)}
            style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: `1px solid ${colors.border}`, fontSize: 14, color: colors.textPrimary, background: colors.background }}
          >
            {AGRUPACIONES.map((a) => (
              <option key={a.value} value={a.value}>{a.label}</option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10 }}>
          <button
            onClick={() => setSubmitted(true)}
            style={{
              flex: 1, padding: '10px 20px', background: colors.primary, color: colors.white,
              border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: 600,
            }}
          >
            Generar reporte
          </button>
        </div>
      </div>

      {submitted && data && (
        <div style={{ display: 'flex', gap: 10, marginBottom: 16, justifyContent: 'flex-end' }}>
          <button
            onClick={() => handleExport('csv')}
            style={{
              padding: '8px 18px', background: colors.saturation.disponible, color: colors.white,
              border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 13, fontWeight: 600,
            }}
          >
            Exportar CSV
          </button>
          <button
            onClick={() => handleExport('pdf')}
            style={{
              padding: '8px 18px', background: colors.primary, color: colors.white,
              border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 13, fontWeight: 600,
            }}
          >
            Exportar PDF
          </button>
        </div>
      )}

      {isLoading && <p style={{ color: colors.textSecondary }}>Generando reporte...</p>}

      {error && (
        <p style={{ color: colors.saturation.colapsada, fontSize: 13 }}>
          Error al generar reporte. Verifica que tienes permisos para esta sección.
        </p>
      )}

      {submitted && data && (
        <div style={{ background: colors.surface, borderRadius: 16, border: `1px solid ${colors.border}`, overflow: 'hidden' }}>
          <div style={{ padding: '14px 20px', borderBottom: `1px solid ${colors.border}` }}>
            <span style={{ fontSize: 14, fontWeight: 600, color: colors.textPrimary }}>
              {data.datos.length} registros encontrados
            </span>
          </div>
          {data.datos.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: colors.textSecondary, fontSize: 14 }}>
              Sin datos para el período seleccionado
            </div>
          ) : (
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: colors.background }}>
                  {['Período', 'Urgencia', 'Pacientes atendidos', 'Tiempo promedio espera', 'Prom. pac./día', 'Nivel ocupación'].map((h) => (
                    <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: colors.textSecondary }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.datos.map((row, i) => (
                  <tr key={i} style={{ borderTop: `1px solid ${colors.border}` }}>
                    <td style={{ padding: '12px 16px', fontSize: 13, color: colors.textSecondary }}>{row.periodo}</td>
                    <td style={{ padding: '12px 16px', fontSize: 13, fontWeight: 600, color: colors.textPrimary }}>{row.urgencia || '—'}</td>
                    <td style={{ padding: '12px 16px', fontSize: 14, fontWeight: 700, color: colors.textPrimary }}>{row.pacientesAtendidos}</td>
                    <td style={{ padding: '12px 16px', fontSize: 14, color: colors.textPrimary }}>{row.tiempoPromedioEspera} min</td>
                    <td style={{ padding: '12px 16px', fontSize: 14, color: colors.textPrimary }}>
                      {row.promedioDiario} pac/día
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div style={{ flex: 1, height: 6, background: colors.border, borderRadius: 3, maxWidth: 80 }}>
                          <div style={{
                            height: '100%', borderRadius: 3,
                            width: `${Math.min(row.nivelOcupacion * 100, 100)}%`,
                            background: row.nivelOcupacion > 0.8 ? colors.saturation.colapsada
                              : row.nivelOcupacion > 0.5 ? colors.saturation.saturada
                              : colors.saturation.disponible,
                          }} />
                        </div>
                        <span style={{ fontSize: 12, color: colors.textSecondary }}>
                          {Math.round(row.nivelOcupacion * 100)}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
