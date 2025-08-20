// API Response Types
export interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
}

export interface Client {
  id: string;
  name: string;
  website_url: string;
  description?: string;
  is_active: boolean;
  created_at: string;
  updated_at?: string;
  keywords_count?: number;
  last_audit?: string;
}

export interface Keyword {
  id: string;
  keyword: string;
  search_volume: number;
  difficulty_score: number;
  competition: string;
  client_id: string;
  is_active: boolean;
  avg_position?: number;
  rankings_count?: number;
  created_at: string;
}

export interface KeywordResearchResult {
  keyword: string;
  search_volume: number;
  difficulty: number;
  competition: string;
  cpc: number;
}

export interface AuditResult {
  id: string;
  client_id: string;
  score: number;
  issues_found: number;
  audit_data: {
    issues?: string[];
    technical_details?: {
      title_length: number;
      meta_description_length: number;
      h1_count: number;
      images_without_alt: number;
      load_time: number;
    };
  };
  recommendations: string[];
  created_at: string;
}

export interface CompetitorAnalysis {
  id: string;
  client_id: string;
  competitor_url: string;
  analysis_data: {
    domain: string;
    organic_keywords: number;
    organic_traffic: number;
    top_keywords: string[];
  };
  keywords_overlap: number;
  created_at: string;
}

export interface ContentSuggestion {
  type: string;
  original: string;
  suggested: string;
  reason: string;
}

export interface ContentAnalysis {
  score: number;
  issues: string[];
  recommendations: string[];
  content_suggestions: ContentSuggestion[];
}

export interface RankingHistory {
  id: string;
  keyword_id: string;
  position: number;
  url: string;
  tracked_at: string;
}

export interface Report {
  id: string;
  client_id: string;
  report_type: string;
  report_data: {
    keywords?: Keyword[];
    audits?: AuditResult[];
    rankings?: RankingHistory[];
  };
  created_at: string;
}

export interface PlatformStats {
  users: number;
  clients: number;
  keywords: number;
  audits: number;
  api_usage: Array<{
    api_type: string;
    total_requests: number;
  }>;
}

// Request Types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  name: string;
  role?: string;
}

export interface ClientCreateRequest {
  name: string;
  website_url: string;
  description?: string;
}

export interface KeywordCreateRequest {
  client_id: string;
  keyword: string;
  search_volume?: number;
  difficulty_score?: number;
  competition?: string;
}

export interface ContentAnalysisRequest {
  page_url?: string;
  content: string;
  target_keyword: string;
}