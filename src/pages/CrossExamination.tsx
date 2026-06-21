import { useState } from 'react';
import { MessageSquare, Plus, X, Upload, Search, Filter, Eye, CheckCircle2, XCircle, FileText, PenLine } from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';
import { formatDateTime, cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth';
import type { CrossExamination as CEType } from '@shared/types';

const mockCrossExaminations: CEType[] = [
  {
    id: 'ce1',
    evidenceId: 'e1',
    chainNodeId: 'n4',
    submittedBy: '王律师',
    submittedAt: '2024-05-16T09:30:00Z',
    content: '对该证据的真实性、合法性、关联性均无异议，证据来源合法，内容与案件事实高度相关。',
    attachments: [{ name: '质证意见书.pdf', sha256: '0xaaa111' }],
    signature: 'sig_ce_001',
    reviewedBy: null,
    reviewedAt: null,
    reviewResult: 'pending',
    reviewComment: null,
  },
  {
    id: 'ce2',
    evidenceId: 'e2',
    chainNodeId: 'n7',
    submittedBy: '王律师',
    submittedAt: '2024-05-16T11:00:00Z',
    content: '对该照片的拍摄时间有异议，请求法庭核查原始EXIF信息。',
    attachments: [{ name: '专家鉴定意见.pdf', sha256: '0xbbb222' }],
    signature: 'sig_ce_002',
    reviewedBy: '刘法官',
    reviewedAt: '2024-05-17T14:00:00Z',
    reviewResult: 'accepted',
    reviewComment: '质证意见成立，已要求补充提交原始照片。',
  },
  {
    id: 'ce3',
    evidenceId: 'e3',
    chainNodeId: 'n8',
    submittedBy: '赵律师',
    submittedAt: '2024-05-17T09:15:00Z',
    content: '该录音证据存在剪辑痕迹，不具备完整性。',
    attachments: [],
    signature: 'sig_ce_003',
    reviewedBy: '刘法官',
    reviewedAt: '2024-05-17T16:30:00Z',
    reviewResult: 'rejected',
    reviewComment: '经技术鉴定，录音文件完整，质证意见不予采纳。',
  },
];

const mockEvidenceList = [
  { id: 'e1', name: '合同扫描件_最终版.pdf' },
  { id: 'e2', name: '现场照片_001.jpg' },
  { id: 'e3', name: '通话录音_20240510.mp3' },
  { id: 'e4', name: '监控视频_20240508.mp4' },
];

export default function CrossExamination() {
  const { user } = useAuthStore();
  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedItem, setSelectedItem] = useState<CEType | null>(null);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewDecision, setReviewDecision] = useState<'accepted' | 'rejected'>('accepted');
  const [reviewComment, setReviewComment] = useState('');

  const [formData, setFormData] = useState({
    evidenceId: '',
    content: '',
  });

  const isLawyer = user?.role === 'lawyer' || user?.role === 'admin';
  const isJudge = user?.role === 'judge' || user?.role === 'admin';

  const filtered = mockCrossExaminations.filter((ce) => {
    if (statusFilter && ce.reviewResult !== statusFilter) return false;
    if (searchKeyword && !ce.content.toLowerCase().includes(searchKeyword.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slatejudge-900">质证中心</h2>
          <p className="text-slatejudge-500 mt-1">对证据提出质证意见或进行审核裁决</p>
        </div>
        {isLawyer && (
          <button
            onClick={() => setShowSubmitModal(true)}
            className="h-10 px-5 rounded-lg bg-gradient-to-r from-gilded-500 to-gilded-600 text-white font-medium flex items-center gap-2 hover:from-gilded-600 hover:to-gilded-700 shadow-gilded-glow transition-all"
          >
            <Plus className="w-4 h-4" />
            提交质证
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slatejudge-200 p-5">
        <div className="flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-64">
            <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">搜索</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slatejudge-400" />
              <input
                type="text"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                placeholder="搜索质证内容..."
                className="w-full h-10 pl-10 pr-3 rounded-lg border border-slatejudge-300 focus:border-judge-500 focus:ring-2 focus:ring-judge-500/20 outline-none transition-all"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">状态</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-10 px-3 rounded-lg border border-slatejudge-300 focus:border-judge-500 focus:ring-2 focus:ring-judge-500/20 outline-none transition-all bg-white min-w-32"
            >
              <option value="">全部状态</option>
              <option value="pending">待审核</option>
              <option value="accepted">已通过</option>
              <option value="rejected">已驳回</option>
            </select>
          </div>
          <button className="h-10 px-4 rounded-lg bg-slatejudge-100 hover:bg-slatejudge-200 text-slatejudge-700 transition-colors flex items-center gap-1.5">
            <Filter className="w-4 h-4" />
            重置
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {filtered.map((ce, index) => (
          <div
            key={ce.id}
            className="bg-white rounded-xl border border-slatejudge-200 p-5 hover:shadow-md transition-all animate-fade-in-up cursor-pointer"
            style={{ animationDelay: `${index * 0.05}s` }}
            onClick={() => setSelectedItem(ce)}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-lg bg-gilded-100 flex items-center justify-center">
                    <MessageSquare className="w-5 h-5 text-gilded-600" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slatejudge-900">{ce.submittedBy}</span>
                      <span className="text-slatejudge-400">提交了质证意见</span>
                    </div>
                    <div className="text-xs text-slatejudge-400 mt-0.5">
                      {formatDateTime(ce.submittedAt)}
                    </div>
                  </div>
                </div>
                <p className="text-sm text-slatejudge-700 mt-3 line-clamp-2 pl-13 ml-13" style={{ marginLeft: 52 }}>
                  {ce.content}
                </p>
                {ce.attachments.length > 0 && (
                  <div className="flex items-center gap-2 mt-3" style={{ marginLeft: 52 }}>
                    <FileText className="w-3.5 h-3.5 text-slatejudge-400" />
                    <span className="text-xs text-slatejudge-500">
                      {ce.attachments.length} 个附件
                    </span>
                  </div>
                )}
                {ce.reviewComment && (
                  <div className="mt-3 p-3 bg-slatejudge-50 rounded-lg" style={{ marginLeft: 52 }}>
                    <div className="flex items-center gap-2 text-xs text-slatejudge-500 mb-1">
                      <PenLine className="w-3 h-3" />
                      {ce.reviewedBy} 审核意见
                    </div>
                    <p className="text-sm text-slatejudge-700">{ce.reviewComment}</p>
                  </div>
                )}
              </div>
              <div className="flex flex-col items-end gap-3 shrink-0">
                <StatusBadge status={ce.reviewResult} />
                <div className="flex items-center gap-1">
                  <button
                    className="p-2 hover:bg-judge-50 rounded-lg transition-colors text-judge-600"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedItem(ce);
                    }}
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  {isJudge && ce.reviewResult === 'pending' && (
                    <>
                      <button
                        className="p-2 hover:bg-green-50 rounded-lg transition-colors text-green-600"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedItem(ce);
                          setReviewDecision('accepted');
                          setShowReviewModal(true);
                        }}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>
                      <button
                        className="p-2 hover:bg-seal-50 rounded-lg transition-colors text-seal-600"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedItem(ce);
                          setReviewDecision('rejected');
                          setShowReviewModal(true);
                        }}
                      >
                        <XCircle className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showSubmitModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg animate-fade-in-up">
            <div className="p-5 border-b border-slatejudge-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slatejudge-900">提交质证意见</h3>
              <button
                onClick={() => setShowSubmitModal(false)}
                className="p-1.5 rounded-lg hover:bg-slatejudge-100 transition-colors"
              >
                <X className="w-5 h-5 text-slatejudge-500" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">
                  关联证据 <span className="text-seal-500">*</span>
                </label>
                <select
                  value={formData.evidenceId}
                  onChange={(e) => setFormData({ ...formData, evidenceId: e.target.value })}
                  className="w-full h-10 px-3 rounded-lg border border-slatejudge-300 focus:border-judge-500 focus:ring-2 focus:ring-judge-500/20 outline-none transition-all bg-white"
                >
                  <option value="">请选择证据</option>
                  {mockEvidenceList.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">
                  质证意见 <span className="text-seal-500">*</span>
                </label>
                <textarea
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  rows={5}
                  placeholder="请输入详细的质证意见，包括对证据真实性、合法性、关联性的看法..."
                  className="w-full px-3 py-2 rounded-lg border border-slatejudge-300 focus:border-judge-500 focus:ring-2 focus:ring-judge-500/20 outline-none transition-all resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">
                  附件上传
                </label>
                <div className="border-2 border-dashed border-slatejudge-300 rounded-lg p-6 text-center hover:border-judge-400 hover:bg-slatejudge-50 transition-colors cursor-pointer">
                  <Upload className="w-8 h-8 text-slatejudge-400 mx-auto mb-2" />
                  <p className="text-sm text-slatejudge-600">拖拽文件到此处或点击上传</p>
                  <p className="text-xs text-slatejudge-400 mt-1">支持 PDF、Word、图片等格式</p>
                </div>
              </div>
              <div className="p-3 bg-gilded-50 border border-gilded-200 rounded-lg">
                <div className="flex items-center gap-2 text-sm text-gilded-700">
                  <PenLine className="w-4 h-4" />
                  <span>提交后将使用您的私钥进行数字签名</span>
                </div>
              </div>
            </div>
            <div className="p-5 border-t border-slatejudge-200 flex justify-end gap-3">
              <button
                onClick={() => setShowSubmitModal(false)}
                className="h-10 px-5 rounded-lg border border-slatejudge-300 text-slatejudge-700 hover:bg-slatejudge-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={() => {
                  alert('质证意见已提交！（模拟）');
                  setShowSubmitModal(false);
                  setFormData({ evidenceId: '', content: '' });
                }}
                className="h-10 px-5 rounded-lg bg-gradient-to-r from-gilded-500 to-gilded-600 text-white font-medium hover:from-gilded-600 hover:to-gilded-700 transition-all"
              >
                签名并提交
              </button>
            </div>
          </div>
        </div>
      )}

      {showReviewModal && selectedItem && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg animate-fade-in-up">
            <div className="p-5 border-b border-slatejudge-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slatejudge-900">
                {reviewDecision === 'accepted' ? '通过质证意见' : '驳回质证意见'}
              </h3>
              <button
                onClick={() => setShowReviewModal(false)}
                className="p-1.5 rounded-lg hover:bg-slatejudge-100 transition-colors"
              >
                <X className="w-5 h-5 text-slatejudge-500" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className="p-3 bg-slatejudge-50 rounded-lg">
                <p className="text-xs text-slatejudge-500 mb-1">质证意见内容</p>
                <p className="text-sm text-slatejudge-700">{selectedItem.content}</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setReviewDecision('accepted')}
                  className={cn(
                    'flex-1 h-10 rounded-lg border-2 font-medium transition-all flex items-center justify-center gap-2',
                    reviewDecision === 'accepted'
                      ? 'border-green-500 bg-green-50 text-green-700'
                      : 'border-slatejudge-200 text-slatejudge-500 hover:bg-slatejudge-50'
                  )}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  通过
                </button>
                <button
                  onClick={() => setReviewDecision('rejected')}
                  className={cn(
                    'flex-1 h-10 rounded-lg border-2 font-medium transition-all flex items-center justify-center gap-2',
                    reviewDecision === 'rejected'
                      ? 'border-seal-500 bg-seal-50 text-seal-700'
                      : 'border-slatejudge-200 text-slatejudge-500 hover:bg-slatejudge-50'
                  )}
                >
                  <XCircle className="w-4 h-4" />
                  驳回
                </button>
              </div>
              <div>
                <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">
                  审核意见
                </label>
                <textarea
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  rows={3}
                  placeholder="请输入审核意见..."
                  className="w-full px-3 py-2 rounded-lg border border-slatejudge-300 focus:border-judge-500 focus:ring-2 focus:ring-judge-500/20 outline-none transition-all resize-none"
                />
              </div>
            </div>
            <div className="p-5 border-t border-slatejudge-200 flex justify-end gap-3">
              <button
                onClick={() => setShowReviewModal(false)}
                className="h-10 px-5 rounded-lg border border-slatejudge-300 text-slatejudge-700 hover:bg-slatejudge-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={() => {
                  alert(`质证意见已${reviewDecision === 'accepted' ? '通过' : '驳回'}！（模拟）`);
                  setShowReviewModal(false);
                  setReviewComment('');
                }}
                className={cn(
                  'h-10 px-5 rounded-lg font-medium text-white transition-all',
                  reviewDecision === 'accepted'
                    ? 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700'
                    : 'bg-gradient-to-r from-seal-500 to-seal-600 hover:from-seal-600 hover:to-seal-700'
                )}
              >
                确认裁决
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
