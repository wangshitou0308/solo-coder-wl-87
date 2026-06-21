import { useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import {
  ShieldCheck,
  Upload,
  Fingerprint,
  GitBranch,
  Package,
  CheckCircle2,
  XCircle,
  FileText,
  Clock,
  Copy,
  Loader2,
} from 'lucide-react';
import { cn, formatFileSize, truncateHash, copyToClipboard, formatDateTime } from '@/lib/utils';
import StatusBadge from '@/components/StatusBadge';

export default function VerifyTool() {
  const [activeTab, setActiveTab] = useState('hash');
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slatejudge-900">验证工具</h2>
        <p className="text-slatejudge-500 mt-1">验证证据哈希、区块链完整性和示证包</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="hash">
            <Fingerprint className="w-4 h-4" />
            哈希验证
          </TabsTrigger>
          <TabsTrigger value="chain">
            <GitBranch className="w-4 h-4" />
            链验证
          </TabsTrigger>
          <TabsTrigger value="package">
            <Package className="w-4 h-4" />
            示证包验证
          </TabsTrigger>
        </TabsList>

        <TabsContent value="hash" className="mt-5">
          <HashVerifyTab />
        </TabsContent>
        <TabsContent value="chain" className="mt-5">
          <ChainVerifyTab />
        </TabsContent>
        <TabsContent value="package" className="mt-5">
          <PackageVerifyTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function HashVerifyTab() {
  const [file, setFile] = useState<File | null>(null);
  const [computedHash, setComputedHash] = useState('');
  const [chainHash, setChainHash] = useState('');
  const [isComputing, setIsComputing] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleFile = async (f: File | null) => {
    setFile(f);
    if (f) {
      setIsComputing(true);
      setComputedHash('');
      await new Promise((r) => setTimeout(r, 800));
      const fakeHash = '0x' + Array.from({ length: 64 }, () =>
        '0123456789abcdef'[Math.floor(Math.random() * 16)]
      ).join('');
      setComputedHash(fakeHash);
      setIsComputing(false);
    }
  };

  const handleCopy = async () => {
    if (computedHash) {
      const ok = await copyToClipboard(computedHash);
      if (ok) {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    }
  };

  const match = computedHash && chainHash && computedHash.toLowerCase() === chainHash.toLowerCase();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-xl border border-slatejudge-200 p-6">
        <h3 className="font-semibold text-slatejudge-900 mb-4 flex items-center gap-2">
          <Upload className="w-5 h-5 text-judge-600" />
          上传文件计算哈希
        </h3>
        <div
          className={cn(
            'border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer',
            file ? 'border-judge-400 bg-judge-50' : 'border-slatejudge-300 hover:border-judge-400 hover:bg-slatejudge-50'
          )}
          onClick={() => document.getElementById('hash-file-input')?.click()}
        >
          <input
            id="hash-file-input"
            type="file"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0] || null)}
          />
          {file ? (
            <div>
              <FileText className="w-10 h-10 text-judge-600 mx-auto mb-3" />
              <p className="font-medium text-slatejudge-900">{file.name}</p>
              <p className="text-sm text-slatejudge-500 mt-1">{formatFileSize(file.size)}</p>
            </div>
          ) : (
            <div>
              <Upload className="w-10 h-10 text-slatejudge-400 mx-auto mb-3" />
              <p className="text-slatejudge-700 font-medium">点击或拖拽文件到此处</p>
              <p className="text-sm text-slatejudge-400 mt-1">任意格式文件均可</p>
            </div>
          )}
        </div>

        {isComputing && (
          <div className="mt-4 flex items-center gap-2 text-sm text-judge-600">
            <Loader2 className="w-4 h-4 animate-spin" />
            正在计算 SHA-256 哈希...
          </div>
        )}

        {computedHash && !isComputing && (
          <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-xl">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-green-700">计算结果 (SHA-256)</label>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 text-xs text-green-700 hover:text-green-800"
              >
                {copied ? <><CheckCircle2 className="w-3 h-3" /> 已复制</> : <><Copy className="w-3 h-3" /> 复制</>}
              </button>
            </div>
            <code className="block text-xs font-mono break-all text-green-800">{computedHash}</code>
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slatejudge-200 p-6">
        <h3 className="font-semibold text-slatejudge-900 mb-4 flex items-center gap-2">
          <Fingerprint className="w-5 h-5 text-gilded-600" />
          链上哈希对比
        </h3>
        <div>
          <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">输入链上记录的哈希值</label>
          <textarea
            value={chainHash}
            onChange={(e) => setChainHash(e.target.value)}
            rows={3}
            placeholder="粘贴从区块链或证据链中获取的 SHA-256 哈希值..."
            className="w-full px-3 py-2 rounded-lg border border-slatejudge-300 focus:border-judge-500 focus:ring-2 focus:ring-judge-500/20 outline-none transition-all resize-none font-mono text-xs"
          />
        </div>

        {computedHash && chainHash && (
          <div
            className={cn(
              'mt-6 p-5 rounded-xl border-2 animate-fade-in',
              match
                ? 'bg-green-50 border-green-300'
                : 'bg-seal-50 border-seal-300'
            )}
          >
            <div className="flex items-center gap-3">
              {match ? (
                <CheckCircle2 className="w-12 h-12 text-green-600" />
              ) : (
                <XCircle className="w-12 h-12 text-seal-600" />
              )}
              <div>
                <p className={cn('text-xl font-bold', match ? 'text-green-700' : 'text-seal-700')}>
                  {match ? '哈希匹配验证通过' : '哈希不匹配'}
                </p>
                <p className={cn('text-sm mt-0.5', match ? 'text-green-600' : 'text-seal-600')}>
                  {match
                    ? '文件完整未被篡改，与链上记录一致'
                    : '文件可能已被篡改，与链上记录不一致，请核查'}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ChainVerifyTab() {
  const [evidenceId, setEvidenceId] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState<null | { passed: boolean; nodes: { id: string; seq: number; status: 'valid' | 'invalid'; hash: string; time: string; signer: string }[] }>(null);

  const handleVerify = async () => {
    if (!evidenceId) return;
    setVerifying(true);
    setResult(null);
    await new Promise((r) => setTimeout(r, 1200));
    setResult({
      passed: true,
      nodes: [
        { id: 'n1', seq: 1, status: 'valid', hash: '0x1111...aaaa', time: '2024-05-15 10:30:00', signer: '张调查员' },
        { id: 'n2', seq: 2, status: 'valid', hash: '0x2222...bbbb', time: '2024-05-15 11:00:00', signer: '张调查员' },
        { id: 'n3', seq: 3, status: 'valid', hash: '0x3333...cccc', time: '2024-05-15 14:00:00', signer: '李证据管理员' },
        { id: 'n4', seq: 4, status: 'valid', hash: '0x4444...dddd', time: '2024-05-16 09:30:00', signer: '王律师' },
      ],
    });
    setVerifying(false);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slatejudge-200 p-6">
        <h3 className="font-semibold text-slatejudge-900 mb-4 flex items-center gap-2">
          <GitBranch className="w-5 h-5 text-judge-600" />
          区块链完整性验证
        </h3>
        <div className="flex gap-3">
          <div className="flex-1">
            <input
              type="text"
              value={evidenceId}
              onChange={(e) => setEvidenceId(e.target.value)}
              placeholder="输入证据 ID，例如：EVD-2024-0001"
              className="w-full h-11 px-4 rounded-lg border border-slatejudge-300 focus:border-judge-500 focus:ring-2 focus:ring-judge-500/20 outline-none transition-all"
            />
          </div>
          <button
            onClick={handleVerify}
            disabled={!evidenceId || verifying}
            className={cn(
              'h-11 px-6 rounded-lg font-medium text-white flex items-center gap-2 transition-all',
              evidenceId && !verifying
                ? 'bg-gradient-to-r from-judge-500 to-judge-700 hover:from-judge-600 hover:to-judge-800 shadow-judge-glow'
                : 'bg-slatejudge-300 cursor-not-allowed'
            )}
          >
            {verifying ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> 验证中...</>
            ) : (
              <><ShieldCheck className="w-4 h-4" /> 开始验证</>
            )}
          </button>
        </div>
      </div>

      {result && (
        <div className="space-y-4 animate-fade-in-up">
          <div
            className={cn(
              'p-5 rounded-xl border-2',
              result.passed ? 'bg-green-50 border-green-300' : 'bg-seal-50 border-seal-300'
            )}
          >
            <div className="flex items-center gap-3">
              {result.passed ? (
                <CheckCircle2 className="w-12 h-12 text-green-600" />
              ) : (
                <XCircle className="w-12 h-12 text-seal-600" />
              )}
              <div>
                <p className={cn('text-xl font-bold', result.passed ? 'text-green-700' : 'text-seal-700')}>
                  {result.passed ? '链验证通过' : '链验证失败'}
                </p>
                <p className={cn('text-sm mt-0.5', result.passed ? 'text-green-600' : 'text-seal-600')}>
                  共验证 {result.nodes.length} 个节点，{result.nodes.filter((n) => n.status === 'valid').length} 个有效
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slatejudge-200 overflow-hidden">
            <div className="px-5 py-3 border-b border-slatejudge-200 bg-slatejudge-50">
              <p className="font-semibold text-slatejudge-900 text-sm">节点验证详情</p>
            </div>
            <div className="divide-y divide-slatejudge-100">
              {result.nodes.map((n, i) => (
                <div key={n.id} className="px-5 py-3 flex items-center gap-4 animate-fade-in-up" style={{ animationDelay: `${i * 0.08}s` }}>
                  <div className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold',
                    n.status === 'valid' ? 'bg-green-500' : 'bg-seal-500'
                  )}>
                    {n.seq}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <code className="text-xs font-mono text-slatejudge-700">{truncateHash(n.hash, 6)}</code>
                      <StatusBadge status={n.status === 'valid' ? 'verified' : 'compromised'} />
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slatejudge-500 mt-0.5">
                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{n.time}</span>
                      <span>·</span>
                      <span>{n.signer}</span>
                    </div>
                  </div>
                  {n.status === 'valid' ? (
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                  ) : (
                    <XCircle className="w-5 h-5 text-seal-500" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PackageVerifyTab() {
  const [file, setFile] = useState<File | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState<null | { passed: boolean; hash: string; signature: string; evidenceCount: number; time: string; genBy: string }>(null);

  const handleFile = async (f: File | null) => {
    setFile(f);
    setResult(null);
    if (f) {
      setVerifying(true);
      await new Promise((r) => setTimeout(r, 1500));
      setResult({
        passed: true,
        hash: '0xaaabbbcccdddeeefff1234567890abcdef1234567890abcdef1234567890abcdef',
        signature: 'sig_pkg_verification_001',
        evidenceCount: 5,
        time: formatDateTime(new Date().toISOString()),
        genBy: '王律师',
      });
      setVerifying(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="bg-white rounded-xl border border-slatejudge-200 p-6">
        <h3 className="font-semibold text-slatejudge-900 mb-4 flex items-center gap-2">
          <Package className="w-5 h-5 text-gilded-600" />
          上传示证包
        </h3>
        <div
          className={cn(
            'border-2 border-dashed rounded-xl p-10 text-center transition-colors cursor-pointer',
            file ? 'border-gilded-400 bg-gilded-50' : 'border-slatejudge-300 hover:border-gilded-400 hover:bg-slatejudge-50'
          )}
          onClick={() => document.getElementById('pkg-file-input')?.click()}
        >
          <input
            id="pkg-file-input"
            type="file"
            accept=".zip"
            className="hidden"
            onChange={(e) => handleFile(e.target.files?.[0] || null)}
          />
          {file ? (
            <div>
              <Package className="w-12 h-12 text-gilded-600 mx-auto mb-3" />
              <p className="font-medium text-slatejudge-900">{file.name}</p>
              <p className="text-sm text-slatejudge-500 mt-1">{formatFileSize(file.size)}</p>
            </div>
          ) : (
            <div>
              <Upload className="w-12 h-12 text-slatejudge-400 mx-auto mb-3" />
              <p className="text-slatejudge-700 font-medium">上传示证包 ZIP 文件</p>
              <p className="text-sm text-slatejudge-400 mt-1">系统将自动验证哈希、签名和内容完整性</p>
            </div>
          )}
        </div>
        {verifying && (
          <div className="mt-4 flex items-center gap-2 text-sm text-gilded-700">
            <Loader2 className="w-4 h-4 animate-spin" />
            正在验证示证包完整性与签名...
          </div>
        )}
      </div>

      {result && (
        <div className="bg-white rounded-xl border border-slatejudge-200 p-6 animate-slide-in-right">
          <div
            className={cn(
              'p-4 rounded-xl border-2 mb-5',
              result.passed ? 'bg-green-50 border-green-300' : 'bg-seal-50 border-seal-300'
            )}
          >
            <div className="flex items-center gap-3">
              {result.passed ? (
                <CheckCircle2 className="w-10 h-10 text-green-600" />
              ) : (
                <XCircle className="w-10 h-10 text-seal-600" />
              )}
              <div>
                <p className={cn('text-lg font-bold', result.passed ? 'text-green-700' : 'text-seal-700')}>
                  {result.passed ? '示证包验证通过' : '示证包验证失败'}
                </p>
                <p className={cn('text-sm', result.passed ? 'text-green-600' : 'text-seal-600')}>
                  {result.passed ? '签名有效、内容完整、未被篡改' : '包文件可能已损坏或被篡改'}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between py-2 border-b border-slatejudge-100">
              <span className="text-sm text-slatejudge-500">包哈希</span>
              <code className="text-xs font-mono text-slatejudge-800">{truncateHash(result.hash)}</code>
            </div>
            <div className="flex justify-between py-2 border-b border-slatejudge-100">
              <span className="text-sm text-slatejudge-500">数字签名</span>
              <code className="text-xs font-mono text-slatejudge-800">{result.signature}</code>
            </div>
            <div className="flex justify-between py-2 border-b border-slatejudge-100">
              <span className="text-sm text-slatejudge-500">证据数量</span>
              <span className="text-sm font-medium text-slatejudge-900">{result.evidenceCount} 个</span>
            </div>
            <div className="flex justify-between py-2 border-b border-slatejudge-100">
              <span className="text-sm text-slatejudge-500">生成人</span>
              <span className="text-sm font-medium text-slatejudge-900">{result.genBy}</span>
            </div>
            <div className="flex justify-between py-2">
              <span className="text-sm text-slatejudge-500">验证时间</span>
              <span className="text-sm font-medium text-slatejudge-900">{result.time}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
