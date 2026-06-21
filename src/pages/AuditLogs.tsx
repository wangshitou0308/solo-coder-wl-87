import { useState } from 'react';
import { Search, ChevronDown, ChevronUp, User, Globe, Copy, CheckCircle2, ScrollText } from 'lucide-react';
import { formatDateTime, cn, copyToClipboard, truncateHash } from '@/lib/utils';
import type { AuditLog } from '@shared/types';

const mockAuditLogs: AuditLog[] = [
  {
    id: 'log1',
    userId: '1',
    username: 'admin',
    role: 'admin',
    action: '用户登录',
    resourceType: 'auth',
    resourceId: null,
    ipAddress: '192.168.1.100',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    requestParams: { username: 'admin' },
    responseStatus: 200,
    timestamp: '2024-05-18T09:30:00Z',
    signature: '0xabcdef1234567890abcdef1234567890abcdef1234567890',
  },
  {
    id: 'log2',
    userId: '2',
    username: 'investigator',
    role: 'investigator',
    action: '上传证据',
    resourceType: 'evidence',
    resourceId: 'e1',
    ipAddress: '192.168.1.101',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    requestParams: { caseId: '1', fileName: '合同扫描件_最终版.pdf', fileSize: 2457600 },
    responseStatus: 201,
    timestamp: '2024-05-18T10:15:00Z',
    signature: '0x1234567890abcdef1234567890abcdef1234567890abcdef',
  },
  {
    id: 'log3',
    userId: '3',
    username: 'evidence_manager',
    role: 'evidence_manager',
    action: '验证证据',
    resourceType: 'evidence',
    resourceId: 'e1',
    ipAddress: '192.168.1.102',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    requestParams: { evidenceId: 'e1', verificationResult: 'verified' },
    responseStatus: 200,
    timestamp: '2024-05-18T11:00:00Z',
    signature: '0x2345678901abcdef2345678901abcdef2345678901abcdef',
  },
  {
    id: 'log4',
    userId: '4',
    username: 'lawyer',
    role: 'lawyer',
    action: '提交质证',
    resourceType: 'cross_examination',
    resourceId: 'ce1',
    ipAddress: '192.168.1.103',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    requestParams: { evidenceId: 'e1', content: '对证据三性无异议' },
    responseStatus: 201,
    timestamp: '2024-05-18T14:20:00Z',
    signature: '0x3456789012abcdef3456789012abcdef3456789012abcdef',
  },
  {
    id: 'log5',
    userId: '5',
    username: 'judge',
    role: 'judge',
    action: '审核质证',
    resourceType: 'cross_examination',
    resourceId: 'ce1',
    ipAddress: '192.168.1.104',
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',
    requestParams: { ceId: 'ce1', result: 'accepted', comment: '质证意见有效' },
    responseStatus: 200,
    timestamp: '2024-05-18T16:45:00Z',
    signature: '0x4567890123abcdef4567890123abcdef4567890123abcdef',
  },
  {
    id: 'log6',
    userId: '1',
    username: 'admin',
    role: 'admin',
    action: '创建用户',
    resourceType: 'user',
    resourceId: '7',
    ipAddress: '192.168.1.100',
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)',
    requestParams: { username: 'new_investigator', role: 'investigator', realName: '新调查员' },
    responseStatus: 201,
    timestamp: '2024-05-18T17:30:00Z',
    signature: '0x5678901234abcdef5678901234abcdef5678901234abcdef',
  },
];

const roleLabels: Record<string, string> = {
  admin: '系统管理员',
  investigator: '调查员',
  evidence_manager: '证据管理员',
  lawyer: '律师',
  judge: '法官',
  auditor: '审计员',
};

