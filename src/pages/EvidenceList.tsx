import { useState } from 'react';
import { Search, Filter, Download, Eye, GitBranch, ChevronLeft, ChevronRight, FileText } from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';
import { formatFileSize, formatDateTime, truncateHash, cn } from '@/lib/utils';
import type { Evidence, EvidenceStatus, EvidenceType } from '@shared/types';

const mockCases = [
  { id: '', caseNumber: '全部案件' },
  { id: '1', caseNumber: '(2024)京01民初123号' },
  { id: '2', caseNumber: '(2024)京01民初456号' },
  { id: '3', caseNumber: '(2024)京02刑初789号' },
];

const typeLabels: Record<EvidenceType, string> = {
  document: '文档',
  image: '图片',
  video: '视频',
  audio: '音频',
  email: '邮件',
  database: '数据库',
  other: '其他',
};

const mockEvidence: Evidence[] = [
  {
    id: '1',
    caseId: '1',
    fileName: '合同扫描件_最终版.pdf',
    fileSize: 2457600,
    fileType: 'document',
    mimeType: 'application/pdf',
    sha256: 'a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2',
    encryptedPath: '/evd/001.pdf.enc',
    encryptionKey: 'xxx',
    collectionTime: '2024-05-15T10:30:00Z',
    collectionLocation: '北京市朝阳区',
    description: '双方签署的合同原件扫描件',
    uploadedBy: '张调查员',
    uploadedAt: '2024-05-15T14:20:00Z',
    status: 'verified',
    metadata: {},
  },
  {
    id: '2',
    caseId: '1',
    fileName: '现场照片_001.jpg',
    fileSize: 4194304,
    fileType: 'image',
    mimeType: 'image/jpeg',
    sha256: 'b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3',
    encryptedPath: '/evd/002.jpg.enc',
    encryptionKey: 'xxx',
    collectionTime: '2024-05-15T09:00:00Z',
    collectionLocation: '北京市海淀区',
    description: '事发现场拍摄的照片',
    uploadedBy: '张调查员',
    uploadedAt: '2024-05-15T11:00:00Z',
    status: 'locked',
    metadata: {},
  },
  {
    id: '3',
    caseId: '2',
    fileName: '通话录音_20240510.mp3',
    fileSize: 15728640,
    fileType: 'audio',
    mimeType: 'audio/mpeg',
    sha256: 'c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4',
    encryptedPath: '/evd/003.mp3.enc',
    encryptionKey: 'xxx',
    collectionTime: '2024-05-10T16:45:00Z',
    collectionLocation: '远程采集',
    description: '当事人通话录音',
    uploadedBy: '李证据管理员',
    uploadedAt: '2024-05-11T09:30:00Z',
    status: 'pending',
    metadata: {},
  },
  {
    id: '4',
    caseId: '3',
    fileName: '监控视频_20240508.mp4',
    fileSize: 524288000,
    fileType: 'video',
    mimeType: 'video/mp4',
    sha256: 'd4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5',
    encryptedPath: '/evd/004.mp4.enc',
    encryptionKey: 'xxx',
    collectionTime: '2024-05-08T22:15:00Z',
    collectionLocation: '上海市浦东新区',
    description: '路口监控录像',
    uploadedBy: '张调查员',
    uploadedAt: '2024-05-09T08:00:00Z',
    status: 'verified',
    metadata: {},
  },
  {
    id: '5',
    caseId: '2',
    fileName: '邮件往来记录.eml',
    fileSize: 102400,
    fileType: 'email',
    mimeType: 'message/rfc822',
    sha256: 'e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6',
    encryptedPath: '/evd/005.eml.enc',
    encryptionKey: 'xxx',
    collectionTime: '2024-05-12T13:20:00Z',
    collectionLocation: '远程采集',
    description: '关键邮件证据',
    uploadedBy: '李证据管理员',
    uploadedAt: '2024-05-12T15:45:00Z',
    status: 'compromised',
    metadata: {},
  },
];

