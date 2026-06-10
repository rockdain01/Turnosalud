const KEY_TOKEN = 'ts_token';
const KEY_USER = 'ts_user';

export interface AuthUser {
  id: string;
  nombre: string;
  email: string;
  rol: string;
  urgenciaAsignada: string | null;
}

export const authStore = {
  getToken: (): string | null => localStorage.getItem(KEY_TOKEN),

  getUser: (): AuthUser | null => {
    try {
      const raw = localStorage.getItem(KEY_USER);
      return raw ? (JSON.parse(raw) as AuthUser) : null;
    } catch {
      return null;
    }
  },

  setSession: (token: string, user: AuthUser) => {
    localStorage.setItem(KEY_TOKEN, token);
    localStorage.setItem(KEY_USER, JSON.stringify(user));
  },

  clear: () => {
    localStorage.removeItem(KEY_TOKEN);
    localStorage.removeItem(KEY_USER);
  },

  isAuthenticated: (): boolean => Boolean(localStorage.getItem(KEY_TOKEN)),
};
