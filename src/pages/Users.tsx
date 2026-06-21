import { useState } from 'react';
import { Plus, Pencil, UserX, UserCheck, Search, X, KeyRound } from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';
import { formatDateTime, cn } from '@/lib/utils';
import type { User, UserRole } from '@shared/types';

const roleLabels: Record<UserRole, string> = {
  admin: '系统管理员',
  investigator: '调查员',
  evidence_manager: '证据管理员',
  lawyer: '律师',
  judge: '法官',
  auditor: '审计员',
};

const mockUsers: User[] = [
  {
    id: '1',
    username: 'admin',
    realName: '系统管理员',
    role: 'admin',
    publicKey: '0x1234567890abcdef1234567890abcdef12345678',
    createdAt: '2024-01-01T00:00:00Z',
    lastLoginAt: '2024-05-18T09:30:00Z',
    status: 'active',
  },
  {
    id: '2',
    username: 'investigator01',
    realName: '张调查员',
    role: 'investigator',
    publicKey: '0xabcdef1234567890abcdef1234567890abcdef12',
    createdAt: '2024-01-15T10:00:00Z',
    lastLoginAt: '2024-05-18T08:15:00Z',
    status: 'active',
  },
  {
    id: '3',
    username: 'evidence_mgr',
    realName: '李证据管理员',
    role: 'evidence_manager',
    publicKey: '0x2345678901abcdef2345678901abcdef23456789',
    createdAt: '2024-02-01T09:00:00Z',
    lastLoginAt: '2024-05-17T16:45:00Z',
    status: 'active',
  },
  {
    id: '4',
    username: 'lawyer01',
    realName: '王律师',
    role: 'lawyer',
    publicKey: '0x3456789012abcdef3456789012abcdef34567890',
    createdAt: '2024-02-10T14:00:00Z',
    lastLoginAt: '2024-05-18T10:20:00Z',
    status: 'active',
  },
  {
    id: '5',
    username: 'judge01',
    realName: '刘法官',
    role: 'judge',
    publicKey: '0x4567890123abcdef4567890123abcdef45678901',
    createdAt: '2024-03-01T08:00:00Z',
    lastLoginAt: '2024-05-16T11:00:00Z',
    status: 'active',
  },
  {
    id: '6',
    username: 'auditor01',
    realName: '陈审计员',
    role: 'auditor',
    publicKey: '0x5678901234abcdef5678901234abcdef56789012',
    createdAt: '2024-03-15T10:30:00Z',
    lastLoginAt: '2024-05-18T07:00:00Z',
    status: 'active',
  },
  {
    id: '7',
    username: 'investigator02',
    realName: '赵调查员',
    role: 'investigator',
    publicKey: '0x6789012345abcdef6789012345abcdef67890123',
    createdAt: '2024-04-01T11:00:00Z',
    lastLoginAt: null,
    status: 'disabled',
  },
];

