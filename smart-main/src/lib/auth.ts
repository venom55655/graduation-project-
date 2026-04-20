export const AUTH_TOKEN_KEY = "ssc_token";

export function isAuthedClient(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(window.localStorage.getItem(AUTH_TOKEN_KEY));
}

export async function loginClient(email: string, password: string) {
  if (typeof window === "undefined") return;
  const { data } = await api.post('/auth/login', { email, password });
  window.localStorage.setItem(AUTH_TOKEN_KEY, data.token);
}

export function logoutClient() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(AUTH_TOKEN_KEY);
}

