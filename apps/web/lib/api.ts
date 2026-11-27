const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  country: string | null;
  role: 'ADMIN' | 'USER' | 'MANAGER';
  isEmailVerified: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  country?: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public details?: any
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function handleResponse(response: Response) {
  if (!response.ok) {
    let errorData: any;
    try {
      errorData = await response.json();
    } catch {
      throw new ApiError(
        'An error occurred',
        response.status
      );
    }
    throw new ApiError(
      errorData.message || 'An error occurred',
      response.status,
      errorData
    );
  }
  return response.json();
}

export const api = {
  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  async login(data: LoginData): Promise<AuthResponse> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  async getMe(token: string): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    return handleResponse(response);
  },

  async logout(token: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/auth/logout`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    return handleResponse(response);
  },

  async refreshToken(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> {
    const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
    });
    return handleResponse(response);
  },

  async updateProfile(token: string, data: Partial<Pick<User, 'firstName' | 'lastName' | 'phone' | 'country'>>): Promise<User> {
    const response = await fetch(`${API_BASE_URL}/users/me`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    return handleResponse(response);
  },

  async testAdminAccess(token: string): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/admin/test`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    return handleResponse(response);
  },

  /**
   * Unified login for all roles (ADMIN, USER, MANAGER)
   * Uses the shared /api/auth/login endpoint which now handles all three roles
   */
  async unifiedLogin(email: string, password: string): Promise<AuthResponse> {
    return this.login({ email, password });
  },

  /**
   * CRITICAL FIX #4: Manager API Client Methods
   * Type-safe methods for manager endpoints with consistent error handling
   */

  // Manager Profile
  async managerProfile(token: string): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/managers/self/profile`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    return handleResponse(response);
  },

  // Manager Permissions
  async managerPermissions(token: string): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/managers/self/permissions`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    return handleResponse(response);
  },

  // Manager Assigned Users
  async managerUsers(
    token: string,
    page: number = 1,
    limit: number = 20,
    search?: string
  ): Promise<any> {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });
    if (search) {
      params.append('search', search);
    }
    const response = await fetch(`${API_BASE_URL}/managers/self/assigned-users?${params}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    return handleResponse(response);
  },

  // Manager Dashboard Stats
  async managerDashboardStats(token: string): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/managers/self/dashboard/stats`, {
      headers: {
        'Authorization': `Bearer ${token}`,
      },
    });
    return handleResponse(response);
  },

  // Change Manager Password
  async changeManagerPassword(
    token: string,
    currentPassword: string,
    newPassword: string
  ): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/managers/self/change-password`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    return handleResponse(response);
  },

  // First Login Password Change
  async firstLoginPasswordChange(
    token: string,
    newPassword: string
  ): Promise<any> {
    const response = await fetch(`${API_BASE_URL}/managers/self/first-login-password-change`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ newPassword }),
    });
    return handleResponse(response);
  },
};
