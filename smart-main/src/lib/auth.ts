import { api } from '@/lib/api';

export const AUTH_TOKEN_KEY = "ssc_token";

export function isAuthedClient(): boolean {
  if (typeof window === "undefined") return false;
  return Boolean(window.localStorage.getItem(AUTH_TOKEN_KEY));
}

export async function loginClient(email: string, password: string) {
  if (typeof window === "undefined") return;
  console.log('LOGIN START api.post to /auth/login', { email });
  try {
    const { data } = await api.post('/auth/login', { email, password });
    console.log('LOGIN SUCCESS, token:', data.token ? 'received' : 'missing');
    window.localStorage.setItem(AUTH_TOKEN_KEY, data.token);
  } catch (error) {
    console.error('LOGIN FAILED:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    } else if (error.request) {
      console.error('No response - network error');
    } else {
      console.error('Request setup error:', error.config);
    }
    throw error;
  }
}

export function logoutClient() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(AUTH_TOKEN_KEY);
}
