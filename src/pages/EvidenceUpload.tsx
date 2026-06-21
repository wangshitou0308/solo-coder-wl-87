import { useState, useCallback } from 'react';
import { Upload, X, FileText, Image, Film, Music, Mail, Database, FileQuestion, MapPin, Calendar, File } from 'lucide-react';
import { formatFileSize, cn } from '@/lib/utils';
import StatusBadge from '@/components/StatusBadge';
import type { EvidenceType } from '@shared/types';

const evidenceTypes: { value: EvidenceType; label: string; icon: typeof FileText }[] = [
  { value: 'document', label: '文档', icon: FileText },
  { value: 'image', label: '图片', icon: Image },
  { value: 'video', label: '视频', icon: Film },
  { value: 'audio', label: '音频', icon: Music },
  { value: 'email', label: '邮件', icon: Mail },
  { value: 'database', label: '数据库', icon: Database },
  { value: 'other', label: '其他', icon: FileQuestion },
];

const mockCases = [
  { id: '1', caseNumber: '(2024)京01民初123号', caseName: '某某科技公司合同纠纷案' },
  { id: '2', caseNumber: '(2024)京01民初456号', caseName: '知识产权侵权诉讼案' },
  { id: '3', caseNumber: '(2024)京02刑初789号', caseName: '网络诈骗刑事案件' },
];

interface UploadingFile {
  id: string;
  file: File;
  progress: number;
  status: 'uploading' | 'done' | 'error';
}

