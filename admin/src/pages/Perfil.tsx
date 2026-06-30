import { useState } from 'react';
import { colors } from '@/constants/theme';
import { usePerfil, useCambiarPassword } from '@/hooks/useUsuarios';

const ROL_LABELS: Record<string, string> = {
  paciente: 'Paciente',
  personal_medico: 'Personal médico',
  jefe_turno: 'Jefe de turno',
  admin_hospital: 'Admin hospital',
  admin_sistema: 'Admin sistema',
};

const EMPTY_FORM = { passwordActual: '', passwordNueva: '', passwordConfirmar: '' };

export function Perfil() {
  const { data: usuario, isLoading, error } = usePerfil();
  const cambiarPassword = useCambiarPassword();

  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSuccess(false);

    if (form.passwordNueva.length < 6) {
      setFormError('La nueva contraseña debe tener al menos 6 caracteres.');
      return;
    }
    if (form.passwordNueva !== form.passwordConfirmar) {
      setFormError('Las contraseñas nuevas no coinciden.');
      return;
    }

    try {
      await cambiarPassword.mutateAsync({
        passwordActual: form.passwordActual,
        passwordNueva: form.passwordNueva,
      });
      setForm(EMPTY_FORM);
      setSuccess(true);
    } catch (err: unknown) {
      setFormError(err instanceof Error ? err.message : 'Error al cambiar la contraseña');
    }
  }

  if (isLoading) {
    return <p style={{ color: colors.textSecondary }}>Cargando perfil...</p>;
  }

  if (error || !usuario) {
    return (
      <div style={{ padding: 40, textAlign: 'center', color: colors.saturation.colapsada }}>
        No se pudo cargar tu perfil. Vuelve a iniciar sesión.
      </div>
    );
  }

  return (
    <div>
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 24, fontWeight: 700, color: colors.textPrimary }}>Mi perfil</h1>
        <p style={{ fontSize: 13, color: colors.textSecondary, marginTop: 4 }}>
          Tus datos de cuenta y la opción de cambiar tu contraseña
        </p>
      </div>

      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
        <div style={{
          background: colors.surface, borderRadius: 16, border: `1px solid ${colors.border}`,
          padding: 28, width: 360,
        }}>
          <h2 style={{ fontSize: 16, fontWeight: 600, color: colors.textPrimary, marginBottom: 20 }}>
            Datos de la cuenta
          </h2>

          {([
            ['Nombre', usuario.nombre],
            ['Email', usuario.email],
            ['Rol', ROL_LABELS[usuario.rol] ?? usuario.rol],
            ['Urgencia asignada', usuario.urgenciaAsignada?.nombre ?? '—'],
            ['Estado', usuario.activo ? 'Activo' : 'Inactivo'],
          ] as const).map(([label, value]) => (
            <div key={label} style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, marginBottom: 4 }}>
                {label}
              </div>
              <div style={{ fontSize: 14, color: colors.textPrimary }}>{value}</div>
            </div>
          ))}
        </div>

        <div style={{
          background: colors.surface, borderRadius: 16, border: `1px solid ${colors.border}`,
          padding: 28, width: 360,
        }}>
          <h2 style={{ fontSize: 16, fontWeight: 600, color: colors.textPrimary, marginBottom: 20 }}>
            Cambiar contraseña
          </h2>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ fontSize: 12, fontWeight: 600, color: colors.textSecondary, display: 'block', marginBottom: 6 }}>
                Contraseña actual
              </label>
              <input
                type="password"
                value={form.passwordActual}
                onChange={(e) => setForm({ ...form, passwordActual: e.target.value })}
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
                Nueva contraseña
              </label>
              <input
                type="password"
                value={form.passwordNueva}
                onChange={(e) => setForm({ ...form, passwordNueva: e.target.value })}
                required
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
                Confirmar nueva contraseña
              </label>
              <input
                type="password"
                value={form.passwordConfirmar}
                onChange={(e) => setForm({ ...form, passwordConfirmar: e.target.value })}
                required
                minLength={6}
                style={{
                  width: '100%', padding: '10px 12px', borderRadius: 8, fontSize: 14,
                  border: `1px solid ${colors.border}`, background: colors.background,
                  color: colors.textPrimary, boxSizing: 'border-box',
                }}
              />
            </div>

            {formError && (
              <p style={{ fontSize: 13, color: colors.saturation.colapsada, margin: 0 }}>{formError}</p>
            )}
            {success && (
              <p style={{ fontSize: 13, color: colors.saturation.disponible, margin: 0 }}>
                Contraseña actualizada correctamente.
              </p>
            )}

            <button
              type="submit"
              disabled={cambiarPassword.isPending}
              style={{
                padding: '12px', background: colors.primary, color: colors.white,
                border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: 600,
                opacity: cambiarPassword.isPending ? 0.6 : 1,
              }}
            >
              {cambiarPassword.isPending ? 'Guardando...' : 'Cambiar contraseña'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