export default function EvidenceList() {
  const [caseFilter, setCaseFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const filteredEvidence = mockEvidence.filter((e) => {
    if (caseFilter && e.caseId !== caseFilter) return false;
    if (typeFilter && e.fileType !== typeFilter) return false;
    if (statusFilter && e.status !== statusFilter) return false;
    if (searchKeyword && !e.fileName.toLowerCase().includes(searchKeyword.toLowerCase())) return false;
    return true;
  });

  const totalPages = Math.ceil(filteredEvidence.length / pageSize);
  const pagedEvidence = filteredEvidence.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slatejudge-900">证据列表</h2>
          <p className="text-slatejudge-500 mt-1">查看和管理所有已上传的电子证据</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slatejudge-200 p-5">
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-64">
            <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">
              搜索
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slatejudge-400" />
              <input
                type="text"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="搜索文件名、哈希值..."
                className="w-full h-10 pl-10 pr-3 rounded-lg border border-slatejudge-300 focus:border-judge-500 focus:ring-2 focus:ring-judge-500/20 outline-none transition-all"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">
              案件
            </label>
            <select
              value={caseFilter}
              onChange={(e) => setCaseFilter(e.target.value)}
              className="h-10 px-3 rounded-lg border border-slatejudge-300 focus:border-judge-500 focus:ring-2 focus:ring-judge-500/20 outline-none transition-all bg-white min-w-40"
            >
              {mockCases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.caseNumber}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">
              类型
            </label>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="h-10 px-3 rounded-lg border border-slatejudge-300 focus:border-judge-500 focus:ring-2 focus:ring-judge-500/20 outline-none transition-all bg-white min-w-32"
            >
              <option value="">全部类型</option>
              {Object.entries(typeLabels).map(([v, l]) => (
                <option key={v} value={v}>
                  {l}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">
              状态
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 px-3 rounded-lg border border-slatejudge-300 focus:border-judge-500 focus:ring-2 focus:ring-judge-500/20 outline-none transition-all bg-white min-w-32"
            >
              <option value="">全部状态</option>
              <option value="pending">待审核</option>
              <option value="verified">已验证</option>
              <option value="locked">已封存</option>
              <option value="compromised">已篡改</option>
            </select>
          </div>
          <button className="h-10 px-4 rounded-lg bg-slatejudge-100 hover:bg-slatejudge-200 text-slatejudge-700 transition-colors flex items-center gap-1.5">
            <Filter className="w-4 h-4" />
            重置
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slatejudge-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slatejudge-50 border-b border-slatejudge-200">
              <tr>
                <th className="px-5 py-3 text-left text-xs font-medium text-slatejudge-500 uppercase tracking-wider">
                  文件名
                </th>
                <th className="px-5 py-3 text-left text-xs font-medium text-slatejudge-500 uppercase tracking-wider">
                  类型
                </th>
                <th className="px-5 py-3 text-left text-xs font-medium text-slatejudge-500 uppercase tracking-wider">
                  大小
                </th>
                <th className="px-5 py-3 text-left text-xs font-medium text-slatejudge-500 uppercase tracking-wider">
                  SHA-256
                </th>
                <th className="px-5 py-3 text-left text-xs font-medium text-slatejudge-500 uppercase tracking-wider">
                  上传时间
                </th>
                <th className="px-5 py-3 text-left text-xs font-medium text-slatejudge-500 uppercase tracking-wider">
                  状态
                </th>
                <th className="px-5 py-3 text-right text-xs font-medium text-slatejudge-500 uppercase tracking-wider">
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slatejudge-100">
              {pagedEvidence.map((ev, index) => (
                <tr
                  key={ev.id}
                  className="hover:bg-slatejudge-50 transition-colors animate-fade-in-up"
                  style={{ animationDelay: `${index * 0.05}s` }}
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-judge-100 flex items-center justify-center shrink-0">
                        <FileText className="w-4.5 h-4.5 text-judge-600" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slatejudge-900 truncate max-w-xs">
                          {ev.fileName}
                        </p>
                        <p className="text-xs text-slatejudge-400">ID: {ev.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-sm text-slatejudge-600">
                    {typeLabels[ev.fileType]}
                  </td>
                  <td className="px-5 py-4 text-sm text-slatejudge-600">
                    {formatFileSize(ev.fileSize)}
                  </td>
                  <td className="px-5 py-4">
                    <code className="text-xs font-mono text-slatejudge-600 bg-slatejudge-100 px-2 py-1 rounded">
                      {truncateHash(ev.sha256)}
                    </code>
                  </td>
                  <td className="px-5 py-4 text-sm text-slatejudge-600">
                    {formatDateTime(ev.uploadedAt)}
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={ev.status as EvidenceStatus} />
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button className="p-2 hover:bg-judge-50 rounded-lg transition-colors text-judge-600" title="查看详情">
                        <Eye className="w-4 h-4" />
                      </button>
                      <button className="p-2 hover:bg-green-50 rounded-lg transition-colors text-green-600" title="下载">
                        <Download className="w-4 h-4" />
                      </button>
                      <button className="p-2 hover:bg-gilded-50 rounded-lg transition-colors text-gilded-600" title="查看链">
                        <GitBranch className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="px-5 py-4 border-t border-slatejudge-200 flex items-center justify-between">
          <div className="text-sm text-slatejudge-500">
            共 {filteredEvidence.length} 条记录，当前第 {currentPage}/{totalPages || 1} 页
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className={cn(
                'p-2 rounded-lg border transition-colors',
                currentPage === 1
                  ? 'border-slatejudge-200 text-slatejudge-300 cursor-not-allowed'
                  : 'border-slatejudge-300 hover:bg-slatejudge-50 text-slatejudge-600'
              )}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                className={cn(
                  'min-w-9 h-9 px-3 rounded-lg text-sm font-medium transition-colors',
                  currentPage === page
                    ? 'bg-judge-500 text-white'
                    : 'hover:bg-slatejudge-100 text-slatejudge-600'
                )}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              className={cn(
                'p-2 rounded-lg border transition-colors',
                currentPage >= totalPages
                  ? 'border-slatejudge-200 text-slatejudge-300 cursor-not-allowed'
                  : 'border-slatejudge-300 hover:bg-slatejudge-50 text-slatejudge-600'
              )}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
