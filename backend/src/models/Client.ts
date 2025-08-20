export interface Client {
  id: string;
  name: string;
  website_url: string;
  description?: string;
  created_by: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CreateClientDto {
  name: string;
  website_url: string;
  description?: string;
}

export interface ClientResponse {
  id: string;
  name: string;
  website_url: string;
  description?: string;
  is_active: boolean;
  created_at: Date;
  keywords_count?: number;
  last_audit?: Date;
}