export default function Users() {
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(mockUsers);

  const [formData, setFormData] = useState({
    username: '',
    realName: '',
    role: 'investigator' as UserRole,
  });

  const resetForm = () => {
    setFormData({ username: '', realName: '', role: 'investigator' });
  };

  const handleAdd = () => {
    resetForm();
    setEditingUser(null);
    setShowAddModal(true);
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({
      username: user.username,
      realName: user.realName,
      role: user.role,
    });
    setShowAddModal(true);
  };

  const handleSave = () => {
    if (editingUser) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === editingUser.id ? { ...u, ...formData } : u
        )
      );
    } else {
      const newUser: User = {
        id: Date.now().toString(),
        ...formData,
        publicKey: '0x' + Math.random().toString(16).slice(2, 10).padEnd(40, '0'),
        createdAt: new Date().toISOString(),
        lastLoginAt: null,
        status: 'active',
      };
      setUsers((prev) => [...prev, newUser]);
    }
    setShowAddModal(false);
    resetForm();
  };

  const toggleStatus = (user: User) => {
    setUsers((prev) =>
      prev.map((u) =>
        u.id === user.id ? { ...u, status: u.status === 'active' ? 'disabled' : 'active' } : u
      )
    );
  };

  const filtered = users.filter((u) => {
    if (!search) return true;
    const kw = search.toLowerCase();
    return (
      u.username.toLowerCase().includes(kw) ||
      u.realName.toLowerCase().includes(kw) ||
      roleLabels[u.role].includes(search)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slatejudge-900">用户管理</h2>
          <p className="text-slatejudge-500 mt-1">管理系统用户、角色和权限</p>
        </div>
        <button
          onClick={handleAdd}
          className="h-10 px-5 rounded-lg bg-gradient-to-r from-judge-500 to-judge-700 text-white font-medium flex items-center gap-2 hover:from-judge-600 hover:to-judge-800 shadow-judge-glow transition-all"
        >
          <Plus className="w-4 h-4" />
          新增用户
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slatejudge-200 p-5">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slatejudge-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="搜索用户名、姓名、角色..."
            className="w-full h-10 pl-10 pr-4 rounded-lg border border-slatejudge-300 focus:border-judge-500 focus:ring-2 focus:ring-judge-500/20 outline-none transition-all"
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slatejudge-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slatejudge-50 border-b border-slatejudge-200">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-medium text-slatejudge-500 uppercase">用户</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-slatejudge-500 uppercase">角色</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-slatejudge-500 uppercase">公钥</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-slatejudge-500 uppercase">创建时间</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-slatejudge-500 uppercase">最近登录</th>
                <th className="px-5 py-3 text-left text-xs font-medium text-slatejudge-500 uppercase">状态</th>
                <th className="px-5 py-3 text-right text-xs font-medium text-slatejudge-500 uppercase">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slatejudge-100">
              {filtered.map((u, i) => (
                <tr key={u.id} className="hover:bg-slatejudge-50 transition-colors animate-fade-in-up" style={{ animationDelay: `${i * 0.05}s` }}>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-judge-500 to-judge-700 flex items-center justify-center text-white font-medium">
                        {u.realName.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slatejudge-900">{u.realName}</p>
                        <p className="text-xs text-slatejudge-500">@{u.username}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="px-2.5 py-1 text-xs rounded-full bg-judge-100 text-judge-700">
                      {roleLabels[u.role]}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <code className="text-xs font-mono text-slatejudge-600 bg-slatejudge-100 px-2 py-1 rounded">
                      {u.publicKey.slice(0, 10)}...
                    </code>
                  </td>
                  <td className="px-5 py-4 text-sm text-slatejudge-600">{formatDateTime(u.createdAt)}</td>
                  <td className="px-5 py-4 text-sm text-slatejudge-600">
                    {u.lastLoginAt ? formatDateTime(u.lastLoginAt) : <span className="text-slatejudge-400">从未登录</span>}
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={u.status as 'active' | 'disabled'} />
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        onClick={() => handleEdit(u)}
                        className="p-2 hover:bg-judge-50 rounded-lg transition-colors text-judge-600"
                        title="编辑"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => toggleStatus(u)}
                        className={cn(
                          'p-2 rounded-lg transition-colors',
                          u.status === 'active'
                            ? 'hover:bg-seal-50 text-seal-600'
                            : 'hover:bg-green-50 text-green-600'
                        )}
                        title={u.status === 'active' ? '禁用' : '启用'}
                      >
                        {u.status === 'active' ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-fade-in-up">
            <div className="p-5 border-b border-slatejudge-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slatejudge-900">
                {editingUser ? '编辑用户' : '新增用户'}
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg hover:bg-slatejudge-100 transition-colors"
              >
                <X className="w-5 h-5 text-slatejudge-500" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">用户名 <span className="text-seal-500">*</span></label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                  placeholder="请输入登录用户名"
                  className="w-full h-10 px-3 rounded-lg border border-slatejudge-300 focus:border-judge-500 focus:ring-2 focus:ring-judge-500/20 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">真实姓名 <span className="text-seal-500">*</span></label>
                <input
                  type="text"
                  value={formData.realName}
                  onChange={(e) => setFormData({ ...formData, realName: e.target.value })}
                  placeholder="请输入真实姓名"
                  className="w-full h-10 px-3 rounded-lg border border-slatejudge-300 focus:border-judge-500 focus:ring-2 focus:ring-judge-500/20 outline-none transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">角色 <span className="text-seal-500">*</span></label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                  className="w-full h-10 px-3 rounded-lg border border-slatejudge-300 focus:border-judge-500 focus:ring-2 focus:ring-judge-500/20 outline-none transition-all bg-white"
                >
                  {(Object.entries(roleLabels) as [UserRole, string][]).map(([v, l]) => (
                    <option key={v} value={v}>{l}</option>
                  ))}
                </select>
              </div>
              {!editingUser && (
                <div className="p-3 bg-gilded-50 border border-gilded-200 rounded-lg flex items-center gap-2 text-sm text-gilded-700">
                  <KeyRound className="w-4 h-4 shrink-0" />
                  初始密码将自动生成为 123456，请用户首次登录后修改
                </div>
              )}
            </div>
            <div className="p-5 border-t border-slatejudge-200 flex justify-end gap-3">
              <button
                onClick={() => setShowAddModal(false)}
                className="h-10 px-5 rounded-lg border border-slatejudge-300 text-slatejudge-700 hover:bg-slatejudge-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSave}
                disabled={!formData.username || !formData.realName}
                className={cn(
                  'h-10 px-5 rounded-lg font-medium text-white transition-all',
                  formData.username && formData.realName
                    ? 'bg-gradient-to-r from-judge-500 to-judge-700 hover:from-judge-600 hover:to-judge-800 shadow-judge-glow'
                    : 'bg-slatejudge-300 cursor-not-allowed'
                )}
              >
                {editingUser ? '保存修改' : '创建用户'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
