export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  role: 'admin' | 'client_manager' | 'viewer';
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface CreateUserDto {
  email: string;
  password: string;
  name: string;
  role?: 'admin' | 'client_manager' | 'viewer';
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface UserResponse {
  id: string;
  email: string;
  name: string;
  role: string;
  is_active: boolean;
  created_at: Date;
}