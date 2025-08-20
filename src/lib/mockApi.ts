// Mock API implementation that simulates real API calls
// This runs entirely in the browser but follows the same patterns as a real API

interface LoginRequest {
  email: string;
  password: string;
}

interface LoginResponse {
  success: boolean;
  token?: string;
  user?: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
  error?: string;
}

interface ProfileResponse {
  success: boolean;
  user?: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
  error?: string;
}

class MockApiService {
  private baseUrl = '';
  
  // Simulate network delay
  private delay(ms: number = 500): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async login(credentials: LoginRequest): Promise<LoginResponse> {
    await this.delay(800); // Simulate network delay
    
    const { email, password } = credentials;
    
    // Demo user credentials
    if (email === 'admin@seopro.com' && password === 'admin123') {
      const token = 'mock-jwt-token-' + Date.now();
      const user = {
        id: '1',
        email: 'admin@seopro.com',
        name: 'Admin User',
        role: 'admin'
      };
      
      // Store in localStorage to simulate session
      localStorage.setItem('authToken', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      return {
        success: true,
        token,
        user
      };
    }
    
    // Additional demo users
    if (email === 'demo@seopro.com' && password === 'demo123') {
      const token = 'mock-jwt-token-' + Date.now();
      const user = {
        id: '2',
        email: 'demo@seopro.com',
        name: 'Demo User',
        role: 'user'
      };
      
      localStorage.setItem('authToken', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      return {
        success: true,
        token,
        user
      };
    }
    
    return {
      success: false,
      error: 'Invalid credentials'
    };
  }

  async getProfile(): Promise<ProfileResponse> {
    await this.delay(300);
    
    const token = localStorage.getItem('authToken');
    const userStr = localStorage.getItem('user');
    
    if (!token || !userStr) {
      return {
        success: false,
        error: 'No authentication token found'
      };
    }
    
    try {
      const user = JSON.parse(userStr);
      return {
        success: true,
        user
      };
    } catch (error) {
      return {
        success: false,
        error: 'Invalid user data'
      };
    }
  }

  async logout(): Promise<{ success: boolean }> {
    await this.delay(200);
    
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    
    return { success: true };
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    const token = localStorage.getItem('authToken');
    return !!token;
  }

  // Get current user from localStorage
  getCurrentUser(): any {
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  }
}

export const mockApi = new MockApiService();