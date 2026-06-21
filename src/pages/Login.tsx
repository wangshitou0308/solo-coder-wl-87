import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Shield, Lock, User, AlertCircle, Scale } from 'lucide-react';
import { useAuthStore, MOCK_USERS } from '@/store/auth';
import { cn } from '@/lib/utils';
import type { UserRole } from '@shared/types';

const roleLabels: Record<UserRole, string> = {
  admin: '系统管理员',
  investigator: '调查员',
  evidence_manager: '证据管理员',
  lawyer: '律师',
  judge: '法官',
  auditor: '审计员',
};

export default function Login() {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('123456');
  const [role, setRole] = useState<UserRole>('admin');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: Location })?.from?.pathname || '/dashboard';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    await new Promise((resolve) => setTimeout(resolve, 500));

    const mockUser = MOCK_USERS[role];
    if (mockUser && mockUser.password === password && (username === role || username === mockUser.user.username)) {
      login(mockUser.user, mockUser.token);
      navigate(from, { replace: true });
    } else {
      setError('用户名或密码错误，请重试');
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-judge-gradient relative overflow-hidden flex items-center justify-center p-4">
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-20 w-96 h-96 rounded-full bg-gilded-500 blur-3xl" />
        <div className="absolute bottom-20 right-20 w-96 h-96 rounded-full bg-seal-500 blur-3xl" />
      </div>

      <div className="absolute inset-0 opacity-5">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="white" strokeWidth="0.5" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
        </svg>
      </div>

      <div className="absolute top-10 left-1/2 -translate-x-1/2 flex flex-col items-center animate-fade-in-down">
        <div className="relative">
          <div className="w-24 h-24 rounded-full bg-gilded-gradient flex items-center justify-center shadow-gilded-glow animate-pulse-glow">
            <Scale className="w-12 h-12 text-white" />
          </div>
          <div className="absolute -inset-2 rounded-full border-2 border-gilded-400/30" />
        </div>
      </div>

      <div className="relative z-10 w-full max-w-md animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
        <div className="bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl overflow-hidden">
          <div className="px-8 pt-10 pb-6 text-center">
            <h1 className="text-2xl font-serifsc font-bold text-judge-700 mb-2">
              司法取证链与电子证据保全系统
            </h1>
            <p className="text-slatejudge-500 text-sm">
              Judicial Evidence Chain & Electronic Evidence Preservation
            </p>
          </div>

          <form onSubmit={handleSubmit} className="px-8 pb-8 space-y-5">
            {error && (
              <div className="p-3 rounded-lg bg-seal-50 border border-seal-200 flex items-center gap-2 animate-fade-in">
                <AlertCircle className="w-4 h-4 text-seal-500 shrink-0" />
                <span className="text-sm text-seal-700">{error}</span>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">
                选择角色
              </label>
              <div className="relative">
                <select
                  value={role}
                  onChange={(e) => {
                    setRole(e.target.value as UserRole);
                    setUsername(e.target.value);
                    setPassword('123456');
                    setError('');
                  }}
                  className="w-full h-11 px-4 pr-10 rounded-lg border border-slatejudge-300 focus:border-judge-500 focus:ring-2 focus:ring-judge-500/20 outline-none transition-all bg-white text-slatejudge-900 appearance-none cursor-pointer"
                >
                  {(Object.keys(roleLabels) as UserRole[]).map((r) => (
                    <option key={r} value={r}>
                      {roleLabels[r]}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">
                用户名
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slatejudge-400" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="请输入用户名"
                  className="w-full h-11 pl-11 pr-4 rounded-lg border border-slatejudge-300 focus:border-judge-500 focus:ring-2 focus:ring-judge-500/20 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">
                密码
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slatejudge-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="请输入密码"
                  className="w-full h-11 pl-11 pr-4 rounded-lg border border-slatejudge-300 focus:border-judge-500 focus:ring-2 focus:ring-judge-500/20 outline-none transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className={cn(
                'w-full h-11 rounded-lg font-medium text-white transition-all duration-300',
                'bg-gradient-to-r from-judge-500 to-judge-700 hover:from-judge-600 hover:to-judge-800',
                'shadow-judge-glow hover:shadow-lg',
                loading && 'opacity-70 cursor-not-allowed'
              )}
            >
              {loading ? '登录中...' : '登 录'}
            </button>

            <div className="text-center text-xs text-slatejudge-400">
              <p>测试账号：任意角色 / 密码 123456</p>
            </div>
          </form>
        </div>

        <p className="text-center mt-6 text-judge-200 text-xs">
          © 2024 司法取证链系统 | 基于区块链技术的电子证据保全平台
        </p>
      </div>
    </div>
  );
}
