import type {
  User,
  Client,
  Keyword,
  KeywordResearchResult,
  AuditResult,
  CompetitorAnalysis,
  ContentAnalysis,
  Report,
  PlatformStats,
  LoginRequest,
  RegisterRequest,
  ClientCreateRequest,
  KeywordCreateRequest,
  ContentAnalysisRequest,
} from '@/types/api';

const API_BASE_URL = 'http://3.230.135.59:3001/api';

// Check if we should use mock API (for static deployment)
const USE_MOCK_API = false; // Disabled to use real backend

export interface ApiResponse<T> {
  data?: T;
  error?: string;
}

// Mock API implementation for static deployment
class MockApiService {
  private delay(ms: number = 500): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async login(email: string, password: string): Promise<ApiResponse<{ token: string; user: User }>> {
    await this.delay(800);
    
    // Demo user credentials
    if (email === 'admin@seopro.com' && password === 'admin123') {
      const token = 'mock-jwt-token-' + Date.now();
      const user: User = {
        id: '1',
        email: 'admin@seopro.com',
        name: 'Admin User',
        role: 'admin',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      return { data: { token, user } };
    }
    
    if (email === 'demo@seopro.com' && password === 'demo123') {
      const token = 'mock-jwt-token-' + Date.now();
      const user: User = {
        id: '2',
        email: 'demo@seopro.com',
        name: 'Demo User',
        role: 'user',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      return { data: { token, user } };
    }
    
    return { error: 'Invalid credentials' };
  }

  async getProfile(): Promise<ApiResponse<User>> {
    await this.delay(300);
    
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    
    if (!token || !userStr) {
      return { error: 'No authentication token found' };
    }
    
    try {
      const user = JSON.parse(userStr);
      return { data: user };
    } catch (error) {
      return { error: 'Invalid user data' };
    }
  }

  async getClients(): Promise<ApiResponse<Client[]>> {
    await this.delay(500);
    const mockClients: Client[] = [
      {
        id: '1',
        name: 'TechCorp Solutions',
        domain: 'techcorp.com',
        industry: 'Technology',
        created_at: '2024-01-15T10:00:00Z',
        updated_at: '2024-01-15T10:00:00Z'
      },
      {
        id: '2', 
        name: 'Marketing Pro',
        domain: 'marketingpro.com',
        industry: 'Marketing',
        created_at: '2024-02-01T14:30:00Z',
        updated_at: '2024-02-01T14:30:00Z'
      }
    ];
    return { data: mockClients };
  }

  async createClient(clientData: ClientCreateRequest): Promise<ApiResponse<Client>> {
    await this.delay(800);
    const newClient: Client = {
      id: Date.now().toString(),
      ...clientData,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    return { data: newClient };
  }
}

const mockApi = new MockApiService();

class ApiClient {
  private getAuthHeader(): Record<string, string> {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...this.getAuthHeader(),
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        return { error: errorData.error || 'Request failed' };
      }

      const data = await response.json();
      return { data };
    } catch (error) {
      return { error: 'Network error occurred' };
    }
  }

  // Authentication
  async login(email: string, password: string) {
    if (USE_MOCK_API) {
      return mockApi.login(email, password);
    }
    return this.request<{ token: string; user: User }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password } as LoginRequest),
    });
  }

  async register(userData: RegisterRequest) {
    return this.request<{ token: string; user: User }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async getProfile() {
    if (USE_MOCK_API) {
      return mockApi.getProfile();
    }
    return this.request<User>('/auth/profile');
  }

  // Clients
  async getClients() {
    if (USE_MOCK_API) {
      return mockApi.getClients();
    }
    return this.request<Client[]>('/clients');
  }

  async createClient(clientData: ClientCreateRequest) {
    if (USE_MOCK_API) {
      return mockApi.createClient(clientData);
    }
    return this.request<Client>('/clients', {
      method: 'POST',
      body: JSON.stringify(clientData),
    });
  }

  async getClient(id: string) {
    return this.request<Client>(`/clients/${id}`);
  }

  async updateClient(id: string, clientData: Partial<ClientCreateRequest>) {
    return this.request<Client>(`/clients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(clientData),
    });
  }

  // Keywords
  async getKeywords(clientId: string) {
    return this.request<Keyword[]>(`/keywords/client/${clientId}`);
  }

  async addKeyword(keywordData: KeywordCreateRequest) {
    return this.request<Keyword>('/keywords', {
      method: 'POST',
      body: JSON.stringify(keywordData),
    });
  }

  async researchKeywords(topic: string, count: number = 10) {
    return this.request<KeywordResearchResult[]>('/keywords/research', {
      method: 'POST',
      body: JSON.stringify({ topic, count }),
    });
  }

  async trackRankings(keywordId: string) {
    return this.request<{ history: Array<{ keyword: string; position: number; url: string; tracked_at: string }> }>(`/keywords/${keywordId}/track`, {
      method: 'POST',
    });
  }

  // SEO Tools
  async auditSite(clientId: string) {
    return this.request<AuditResult>(`/seo/audit/${clientId}`, {
      method: 'POST',
    });
  }

  async analyzeCompetitors(clientId: string, competitorUrls: string[]) {
    return this.request<CompetitorAnalysis[]>(`/seo/competitors/${clientId}`, {
      method: 'POST',
      body: JSON.stringify({ competitor_urls: competitorUrls }),
    });
  }

  async generateContentSuggestions(clientId: string, data: ContentAnalysisRequest) {
    return this.request<{ analysis: ContentAnalysis }>(`/seo/content-suggestions/${clientId}`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async generateReport(clientId: string, reportType: string = 'monthly') {
    return this.request<Report>(`/seo/report/${clientId}`, {
      method: 'POST',
      body: JSON.stringify({ report_type: reportType }),
    });
  }

  // Admin
  async getUsers() {
    return this.request<User[]>('/admin/users');
  }

  async createUser(userData: RegisterRequest) {
    return this.request<User>('/admin/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async updateUser(id: string, userData: Partial<User>) {
    return this.request<User>(`/admin/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }

  async getPlatformStats() {
    return this.request<PlatformStats>('/admin/stats');
  }

  async assignClientToUser(userId: string, clientId: string) {
    return this.request<{ message: string }>('/admin/assign-client', {
      method: 'POST',
      body: JSON.stringify({ user_id: userId, client_id: clientId }),
    });
  }
}

export const api = new ApiClient();