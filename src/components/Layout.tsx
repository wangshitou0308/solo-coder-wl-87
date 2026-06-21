import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import { Menu, LogOut, ChevronDown, Bell } from 'lucide-react';
import Sidebar from './Sidebar';
import { useAuthStore } from '@/store/auth';
import { cn } from '@/lib/utils';

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const roleLabels: Record<string, string> = {
    admin: '系统管理员',
    investigator: '调查员',
    evidence_manager: '证据管理员',
    lawyer: '律师',
    judge: '法官',
    auditor: '审计员',
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slatejudge-50">
      <Sidebar role={user!.role} collapsed={collapsed} />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slatejudge-200 flex items-center justify-between px-6 shadow-sm">
          <div className="flex items-center">
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="p-2 rounded-lg hover:bg-slatejudge-100 transition-colors"
            >
              <Menu className="w-5 h-5 text-slatejudge-600" />
            </button>
            <h1 className="ml-4 text-lg font-serifsc font-bold text-judge-700 whitespace-nowrap">
              司法取证链与电子证据保全系统
            </h1>
          </div>

          <div className="flex items-center space-x-3">
            <button className="relative p-2 rounded-lg hover:bg-slatejudge-100 transition-colors">
              <Bell className="w-5 h-5 text-slatejudge-600" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-seal-500 rounded-full" />
            </button>

            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center space-x-2 px-3 py-2 rounded-lg hover:bg-slatejudge-100 transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-judge-500 to-judge-700 flex items-center justify-center text-white text-sm font-medium">
                  {user?.realName?.charAt(0)}
                </div>
                <div className="text-left hidden sm:block">
                  <div className="text-sm font-medium text-slatejudge-900">{user?.realName}</div>
                  <div className="text-xs text-slatejudge-500">{roleLabels[user?.role || '']}</div>
                </div>
                <ChevronDown className={cn('w-4 h-4 text-slatejudge-500 transition-transform', showUserMenu && 'rotate-180')} />
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-slatejudge-200 py-1 z-50 animate-fade-in">
                  <div className="px-4 py-3 border-b border-slatejudge-100">
                    <p className="text-sm font-medium text-slatejudge-900">{user?.realName}</p>
                    <p className="text-xs text-slatejudge-500">{user?.username}</p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="w-full px-4 py-2.5 text-left text-sm text-seal-600 hover:bg-seal-50 flex items-center transition-colors"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    退出登录
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-auto p-6">
          <div className="animate-fade-in-up">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
