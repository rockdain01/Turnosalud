import { useState } from 'react';
import { colors } from '@/constants/theme';
import { authStore } from '@/store/auth';
import { useBorrarUsuario, useCrearUsuario, useDesactivarUsuario, useEditarUsuario, useUsuarios } from '@/hooks/useUsuarios';
import { useUrgencias } from '@/hooks/useUrgencias';
import type { CrearUsuarioPayload, Usuario } from '@/types';

const ROL_LABELS: Record<string, string> = {
  paciente: 'Paciente',
  personal_medico: 'Personal médico',
  jefe_turno: 'Jefe de turno',
  admin_hospital: 'Admin hospital',
};

const ROLES = ['paciente', 'personal_medico', 'jefe_turno', 'admin_hospital'] as const;

const EMPTY_FORM: CrearUsuarioPayload = {
  nombre: '',
  email: '',
  password: '',
  rol: 'personal_medico',
  urgenciaAsignada: null,
};

export function Usuarios() {
  const user = authStore.getUser();
  const { data: usuarios, isLoading, error } = useUsuarios();
  const { data: urgencias } = useUrgencias();
  const crear = useCrearUsuario();
  const editar = useEditarUsuario();
  const desactivar = useDesactivarUsuario();
  const borrar = useBorrarUsuario();

  const isAdminSistema = user?.rol === 'admin_sistema';
  const isAdminHospital = user?.rol === 'admin_hospital';

  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<Usuario | null>(null);
  const [form, setForm] = useState<CrearUsuarioPayload>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDesactivar, setConfirmDesactivar] = useState<string | null>(null);
  const [confirmBorrar, setConfirmBorrar] = useState<string | null>(null);

  function openCreate() {
    setEditTarget(null);
    setForm({
      ...EMPTY_FORM,
      urgenciaAsignada: isAdminHospital ? (user?.urgenciaAsignada ?? null) : null,
    });
    setFormError(null);
    setShowForm(true);
  }

  function openEdit(u: Usuario) {
    setEditTarget(u);
    setForm({
      nombre: u.nombre,
      email: u.email,
      password: '',
      rol: u.rol,
      urgenciaAsignada: isAdminHospital
        ? (user?.urgenciaAsignada ?? null)
        : (u.urgenciaAsignada?._id ?? null),
    });
    setFormError(null);
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    try {
      if (editTarget) {
        const payload: Partial<CrearUsuarioPayload & { activo: boolean }> = {
          nombre: form.nombre,
          email: form.email,
          rol: form.rol,
          urgenciaAsignada: form.urgenciaAsignada,
        };
        if (form.password) payload.password = form.password;
        await editar.mutateAsync({ id: editTarget._id, payload });
      } else {
        await crear.mutateAsync(form);
      }
      setShowForm(false);
      setEditTarget(null);
      setForm(EMPTY_FORM);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Error al guardar usuario');
    }
  }

  if (error) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: colors.saturation.colapsada }}>
        No autorizado. El token puede haber expirado. Recarga la página y vuelve a iniciar sesión.
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: colors.textPrimary }}>Usuarios</h1>
          <p style={{ fontSize: 13, color: colors.textSecondary, marginTop: 4 }}>
            Sesión: <strong>{user?.nombre}</strong> · {ROL_LABELS[user?.rol ?? ''] ?? user?.rol}
          </p>
        </div>
        <button
          onClick={openCreate}
          style={{
            padding: '10px 20px', background: colors.primary, color: colors.white,
            border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: 600,
          }}
        >
          + Nuevo usuario
        </button>
      </div>

      {showForm && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
        }}>
          <div style={{
            background: colors.surface, borderRadius: 16, padding: 32, width: 440,
            border: `1px solid ${colors.border}`, maxHeight: '90vh', overflowY: 'auto',
          }}>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: colors.textPrimary, marginBottom: 24 }}>
              {editTarget ? 'Editar usuario' : 'Nuevo usuario'}
            </h2>
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {(['nombre', 'email'] as const).map((field) => (
                <div key={field}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, display: 'block', marginBottom: 6, textTransform: 'capitalize' }}>
                    {field}
                  </label>
                  <input
                    type={field === 'email' ? 'email' : 'text'}
                    value={form[field]}
                    onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                    required={!editTarget}
                    style={{
                      width: '100%', padding: '10px 12px', borderRadius: 8, fontSize: 14,
                      border: `1px solid ${colors.border}`, background: colors.background,
                      color: colors.textPrimary, boxSizing: 'border-box',
                    }}
                  />
                </div>
              ))}

              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, display: 'block', marginBottom: 6 }}>
                  {editTarget ? 'Nueva contraseña (dejar vacío para no cambiar)' : 'Contraseña'}
                </label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required={!editTarget}
                  minLength={6}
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
                  onChange={(e) => setForm({ ...form, rol: e.target.value })}
                  style={{
                    width: '100%', padding: '10px 12px', borderRadius: 8, fontSize: 14,
                    border: `1px solid ${colors.border}`, background: colors.background,
                    color: colors.textPrimary, boxSizing: 'border-box',
                  }}
                >
                  {ROLES.map((r) => (
                    <option key={r} value={r}>{ROL_LABELS[r]}</option>
                  ))}
                </select>
              </div>

              {(form.rol === 'personal_medico' || form.rol === 'jefe_turno' || form.rol === 'admin_hospital') && (
                isAdminHospital ? (
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, display: 'block', marginBottom: 6 }}>
                      Urgencia asignada
                    </label>
                    <p style={{ fontSize: 13, color: colors.textPrimary, margin: 0, padding: '10px 12px', background: colors.background, borderRadius: 8, border: `1px solid ${colors.border}` }}>
                      {urgencias?.find((u) => u._id === user?.urgenciaAsignada)?.nombre ?? 'Tu urgencia asignada'}
                    </p>
                  </div>
                ) : (
                  <div>
                    <label style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, display: 'block', marginBottom: 6 }}>
                      Urgencia asignada
                    </label>
                    <select
                      value={form.urgenciaAsignada ?? ''}
                      onChange={(e) => setForm({ ...form, urgenciaAsignada: e.target.value || null })}
                      style={{
                        width: '100%', padding: '10px 12px', borderRadius: 8, fontSize: 14,
                        border: `1px solid ${colors.border}`, background: colors.background,
                        color: colors.textPrimary, boxSizing: 'border-box',
                      }}
                    >
                      <option value="">Sin asignar</option>
                      {urgencias?.map((u) => (
                        <option key={u._id} value={u._id}>{u.nombre} ({u.comuna})</option>
                      ))}
                    </select>
                  </div>
                )
              )}

              {formError && (
                <p style={{ fontSize: 13, color: colors.saturation.colapsada, margin: 0 }}>{formError}</p>
              )}

              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <button
                  type="submit"
                  disabled={crear.isPending || editar.isPending}
                  style={{
                    flex: 1, padding: '12px', background: colors.primary, color: colors.white,
                    border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: 600,
                    opacity: (crear.isPending || editar.isPending) ? 0.6 : 1,
                  }}
                >
                  {crear.isPending || editar.isPending ? 'Guardando...' : 'Guardar'}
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

      {isLoading ? (
        <p style={{ color: colors.textSecondary }}>Cargando usuarios...</p>
      ) : (
        <div style={{ background: colors.surface, borderRadius: 16, border: `1px solid ${colors.border}`, overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: colors.background }}>
                {['Nombre', 'Email', 'Rol', 'Urgencia asignada', 'Estado', 'Acciones'].map((h) => (
                  <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: colors.textSecondary }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {usuarios?.map((u) => (
                <tr key={u._id} style={{ borderTop: `1px solid ${colors.border}`, opacity: u.activo ? 1 : 0.5 }}>
                  <td style={{ padding: '12px 16px', fontSize: 14, fontWeight: 600, color: colors.textPrimary }}>{u.nombre}</td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: colors.textSecondary }}>{u.email}</td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{
                      padding: '3px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600,
                      background: `${colors.primary}15`, color: colors.primary,
                    }}>
                      {ROL_LABELS[u.rol] ?? u.rol}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', fontSize: 13, color: colors.textSecondary }}>
                    {u.urgenciaAsignada?.nombre ?? '—'}
                  </td>
                  <td style={{ padding: '12px 16px' }}>
                    <span style={{
                      padding: '3px 10px', borderRadius: 999, fontSize: 12, fontWeight: 600,
                      background: u.activo ? `${colors.saturation.disponible}20` : `${colors.border}`,
                      color: u.activo ? colors.saturation.disponible : colors.textDisabled,
                    }}>
                      {u.activo ? 'Activo' : 'Inactivo'}
                    </span>
                  </td>
                  <td style={{ padding: '12px 16px', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      onClick={() => openEdit(u)}
                      style={{
                        padding: '6px 14px', background: 'transparent', color: colors.primary,
                        border: `1px solid ${colors.primary}`, borderRadius: 6, cursor: 'pointer',
                        fontSize: 12, fontWeight: 600,
                      }}
                    >
                      Editar
                    </button>
                    {u.activo && (
                      confirmDesactivar === u._id ? (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            onClick={async () => {
                              await desactivar.mutateAsync(u._id);
                              setConfirmDesactivar(null);
                            }}
                            style={{
                              padding: '6px 12px', background: colors.saturation.colapsada, color: colors.white,
                              border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 12, fontWeight: 600,
                            }}
                          >
                            Confirmar
                          </button>
                          <button
                            onClick={() => setConfirmDesactivar(null)}
                            style={{
                              padding: '6px 10px', background: 'transparent', color: colors.textSecondary,
                              border: `1px solid ${colors.border}`, borderRadius: 6, cursor: 'pointer', fontSize: 12,
                            }}
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDesactivar(u._id)}
                          style={{
                            padding: '6px 14px', background: 'transparent', color: colors.textSecondary,
                            border: `1px solid ${colors.border}`, borderRadius: 6, cursor: 'pointer', fontSize: 12,
                          }}
                        >
                          Desactivar
                        </button>
                      )
                    )}
                    {(isAdminSistema || isAdminHospital) && (
                      confirmBorrar === u._id ? (
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button
                            onClick={async () => {
                              await borrar.mutateAsync(u._id);
                              setConfirmBorrar(null);
                            }}
                            style={{
                              padding: '6px 12px', background: '#7C3AED', color: colors.white,
                              border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 12, fontWeight: 600,
                            }}
                          >
                            Borrar definitivo
                          </button>
                          <button
                            onClick={() => setConfirmBorrar(null)}
                            style={{
                              padding: '6px 10px', background: 'transparent', color: colors.textSecondary,
                              border: `1px solid ${colors.border}`, borderRadius: 6, cursor: 'pointer', fontSize: 12,
                            }}
                          >
                            No
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmBorrar(u._id)}
                          style={{
                            padding: '6px 14px', background: 'transparent', color: '#7C3AED',
                            border: '1px solid #7C3AED', borderRadius: 6, cursor: 'pointer', fontSize: 12, fontWeight: 600,
                          }}
                        >
                          Borrar
                        </button>
                      )
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {(!usuarios || usuarios.length === 0) && (
            <div style={{ padding: 40, textAlign: 'center', color: colors.textSecondary, fontSize: 14 }}>
              No hay usuarios registrados
            </div>
          )}
        </div>
      )}
    </div>
  );
}
