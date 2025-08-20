-- SEO Management Platform Database Schema

-- Create database (run this separately if needed)
-- CREATE DATABASE seo_management;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'user' CHECK (role IN ('admin', 'user', 'manager')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Clients table
CREATE TABLE IF NOT EXISTS clients (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    domain VARCHAR(255) NOT NULL,
    industry VARCHAR(100),
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Keywords table
CREATE TABLE IF NOT EXISTS keywords (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
    keyword VARCHAR(255) NOT NULL,
    search_volume INTEGER DEFAULT 0,
    difficulty INTEGER DEFAULT 0,
    current_position INTEGER,
    target_position INTEGER,
    url VARCHAR(500),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Keyword rankings history
CREATE TABLE IF NOT EXISTS keyword_rankings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    keyword_id UUID REFERENCES keywords(id) ON DELETE CASCADE,
    position INTEGER NOT NULL,
    url VARCHAR(500),
    tracked_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Site audits table
CREATE TABLE IF NOT EXISTS site_audits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
    url VARCHAR(500) NOT NULL,
    score INTEGER DEFAULT 0,
    issues JSONB DEFAULT '[]',
    recommendations JSONB DEFAULT '[]',
    audit_data JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Reports table
CREATE TABLE IF NOT EXISTS reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    client_id UUID REFERENCES clients(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    data JSONB DEFAULT '{}',
    generated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_clients_user_id ON clients(user_id);
CREATE INDEX IF NOT EXISTS idx_keywords_client_id ON keywords(client_id);
CREATE INDEX IF NOT EXISTS idx_keyword_rankings_keyword_id ON keyword_rankings(keyword_id);
CREATE INDEX IF NOT EXISTS idx_site_audits_client_id ON site_audits(client_id);
CREATE INDEX IF NOT EXISTS idx_reports_client_id ON reports(client_id);

-- Insert default admin user (password: admin123)
INSERT INTO users (email, password_hash, name, role) VALUES 
('admin@seopro.com', '$2b$10$8K1p/a9l9FeN6eNn6xdxvOzCJZr5qGfzEo8Tz1gVYgQx5YJuE8p9i', 'Admin User', 'admin')
ON CONFLICT (email) DO NOTHING;

-- Insert demo user (password: demo123)
INSERT INTO users (email, password_hash, name, role) VALUES 
('demo@seopro.com', '$2b$10$N2k/Zl9JmDpQsT1X/5ufNOiGxZVpqQnFb4YHhw8dK7.xRd5Qp8r7s', 'Demo User', 'user')
ON CONFLICT (email) DO NOTHING;

-- Insert sample clients
INSERT INTO clients (name, domain, industry, user_id) VALUES 
('TechCorp Solutions', 'techcorp.com', 'Technology', (SELECT id FROM users WHERE email = 'admin@seopro.com')),
('Marketing Pro', 'marketingpro.com', 'Marketing', (SELECT id FROM users WHERE email = 'admin@seopro.com')),
('E-commerce Plus', 'ecommerceplus.com', 'E-commerce', (SELECT id FROM users WHERE email = 'demo@seopro.com'))
ON CONFLICT DO NOTHING;