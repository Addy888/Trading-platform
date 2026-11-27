export function getAuthHeader(): HeadersInit {
  const token = localStorage.getItem('accessToken');
  return {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
  };
}

export function getUser() {
  const userStr = localStorage.getItem('user');
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
}

export function isManagerLoggedIn(): boolean {
  const user = getUser();
  return user?.role === 'MANAGER';
}

export function isUserLoggedIn(): boolean {
  const user = getUser();
  return user?.role === 'USER';
}

export function isAdminLoggedIn(): boolean {
  const user = getUser();
  return user?.role === 'ADMIN' || user?.role === 'SUPER_ADMIN';
}

export function logout() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
  localStorage.removeItem('user');
}
