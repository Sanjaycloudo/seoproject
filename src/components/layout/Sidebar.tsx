import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import {
  BarChart3,
  Search,
  Globe,
  Users,
  FileText,
  Settings,
  Shield,
  Brain,
  TrendingUp,
  Eye,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface NavItem {
  title: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  requiresAdmin?: boolean;
  requiresClientManager?: boolean;
}

const navItems: NavItem[] = [
  {
    title: 'Dashboard',
    href: '/',
    icon: BarChart3,
  },
  {
    title: 'Clients',
    href: '/clients',
    icon: Globe,
  },
  {
    title: 'Keyword Research',
    href: '/keywords',
    icon: Search,
  },
  {
    title: 'Site Audits',
    href: '/audits',
    icon: Shield,
  },
  {
    title: 'Rank Tracking',
    href: '/rankings',
    icon: TrendingUp,
  },
  {
    title: 'Competitor Analysis',
    href: '/competitors',
    icon: Eye,
  },
  {
    title: 'AI Content Assistant',
    href: '/ai-content',
    icon: Brain,
  },
  {
    title: 'Reports',
    href: '/reports',
    icon: FileText,
  },
  {
    title: 'Admin Panel',
    href: '/admin',
    icon: Users,
    requiresAdmin: true,
  },
  {
    title: 'Settings',
    href: '/settings',
    icon: Settings,
  },
];

export const Sidebar: React.FC = () => {
  const location = useLocation();
  const { isAdmin, isClientManager } = useAuth();

  const filteredNavItems = navItems.filter((item) => {
    if (item.requiresAdmin && !isAdmin) return false;
    if (item.requiresClientManager && !isClientManager) return false;
    return true;
  });

  return (
    <div className="w-64 bg-white border-r border-gray-200 h-full">
      <div className="p-6">
        <div className="flex items-center space-x-2">
          <BarChart3 className="h-8 w-8 text-blue-600" />
          <h1 className="text-xl font-bold text-gray-900">SEO Pro Manager</h1>
        </div>
      </div>

      <nav className="mt-6">
        <div className="px-3">
          {filteredNavItems.map((item) => {
            const isActive = location.pathname === item.href;
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                to={item.href}
                className={cn(
                  'flex items-center px-3 py-2 text-sm font-medium rounded-md mb-1 transition-colors',
                  isActive
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                )}
              >
                <Icon className="mr-3 h-5 w-5" />
                {item.title}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
};