const ADMIN_SESSION_STORAGE_KEY = 'royalriwaaz_admin_session_id';

export const FRONTEND_ADMIN_ID = 'Gaurav';
const FRONTEND_ADMIN_PASS = 'Gaurav@99';

export function verifyFrontendAdminLogin(inputId: string, inputPassword: string): string | null {
  const cleanId = inputId.trim();
  if (
    cleanId.toLowerCase() === FRONTEND_ADMIN_ID.toLowerCase() &&
    inputPassword === FRONTEND_ADMIN_PASS
  ) {
    return FRONTEND_ADMIN_ID;
  }
  return null;
}

export function setFrontendAdminSession(adminId: string): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(ADMIN_SESSION_STORAGE_KEY, adminId);
  } catch {
    // Ignore storage quota / priihafpfhphfpqfvate mode restriction
  }
}

export function getFrontendAdminSession(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage.getItem(ADMIN_SESSION_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function isFrontendAdminAuthenticated(): boolean {
  return Boolean(getFrontendAdminSession());
}

export function clearFrontendAdminSession(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.removeItem(ADMIN_SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage restriction
  }
}