export default function EvidenceUpload() {
  const [isDragging, setIsDragging] = useState(false);
  const [files, setFiles] = useState<UploadingFile[]>([]);
  const [selectedCase, setSelectedCase] = useState('');
  const [evidenceType, setEvidenceType] = useState<EvidenceType>('document');
  const [collectionTime, setCollectionTime] = useState('');
  const [collectionLocation, setCollectionLocation] = useState('');
  const [description, setDescription] = useState('');

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const processFiles = useCallback((newFiles: FileList | File[]) => {
    const fileArray = Array.from(newFiles);
    const uploadingFiles: UploadingFile[] = fileArray.map((file) => ({
      id: Math.random().toString(36).substring(7),
      file,
      progress: 0,
      status: 'uploading',
    }));

    setFiles((prev) => [...prev, ...uploadingFiles]);

    uploadingFiles.forEach((uf) => {
      const interval = setInterval(() => {
        setFiles((prev) =>
          prev.map((f) => {
            if (f.id === uf.id) {
              const newProgress = Math.min(f.progress + Math.random() * 20, 100);
              if (newProgress >= 100) {
                clearInterval(interval);
                return { ...f, progress: 100, status: 'done' };
              }
              return { ...f, progress: newProgress };
            }
            return f;
          })
        );
      }, 300);
    });
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (e.dataTransfer.files) {
        processFiles(e.dataTransfer.files);
      }
    },
    [processFiles]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) {
        processFiles(e.target.files);
      }
    },
    [processFiles]
  );

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleSubmit = () => {
    alert('证据上传提交成功！（模拟）');
    setFiles([]);
    setSelectedCase('');
    setEvidenceType('document');
    setCollectionTime('');
    setCollectionLocation('');
    setDescription('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slatejudge-900">证据上传</h2>
        <p className="text-slatejudge-500 mt-1">上传电子证据文件并填写元数据信息</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={cn(
              'relative border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-300 cursor-pointer',
              isDragging
                ? 'border-judge-500 bg-judge-50'
                : 'border-slatejudge-300 bg-white hover:border-judge-400 hover:bg-slatejudge-50'
            )}
          >
            <input
              type="file"
              multiple
              onChange={handleFileInput}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div className="flex flex-col items-center">
              <div
                className={cn(
                  'w-16 h-16 rounded-full flex items-center justify-center mb-4 transition-colors',
                  isDragging ? 'bg-judge-100' : 'bg-slatejudge-100'
                )}
              >
                <Upload className={cn('w-8 h-8', isDragging ? 'text-judge-600' : 'text-slatejudge-400')} />
              </div>
              <p className={cn('text-base font-medium', isDragging ? 'text-judge-700' : 'text-slatejudge-700')}>
                拖拽文件到此处上传
              </p>
              <p className="text-sm text-slatejudge-400 mt-1">或点击选择文件</p>
              <p className="text-xs text-slatejudge-400 mt-3">
                支持 PDF、Word、图片、视频、音频等格式，单个文件最大 500MB
              </p>
            </div>
          </div>

          {files.length > 0 && (
            <div className="bg-white rounded-xl border border-slatejudge-200 p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-slatejudge-900">
                  文件列表 ({files.length})
                </h3>
                <button
                  onClick={() => setFiles([])}
                  className="text-sm text-seal-600 hover:text-seal-700"
                >
                  清空全部
                </button>
              </div>
              <div className="space-y-3">
                {files.map((f, index) => (
                  <div
                    key={f.id}
                    className="flex items-center gap-4 p-3 rounded-lg bg-slatejudge-50 animate-fade-in-up"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <div className="w-10 h-10 rounded-lg bg-white border border-slatejudge-200 flex items-center justify-center shrink-0">
                      <File className="w-5 h-5 text-judge-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-medium text-slatejudge-900 truncate">{f.file.name}</p>
                        <button
                          onClick={() => removeFile(f.id)}
                          className="p-1 hover:bg-slatejudge-200 rounded transition-colors shrink-0"
                        >
                          <X className="w-4 h-4 text-slatejudge-400" />
                        </button>
                      </div>
                      <div className="flex items-center gap-3 mt-1">
                        <span className="text-xs text-slatejudge-500">{formatFileSize(f.file.size)}</span>
                        {f.status === 'done' ? (
                          <StatusBadge status="verified" className="text-xs" />
                        ) : (
                          <span className="text-xs text-judge-600">上传中...</span>
                        )}
                      </div>
                      <div className="mt-2 h-1.5 bg-slatejudge-200 rounded-full overflow-hidden">
                        <div
                          className={cn(
                            'h-full rounded-full transition-all duration-300',
                            f.status === 'done' ? 'bg-green-500' : 'bg-judge-500'
                          )}
                          style={{ width: `${f.progress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-xl border border-slatejudge-200 p-6 h-fit">
          <h3 className="font-semibold text-slatejudge-900 mb-5">元数据信息</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">
                关联案件 <span className="text-seal-500">*</span>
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
              <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">
                证据类型 <span className="text-seal-500">*</span>
              </label>
              <div className="grid grid-cols-4 gap-2">
                {evidenceTypes.map((type) => {
                  const Icon = type.icon;
                  return (
                    <button
                      key={type.value}
                      type="button"
                      onClick={() => setEvidenceType(type.value)}
                      className={cn(
                        'flex flex-col items-center gap-1 p-2.5 rounded-lg border transition-all',
                        evidenceType === type.value
                          ? 'border-judge-500 bg-judge-50 text-judge-700'
                          : 'border-slatejudge-200 hover:border-slatejudge-300 text-slatejudge-500'
                      )}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="text-xs">{type.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">
                采集时间
              </label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slatejudge-400" />
                <input
                  type="datetime-local"
                  value={collectionTime}
                  onChange={(e) => setCollectionTime(e.target.value)}
                  className="w-full h-10 pl-10 pr-3 rounded-lg border border-slatejudge-300 focus:border-judge-500 focus:ring-2 focus:ring-judge-500/20 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">
                采集地点
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-2.5 w-4 h-4 text-slatejudge-400" />
                <input
                  type="text"
                  value={collectionLocation}
                  onChange={(e) => setCollectionLocation(e.target.value)}
                  placeholder="如：北京市朝阳区..."
                  className="w-full h-10 pl-10 pr-3 rounded-lg border border-slatejudge-300 focus:border-judge-500 focus:ring-2 focus:ring-judge-500/20 outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">
                证据描述
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="请输入证据的详细描述..."
                className="w-full px-3 py-2 rounded-lg border border-slatejudge-300 focus:border-judge-500 focus:ring-2 focus:ring-judge-500/20 outline-none transition-all resize-none"
              />
            </div>

            <button
              onClick={handleSubmit}
              disabled={files.length === 0 || !selectedCase}
              className={cn(
                'w-full h-11 rounded-lg font-medium text-white transition-all',
                files.length > 0 && selectedCase
                  ? 'bg-gradient-to-r from-judge-500 to-judge-700 hover:from-judge-600 hover:to-judge-800 shadow-judge-glow'
                  : 'bg-slatejudge-300 cursor-not-allowed'
              )}
            >
              <span className="flex items-center justify-center gap-2">
                <Upload className="w-4 h-4" />
                提交上传
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
