import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/store/auth';
import { ShieldAlert } from 'lucide-react';
import type { UserRole } from '@shared/types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const { user, isAuthenticated } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated()) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slatejudge-50 p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md text-center animate-fade-in-up">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-seal-100 flex items-center justify-center">
            <ShieldAlert className="w-10 h-10 text-seal-500" />
          </div>
          <h2 className="text-2xl font-bold text-slatejudge-900 mb-3">权限不足</h2>
          <p className="text-slatejudge-500 mb-6">
            您当前的角色（{user?.role}）没有访问此页面的权限，请联系系统管理员。
          </p>
          <button
            onClick={() => window.history.back()}
            className="px-6 py-2.5 bg-judge-500 text-white rounded-lg hover:bg-judge-600 transition-colors"
          >
            返回上一页
          </button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
