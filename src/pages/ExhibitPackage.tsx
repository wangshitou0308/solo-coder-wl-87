import { useState } from 'react';
import { Package, ChevronDown, ChevronRight, Check, Download, Plus, FileText, Clock, Loader2 } from 'lucide-react';
import { formatFileSize, formatDateTime, cn } from '@/lib/utils';
import StatusBadge from '@/components/StatusBadge';
import type { ExhibitPackage as EPType } from '@shared/types';

const mockCases = [
  { id: '1', caseNumber: '(2024)京01民初123号', caseName: '某某科技公司合同纠纷案' },
  { id: '2', caseNumber: '(2024)京01民初456号', caseName: '知识产权侵权诉讼案' },
  { id: '3', caseNumber: '(2024)京02刑初789号', caseName: '网络诈骗刑事案件' },
];

const evidenceTree = [
  {
    id: 'cat1',
    name: '文档类证据',
    children: [
      { id: 'e1', name: '合同扫描件_最终版.pdf', size: 2457600 },
      { id: 'e2', name: '补充协议.pdf', size: 1048576 },
      { id: 'e3', name: '邮件往来记录.pdf', size: 524288 },
    ],
  },
  {
    id: 'cat2',
    name: '图片类证据',
    children: [
      { id: 'e4', name: '现场照片_001.jpg', size: 4194304 },
      { id: 'e5', name: '现场照片_002.jpg', size: 3932160 },
    ],
  },
  {
    id: 'cat3',
    name: '音视频证据',
    children: [
      { id: 'e6', name: '通话录音_20240510.mp3', size: 15728640 },
      { id: 'e7', name: '监控视频_20240508.mp4', size: 524288000 },
    ],
  },
];

const mockPackages: EPType[] = [
  {
    id: 'pkg1',
    caseId: '1',
    generatedBy: '王律师',
    generatedAt: '2024-05-18T10:00:00Z',
    evidenceIds: ['e1', 'e2', 'e4'],
    includeOriginalFiles: true,
    includeChainDiagram: true,
    includeCrossExaminations: true,
    includeAuditTrail: false,
    packageHash: '0xaaaabbbbccccddddeeeeffff',
    signature: 'sig_pkg_001',
    filePath: '/packages/pkg1.zip',
    fileSize: 25690112,
  },
  {
    id: 'pkg2',
    caseId: '1',
    generatedBy: '刘法官',
    generatedAt: '2024-05-17T14:30:00Z',
    evidenceIds: ['e1', 'e6'],
    includeOriginalFiles: false,
    includeChainDiagram: true,
    includeCrossExaminations: true,
    includeAuditTrail: true,
    packageHash: '0x111122223333444455556666',
    signature: 'sig_pkg_002',
    filePath: '/packages/pkg2.zip',
    fileSize: 10485760,
  },
];

