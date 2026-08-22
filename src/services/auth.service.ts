import { api, JWT_STORAGE_KEY } from './api';
import { SignupData, LoginData, AuthResponse } from '../types';
import axios from 'axios';

/**
 * Authentication Service
 * Centralizes all authentication & JWT session management.
 * Communicates with backend endpoints (/api/v1/auth/signup, /api/v1/auth/login, /api/v1/auth/me)
 * Prepared for Supabase PostgreSQL backend integration.
 */
class AuthService {
  /**
   * Register a new user and vehicle in the system.
   * POST /api/v1/auth/signup
   */
  public async signup(data: SignupData): Promise<AuthResponse> {
    try {
      const payload = {
        fullName: data.fullName.trim(),
        email: data.email.trim().toLowerCase(),
        phoneNumber: data.phoneNumber.trim(),
        password: data.password,
        vehicleNumber: data.vehicleNumber.trim().toUpperCase(),
        vehicleType: data.vehicleType.trim(),
        vehicleModel: data.vehicleModel.trim(),
        vehicleColor: data.vehicleColor.trim(),
      };

      const response = await api.post<AuthResponse>('/auth/signup', payload);
      return response.data;
    } catch (error: any) {
      this.handleAuthError(error);
      throw error;
    }
  }

  /**
   * Authenticate an existing user with email and password.
   * POST /api/v1/auth/login
   * Stores ONLY the JWT token upon successful authentication.
   */
  public async login(credentials: LoginData): Promise<AuthResponse> {
    try {
      const payload = {
        email: credentials.email.trim().toLowerCase(),
        password: credentials.password,
      };

      const response = await api.post<AuthResponse>('/auth/login', payload);
      const data = response.data;

      if (data.token) {
        this.setToken(data.token);
      }

      return data;
    } catch (error: any) {
      this.handleAuthError(error);
      throw error;
    }
  }

  /**
   * Verify current JWT session and fetch user role from backend.
   * GET /api/v1/auth/me
   */
  public async getProfile(): Promise<AuthResponse> {
    try {
      const token = this.getToken();
      if (!token) {
        throw new Error('No authentication token found');
      }

      const response = await api.get<AuthResponse>('/auth/me');
      return response.data;
    } catch (error: any) {
      this.removeToken();
      this.handleAuthError(error);
      throw error;
    }
  }

  /**
   * Sign out and clear stored JWT token.
   */
  public logout(): void {
    this.removeToken();
  }

  /**
   * Get JWT token from secure local storage.
   */
  public getToken(): string | null {
    try {
      return localStorage.getItem(JWT_STORAGE_KEY);
    } catch (e) {
      return null;
    }
  }

  /**
   * Save JWT token to secure local storage.
   */
  public setToken(token: string): void {
    try {
      localStorage.setItem(JWT_STORAGE_KEY, token);
    } catch (e) {
      console.error('Failed to save JWT token', e);
    }
  }

  /**
   * Remove JWT token.
   */
  public removeToken(): void {
    try {
      localStorage.removeItem(JWT_STORAGE_KEY);
    } catch (e) {
      console.error('Failed to remove JWT token', e);
    }
  }

  /**
   * Check if user has an active token stored.
   */
  public isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;

    // Check basic JWT expiration from client payload before network request
    try {
      const payloadBase64 = token.split('.')[1];
      if (!payloadBase64) return false;
      const decodedPayload = JSON.parse(atob(payloadBase64));
      if (decodedPayload.exp && decodedPayload.exp * 1000 < Date.now()) {
        this.removeToken();
        return false;
      }
      return true;
    } catch (e) {
      return true; // Fallback to server verification
    }
  }

  /**
   * Extract decoded role from active JWT if available.
   */
  public getRoleFromToken(): 'driver' | 'admin' | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      const payloadBase64 = token.split('.')[1];
      if (!payloadBase64) return null;
      const decodedPayload = JSON.parse(atob(payloadBase64));
      return decodedPayload.role || null;
    } catch (e) {
      return null;
    }
  }

  /**
   * Normalize and enhance error messages from backend / network failures.
   */
  private handleAuthError(error: any): void {
    if (axios.isAxiosError(error)) {
      if (!error.response) {
        // Network failure / Backend offline
        error.message = 'Backend service is unavailable. Please check your network connection.';
      } else if (error.response.status === 401) {
        error.message = error.response.data?.error || 'Invalid email or password.';
      } else if (error.response.status === 409) {
        error.message = error.response.data?.error || 'An account with this email already exists.';
      } else if (error.response.status === 400) {
        error.message = error.response.data?.error || 'Please fill in all required fields accurately.';
      } else {
        error.message = error.response.data?.error || 'An unexpected error occurred during authentication.';
      }
    }
  }
}

export const authService = new AuthService();
export default authService;