export default function AuditLogs() {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [userFilter, setUserFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [actionFilter, setActionFilter] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopySig = async (id: string, sig: string) => {
    const success = await copyToClipboard(sig);
    if (success) {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const filtered = mockAuditLogs.filter((log) => {
    if (userFilter && log.username !== userFilter) return false;
    if (roleFilter && log.role !== roleFilter) return false;
    if (actionFilter && !log.action.includes(actionFilter)) return false;
    if (searchKeyword) {
      const kw = searchKeyword.toLowerCase();
      if (
        !log.action.toLowerCase().includes(kw) &&
        !log.username.toLowerCase().includes(kw) &&
        !log.ipAddress.includes(kw)
      ) {
        return false;
      }
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slatejudge-900">审计日志</h2>
        <p className="text-slatejudge-500 mt-1">查看系统所有操作的完整审计记录</p>
      </div>

      <div className="bg-white rounded-xl border border-slatejudge-200 p-5">
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-48">
            <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">搜索</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slatejudge-400" />
              <input
                type="text"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="搜索操作、用户、IP..."
                className="w-full h-10 pl-10 pr-3 rounded-lg border border-slatejudge-300 focus:border-judge-500 focus:ring-2 focus:ring-judge-500/20 outline-none transition-all"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">用户</label>
            <select
              value={userFilter}
              onChange={(e) => setUserFilter(e.target.value)}
              className="h-10 px-3 rounded-lg border border-slatejudge-300 focus:border-judge-500 focus:ring-2 focus:ring-judge-500/20 outline-none transition-all bg-white min-w-32"
            >
              <option value="">全部用户</option>
              {Array.from(new Set(mockAuditLogs.map((l) => l.username))).map((u) => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">角色</label>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="h-10 px-3 rounded-lg border border-slatejudge-300 focus:border-judge-500 focus:ring-2 focus:ring-judge-500/20 outline-none transition-all bg-white min-w-32"
            >
              <option value="">全部角色</option>
              {Object.entries(roleLabels).map(([v, l]) => (
                <option key={v} value={v}>{l}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">操作类型</label>
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="h-10 px-3 rounded-lg border border-slatejudge-300 focus:border-judge-500 focus:ring-2 focus:ring-judge-500/20 outline-none transition-all bg-white min-w-32"
            >
              <option value="">全部操作</option>
              {Array.from(new Set(mockAuditLogs.map((l) => l.action))).map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="relative">
        <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-slatejudge-200" />
        <div className="space-y-4">
          {filtered.map((log, index) => {
            const isExpanded = expandedId === log.id;
            return (
              <div
                key={log.id}
                className="relative pl-12 animate-fade-in-up"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="absolute left-3.5 top-4 w-3 h-3 rounded-full bg-judge-500 border-4 border-white shadow" />
                <div
                  className="bg-white rounded-xl border border-slatejudge-200 p-4 hover:shadow-md transition-all cursor-pointer"
                  onClick={() => setExpandedId(isExpanded ? null : log.id)}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center flex-wrap gap-2 mb-2">
                        <span className="font-semibold text-slatejudge-900">{log.action}</span>
                        <span className="px-2 py-0.5 text-xs bg-judge-100 text-judge-700 rounded-full">
                          {roleLabels[log.role]}
                        </span>
                        <span
                          className={cn(
                            'px-2 py-0.5 text-xs rounded-full',
                            log.responseStatus < 300
                              ? 'bg-green-100 text-green-700'
                              : 'bg-seal-100 text-seal-700'
                          )}
                        >
                          {log.responseStatus}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-slatejudge-500">
                        <div className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {log.username}
                        </div>
                        <div className="flex items-center gap-1">
                          <Globe className="w-3 h-3" />
                          {log.ipAddress}
                        </div>
                        <div className="flex items-center gap-1">
                          <ScrollText className="w-3 h-3" />
                          {log.resourceType}
                          {log.resourceId && ` #${log.resourceId}`}
                        </div>
                        <div>{formatDateTime(log.timestamp)}</div>
                      </div>
                    </div>
                    {isExpanded ? (
                      <ChevronUp className="w-5 h-5 text-slatejudge-400 shrink-0" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-slatejudge-400 shrink-0" />
                    )}
                  </div>

                  {isExpanded && (
                    <div className="mt-4 pt-4 border-t border-slatejudge-100 space-y-4 animate-fade-in">
                      <div>
                        <label className="text-xs font-medium text-slatejudge-500 block mb-1.5">User-Agent</label>
                        <code className="block text-xs font-mono bg-slatejudge-50 px-3 py-2 rounded-lg border border-slatejudge-200 break-all">
                          {log.userAgent}
                        </code>
                      </div>
                      {log.requestParams && (
                        <div>
                          <label className="text-xs font-medium text-slatejudge-500 block mb-1.5">请求参数</label>
                          <pre className="text-xs font-mono bg-slatejudge-50 px-3 py-2 rounded-lg border border-slatejudge-200 overflow-x-auto">
                            {JSON.stringify(log.requestParams, null, 2)}
                          </pre>
                        </div>
                      )}
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-xs font-medium text-slatejudge-500">数字签名</label>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCopySig(log.id, log.signature);
                            }}
                            className="flex items-center gap-1 text-xs text-judge-600 hover:text-judge-700"
                          >
                            {copiedId === log.id ? (
                              <><CheckCircle2 className="w-3 h-3 text-green-600" /> 已复制</>
                            ) : (
                              <><Copy className="w-3 h-3" /> 复制</>
                            )}
                          </button>
                        </div>
                        <code className="block text-xs font-mono bg-slatejudge-50 px-3 py-2 rounded-lg border border-slatejudge-200 break-all">
                          {truncateHash(log.signature, 16)}
                        </code>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