export default function ExhibitPackage() {
  const [selectedCase, setSelectedCase] = useState('');
  const [expandedCats, setExpandedCats] = useState<string[]>(['cat1', 'cat2', 'cat3']);
  const [selectedEvidence, setSelectedEvidence] = useState<string[]>([]);
  const [options, setOptions] = useState({
    original: true,
    hashList: true,
    chainDiagram: true,
    crossExaminations: false,
    auditTrail: false,
  });
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);

  const toggleCategory = (catId: string) => {
    setExpandedCats((prev) =>
      prev.includes(catId) ? prev.filter((c) => c !== catId) : [...prev, catId]
    );
  };

  const toggleEvidence = (evId: string) => {
    setSelectedEvidence((prev) =>
      prev.includes(evId) ? prev.filter((id) => id !== evId) : [...prev, evId]
    );
  };

  const toggleCategoryAll = (cat: typeof evidenceTree[0]) => {
    const childIds = cat.children.map((c) => c.id);
    const allSelected = childIds.every((id) => selectedEvidence.includes(id));
    if (allSelected) {
      setSelectedEvidence((prev) => prev.filter((id) => !childIds.includes(id)));
    } else {
      setSelectedEvidence((prev) => Array.from(new Set([...prev, ...childIds])));
    }
  };

  const handleGenerate = () => {
    setGenerating(true);
    setProgress(0);
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setGenerating(false);
            alert('示证包生成成功！（模拟）');
          }, 300);
          return 100;
        }
        return p + Math.random() * 15;
      });
    }, 200);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slatejudge-900">示证包</h2>
        <p className="text-slatejudge-500 mt-1">生成包含证据、哈希清单、链图等内容的示证包</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-xl border border-slatejudge-200 p-5">
            <h3 className="font-semibold text-slatejudge-900 mb-4 flex items-center gap-2">
              <Package className="w-5 h-5 text-judge-600" />
              示证包配置
            </h3>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">
                  选择案件 <span className="text-seal-500">*</span>
                </label>
                <select
                  value={selectedCase}
                  onChange={(e) => setSelectedCase(e.target.value)}
                  className="w-full h-10 px-3 rounded-lg border border-slatejudge-300 focus:border-judge-500 focus:ring-2 focus:ring-judge-500/20 outline-none transition-all bg-white"
                >
                  <option value="">请选择案件</option>
                  {mockCases.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.caseNumber} - {c.caseName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slatejudge-700 mb-2">
                  选择证据 <span className="text-slatejudge-400">（已选 {selectedEvidence.length} 项）</span>
                </label>
                <div className="border border-slatejudge-200 rounded-lg overflow-hidden max-h-80 overflow-y-auto">
                  {evidenceTree.map((cat) => {
                    const allSelected = cat.children.every((c) => selectedEvidence.includes(c.id));
                    const someSelected = cat.children.some((c) => selectedEvidence.includes(c.id));
                    const isExpanded = expandedCats.includes(cat.id);
                    return (
                      <div key={cat.id} className="border-b border-slatejudge-100 last:border-b-0">
                        <div
                          className="flex items-center gap-2 px-4 py-2.5 bg-slatejudge-50 cursor-pointer hover:bg-slatejudge-100 transition-colors"
                          onClick={() => toggleCategory(cat.id)}
                        >
                          {isExpanded ? (
                            <ChevronDown className="w-4 h-4 text-slatejudge-400" />
                          ) : (
                            <ChevronRight className="w-4 h-4 text-slatejudge-400" />
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleCategoryAll(cat);
                            }}
                            className={cn(
                              'w-4 h-4 rounded border-2 flex items-center justify-center transition-colors',
                              allSelected
                                ? 'bg-judge-500 border-judge-500'
                                : someSelected
                                ? 'bg-judge-300 border-judge-300'
                                : 'border-slatejudge-300 hover:border-judge-400'
                            )}
                          >
                            {(allSelected || someSelected) && <Check className="w-3 h-3 text-white" />}
                          </button>
                          <FileText className="w-4 h-4 text-judge-500" />
                          <span className="font-medium text-sm text-slatejudge-800">{cat.name}</span>
                          <span className="text-xs text-slatejudge-400 ml-auto">
                            {cat.children.filter((c) => selectedEvidence.includes(c.id)).length}/{cat.children.length}
                          </span>
                        </div>
                        {isExpanded && (
                          <div className="divide-y divide-slatejudge-50">
                            {cat.children.map((ev) => (
                              <div
                                key={ev.id}
                                className="flex items-center gap-3 px-4 py-2.5 pl-10 hover:bg-slatejudge-50 cursor-pointer transition-colors"
                                onClick={() => toggleEvidence(ev.id)}
                              >
                                <button
                                  className={cn(
                                    'w-4 h-4 rounded border-2 flex items-center justify-center transition-colors shrink-0',
                                    selectedEvidence.includes(ev.id)
                                      ? 'bg-judge-500 border-judge-500'
                                      : 'border-slatejudge-300 hover:border-judge-400'
                                  )}
                                >
                                  {selectedEvidence.includes(ev.id) && <Check className="w-3 h-3 text-white" />}
                                </button>
                                <FileText className="w-4 h-4 text-slatejudge-400 shrink-0" />
                                <span className="text-sm text-slatejudge-700 truncate flex-1">{ev.name}</span>
                                <span className="text-xs text-slatejudge-400 shrink-0">{formatFileSize(ev.size)}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slatejudge-700 mb-2">
                  包含内容
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { key: 'original', label: '原始证据文件' },
                    { key: 'hashList', label: '哈希清单' },
                    { key: 'chainDiagram', label: '链图可视化' },
                    { key: 'crossExaminations', label: '质证记录' },
                    { key: 'auditTrail', label: '审计轨迹' },
                  ].map((opt) => (
                    <label
                      key={opt.key}
                      className="flex items-center gap-2 p-3 rounded-lg border border-slatejudge-200 hover:bg-slatejudge-50 cursor-pointer transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setOptions((prev) => ({ ...prev, [opt.key]: !prev[opt.key as keyof typeof prev] }))
                        }
                        className={cn(
                          'w-4 h-4 rounded border-2 flex items-center justify-center transition-colors shrink-0',
                          options[opt.key as keyof typeof options]
                            ? 'bg-gilded-500 border-gilded-500'
                            : 'border-slatejudge-300 hover:border-gilded-400'
                        )}
                      >
                        {options[opt.key as keyof typeof options] && <Check className="w-3 h-3 text-white" />}
                      </button>
                      <span className="text-sm text-slatejudge-700">{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {generating && (
                <div className="p-4 bg-judge-50 border border-judge-200 rounded-lg">
                  <div className="flex items-center gap-3 mb-2">
                    <Loader2 className="w-5 h-5 text-judge-600 animate-spin" />
                    <span className="text-sm font-medium text-judge-700">正在生成示证包...</span>
                    <span className="ml-auto text-sm font-bold text-judge-600">{Math.round(progress)}%</span>
                  </div>
                  <div className="h-2 bg-judge-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-judge-500 to-judge-600 rounded-full transition-all duration-200"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>
              )}

              <button
                onClick={handleGenerate}
                disabled={!selectedCase || selectedEvidence.length === 0 || generating}
                className={cn(
                  'w-full h-11 rounded-lg font-medium text-white transition-all flex items-center justify-center gap-2',
                  selectedCase && selectedEvidence.length > 0 && !generating
                    ? 'bg-gradient-to-r from-judge-500 to-judge-700 hover:from-judge-600 hover:to-judge-800 shadow-judge-glow'
                    : 'bg-slatejudge-300 cursor-not-allowed'
                )}
              >
                {generating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    生成中...
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4" />
                    生成示证包
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slatejudge-200 p-5 h-fit">
          <h3 className="font-semibold text-slatejudge-900 mb-4 flex items-center gap-2">
            <Package className="w-5 h-5 text-gilded-600" />
            已生成示证包
          </h3>
          <div className="space-y-3">
            {mockPackages.map((pkg, index) => (
              <div
                key={pkg.id}
                className="p-4 rounded-xl border border-slatejudge-200 hover:border-judge-300 hover:bg-slatejudge-50 transition-all animate-fade-in-up"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-lg bg-gilded-100 flex items-center justify-center">
                      <Package className="w-5 h-5 text-gilded-600" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slatejudge-900">{pkg.id.toUpperCase()}.zip</p>
                      <div className="flex items-center gap-1 text-xs text-slatejudge-400 mt-0.5">
                        <Clock className="w-3 h-3" />
                        {formatDateTime(pkg.generatedAt)}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs text-slatejudge-500 mb-3">
                  <span>{formatFileSize(pkg.fileSize)}</span>
                  <span>·</span>
                  <span>{pkg.evidenceIds.length} 个证据</span>
                  <span>·</span>
                  <span>{pkg.generatedBy}</span>
                </div>
                <div className="flex flex-wrap gap-1 mb-3">
                  {pkg.includeOriginalFiles && <StatusBadge status="active" className="text-xs">原件</StatusBadge>}
                  {pkg.includeChainDiagram && <StatusBadge status="verified" className="text-xs">链图</StatusBadge>}
                  {pkg.includeCrossExaminations && <StatusBadge status="pending" className="text-xs">质证</StatusBadge>}
                  {pkg.includeAuditTrail && <StatusBadge status="medium" className="text-xs">审计</StatusBadge>}
                </div>
                <button className="w-full h-9 rounded-lg bg-judge-50 hover:bg-judge-100 text-judge-600 text-sm font-medium flex items-center justify-center gap-1.5 transition-colors">
                  <Download className="w-4 h-4" />
                  下载示证包
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
