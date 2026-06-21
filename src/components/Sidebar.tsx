import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Upload,
  FileText,
  GitBranch,
  MessageSquare,
  Package,
  ScrollText,
  ShieldAlert,
  BarChart3,
  Users,
  ShieldCheck,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { UserRole } from '@shared/types';

interface MenuItem {
  path: string;
  label: string;
  icon: LucideIcon;
  roles: UserRole[];
}

const menuItems: MenuItem[] = [
  { path: '/dashboard', label: '仪表盘', icon: LayoutDashboard, roles: ['admin', 'investigator', 'evidence_manager', 'lawyer', 'judge', 'auditor'] },
  { path: '/evidence/upload', label: '证据上传', icon: Upload, roles: ['investigator', 'evidence_manager'] },
  { path: '/evidence/manage', label: '证据管理', icon: FileText, roles: ['admin', 'evidence_manager'] },
  { path: '/evidence/list', label: '证据列表', icon: FileText, roles: ['investigator', 'lawyer', 'judge', 'auditor'] },
  { path: '/evidence/chain', label: '证据链', icon: GitBranch, roles: ['admin', 'investigator', 'evidence_manager', 'auditor', 'lawyer', 'judge'] },
  { path: '/cross-examination', label: '质证中心', icon: MessageSquare, roles: ['admin', 'lawyer', 'judge'] },
  { path: '/exhibit-package', label: '示证包', icon: Package, roles: ['admin', 'lawyer', 'judge'] },
  { path: '/audit-logs', label: '审计日志', icon: ScrollText, roles: ['admin', 'auditor'] },
  { path: '/inspection', label: '巡检中心', icon: ShieldAlert, roles: ['admin', 'evidence_manager', 'auditor'] },
  { path: '/reports', label: '统计报告', icon: BarChart3, roles: ['admin', 'judge', 'auditor'] },
  { path: '/users', label: '用户管理', icon: Users, roles: ['admin'] },
  { path: '/verify', label: '验证工具', icon: ShieldCheck, roles: ['admin', 'investigator', 'evidence_manager', 'lawyer', 'judge', 'auditor'] },
];

interface SidebarProps {
  role: UserRole;
  collapsed?: boolean;
}

export default function Sidebar({ role, collapsed = false }: SidebarProps) {
  const visibleItems = menuItems.filter((item) => item.roles.includes(role));

  return (
    <aside
      className={cn(
        'h-full bg-judge-gradient text-white flex flex-col transition-all duration-300',
        collapsed ? 'w-16' : 'w-60'
      )}
    >
      <div className={cn('h-16 flex items-center border-b border-judge-400/30', collapsed ? 'justify-center' : 'px-5')}>
        <div className="w-8 h-8 rounded-lg bg-gilded-gradient flex items-center justify-center shrink-0">
          <ShieldCheck className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <span className="ml-3 font-serifsc font-bold text-lg whitespace-nowrap">司法取证链</span>
        )}
      </div>

      <nav className="flex-1 overflow-y-auto py-4 space-y-1 px-2">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path + item.label}
              to={item.path}
              className={({ isActive }) =>
                cn(
                  'flex items-center rounded-lg transition-all duration-200 group',
                  collapsed ? 'justify-center h-10 w-10 mx-auto' : 'px-4 py-2.5',
                  isActive
                    ? 'bg-gilded-500/20 text-gilded-400 shadow-gilded-glow'
                    : 'text-judge-100 hover:bg-judge-500/50 hover:text-white'
                )
              }
              title={collapsed ? item.label : undefined}
            >
              <Icon className={cn('shrink-0', collapsed ? 'w-5 h-5' : 'w-5 h-5')} />
              {!collapsed && <span className="ml-3 text-sm whitespace-nowrap">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className={cn('border-t border-judge-400/30 py-4', collapsed ? 'px-2 text-center' : 'px-5')}>
        <div className="text-xs text-judge-200 whitespace-nowrap">
          {!collapsed ? 'v1.0.0 电子证据保全' : 'v1.0'}
        </div>
      </div>
    </aside>
  );
}
