import { useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import { AlertTriangle, Play, X, CheckCircle2, Clock, FileText, Activity, RefreshCw, Zap } from 'lucide-react';
import StatusBadge from '@/components/StatusBadge';
import { formatDateTime, cn } from '@/lib/utils';
import type { Alert, InspectionRecord } from '@shared/types';

const alertTypeLabels: Record<string, string> = {
  chain_break: '链断裂',
  hash_mismatch: '哈希不匹配',
  signature_invalid: '签名无效',
  unauthorized_access: '未授权访问',
};

const mockAlerts: Alert[] = [
  {
    id: 'a1',
    alertType: 'chain_break',
    severity: 'critical',
    caseId: '1',
    evidenceId: 'e1',
    chainNodeId: 'n5',
    description: '检测到链断裂 - 节点#128与前驱节点哈希不匹配，链完整性遭到破坏',
    detectedAt: '2024-05-18T08:30:00Z',
    handledBy: null,
    handledAt: null,
    handleResult: null,
    status: 'pending',
  },
  {
    id: 'a2',
    alertType: 'hash_mismatch',
    severity: 'high',
    caseId: '2',
    evidenceId: 'e3',
    chainNodeId: 'n8',
    description: '证据EVD-2024-0045哈希校验失败，存储文件与链上哈希值不一致',
    detectedAt: '2024-05-18T07:45:00Z',
    handledBy: null,
    handledAt: null,
    handleResult: null,
    status: 'pending',
  },
  {
    id: 'a3',
    alertType: 'signature_invalid',
    severity: 'medium',
    caseId: null,
    evidenceId: null,
    chainNodeId: null,
    description: '审计日志LOG-2024-0512签名验证异常，建议核查日志完整性',
    detectedAt: '2024-05-17T22:00:00Z',
    handledBy: '李证据管理员',
    handledAt: '2024-05-18T06:00:00Z',
    handleResult: '经核查为系统临时网络波动导致，日志数据完整',
    status: 'handled',
  },
  {
    id: 'a4',
    alertType: 'unauthorized_access',
    severity: 'low',
    caseId: null,
    evidenceId: null,
    chainNodeId: null,
    description: '检测到可疑登录尝试 - IP: 192.168.1.105，5分钟内连续失败5次',
    detectedAt: '2024-05-17T20:30:00Z',
    handledBy: '陈审计员',
    handledAt: '2024-05-17T21:00:00Z',
    handleResult: '已封禁该IP，确认是测试环境误操作',
    status: 'dismissed',
  },
];

const mockInspections: InspectionRecord[] = [
  {
    id: 'insp1',
    startedAt: '2024-05-18T08:00:00Z',
    finishedAt: '2024-05-18T08:02:15Z',
    triggeredBy: 'scheduled',
    totalNodes: 170,
    validNodes: 168,
    invalidNodes: 2,
    alertsGenerated: 2,
    result: 'failed',
  },
  {
    id: 'insp2',
    startedAt: '2024-05-17T20:00:00Z',
    finishedAt: '2024-05-17T20:01:45Z',
    triggeredBy: 'scheduled',
    totalNodes: 168,
    validNodes: 168,
    invalidNodes: 0,
    alertsGenerated: 0,
    result: 'passed',
  },
  {
    id: 'insp3',
    startedAt: '2024-05-17T14:30:00Z',
    finishedAt: '2024-05-17T14:31:20Z',
    triggeredBy: 'manual',
    totalNodes: 165,
    validNodes: 164,
    invalidNodes: 1,
    alertsGenerated: 1,
    result: 'failed',
  },
  {
    id: 'insp4',
    startedAt: '2024-05-17T08:00:00Z',
    finishedAt: '2024-05-17T08:01:30Z',
    triggeredBy: 'scheduled',
    totalNodes: 165,
    validNodes: 165,
    invalidNodes: 0,
    alertsGenerated: 0,
    result: 'passed',
  },
];

const severityBg: Record<string, string> = {
  critical: 'bg-seal-50 border-l-4 border-seal-500',
  high: 'bg-orange-50 border-l-4 border-orange-500',
  medium: 'bg-yellow-50 border-l-4 border-yellow-500',
  low: 'bg-slatejudge-100 border-l-4 border-slatejudge-400',
};

export default function Inspection() {
  const [activeTab, setActiveTab] = useState('alerts');
  const [showHandleModal, setShowHandleModal] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [handleResult, setHandleResult] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [runProgress, setRunProgress] = useState(0);

  const handleRunInspection = () => {
    setIsRunning(true);
    setRunProgress(0);
    const interval = setInterval(() => {
      setRunProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setIsRunning(false);
            alert('巡检完成！（模拟）');
          }, 300);
          return 100;
        }
        return p + Math.random() * 20;
      });
    }, 200);
  };

  const pendingAlerts = mockAlerts.filter((a) => a.status === 'pending');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slatejudge-900">巡检中心</h2>
          <p className="text-slatejudge-500 mt-1">管理系统预警和执行区块链巡检</p>
        </div>
        <button
          onClick={handleRunInspection}
          disabled={isRunning}
          className={cn(
            'h-10 px-5 rounded-lg font-medium flex items-center gap-2 transition-all',
            isRunning
              ? 'bg-slatejudge-200 text-slatejudge-500 cursor-not-allowed'
              : 'bg-gradient-to-r from-judge-500 to-judge-700 text-white hover:from-judge-600 hover:to-judge-800 shadow-judge-glow'
          )}
        >
          {isRunning ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              巡检中 {Math.round(runProgress)}%
            </>
          ) : (
            <>
              <Zap className="w-4 h-4" />
              手动触发巡检
            </>
          )}
        </button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="alerts">
            <AlertTriangle className="w-4 h-4" />
            预警管理
            {pendingAlerts.length > 0 && (
              <span className="ml-1.5 px-1.5 py-0.5 text-xs bg-seal-500 text-white rounded-full">
                {pendingAlerts.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="history">
            <Activity className="w-4 h-4" />
            巡检历史
          </TabsTrigger>
        </TabsList>

        <TabsContent value="alerts" className="mt-5">
          <div className="grid grid-cols-1 gap-4">
            {mockAlerts.map((alert, index) => (
              <div
                key={alert.id}
                className={cn(
                  'rounded-xl p-5 transition-all animate-fade-in-up',
                  severityBg[alert.severity]
                )}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center flex-wrap gap-2 mb-2">
                      <StatusBadge status={alert.severity as 'critical' | 'high' | 'medium' | 'low'} />
                      <span className="px-2 py-0.5 text-xs bg-white/60 rounded-full font-medium text-slatejudge-700">
                        {alertTypeLabels[alert.alertType]}
                      </span>
                      <StatusBadge status={alert.status as 'pending' | 'handled' | 'dismissed'} />
                    </div>
                    <p className="text-sm font-medium text-slatejudge-900 mb-2">{alert.description}</p>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slatejudge-500">
                      {alert.evidenceId && (
                        <div className="flex items-center gap-1">
                          <FileText className="w-3 h-3" />
                          证据 #{alert.evidenceId}
                        </div>
                      )}
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatDateTime(alert.detectedAt)}
                      </div>
                      {alert.handledBy && (
                        <span>处理人：{alert.handledBy}</span>
                      )}
                    </div>
                    {alert.handleResult && (
                      <div className="mt-3 p-3 bg-white/60 rounded-lg">
                        <p className="text-xs text-slatejudge-500 mb-1">处理结果</p>
                        <p className="text-sm text-slatejudge-700">{alert.handleResult}</p>
                      </div>
                    )}
                  </div>
                  {alert.status === 'pending' && (
                    <button
                      onClick={() => {
                        setSelectedAlert(alert);
                        setShowHandleModal(true);
                      }}
                      className="shrink-0 h-9 px-4 rounded-lg bg-white hover:bg-slatejudge-50 text-judge-600 text-sm font-medium flex items-center gap-1.5 border border-slatejudge-200 transition-colors"
                    >
                      <Play className="w-4 h-4" />
                      处理
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="history" className="mt-5">
          <div className="bg-white rounded-xl border border-slatejudge-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slatejudge-50 border-b border-slatejudge-200">
                  <tr>
                    <th className="px-5 py-3 text-left text-xs font-medium text-slatejudge-500 uppercase">开始时间</th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-slatejudge-500 uppercase">触发方式</th>
                    <th className="px-5 py-3 text-center text-xs font-medium text-slatejudge-500 uppercase">节点总数</th>
                    <th className="px-5 py-3 text-center text-xs font-medium text-slatejudge-500 uppercase">有效</th>
                    <th className="px-5 py-3 text-center text-xs font-medium text-slatejudge-500 uppercase">失效</th>
                    <th className="px-5 py-3 text-center text-xs font-medium text-slatejudge-500 uppercase">预警</th>
                    <th className="px-5 py-3 text-left text-xs font-medium text-slatejudge-500 uppercase">结果</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slatejudge-100">
                  {mockInspections.map((insp, index) => (
                    <tr
                      key={insp.id}
                      className="hover:bg-slatejudge-50 transition-colors animate-fade-in-up"
                      style={{ animationDelay: `${index * 0.05}s` }}
                    >
                      <td className="px-5 py-4 text-sm text-slatejudge-900">
                        <div>{formatDateTime(insp.startedAt)}</div>
                        <div className="text-xs text-slatejudge-400 mt-0.5">
                          耗时 {Math.round((new Date(insp.finishedAt).getTime() - new Date(insp.startedAt).getTime()) / 1000)} 秒
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={insp.triggeredBy as 'scheduled' | 'manual'} />
                      </td>
                      <td className="px-5 py-4 text-center text-sm font-medium text-slatejudge-900">{insp.totalNodes}</td>
                      <td className="px-5 py-4 text-center text-sm font-medium text-green-600">{insp.validNodes}</td>
                      <td className="px-5 py-4 text-center text-sm font-medium text-seal-600">{insp.invalidNodes}</td>
                      <td className="px-5 py-4 text-center">
                        {insp.alertsGenerated > 0 ? (
                          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-seal-100 text-seal-700 text-xs font-medium">
                            {insp.alertsGenerated}
                          </span>
                        ) : (
                          <CheckCircle2 className="w-5 h-5 text-green-500 mx-auto" />
                        )}
                      </td>
                      <td className="px-5 py-4">
                        <StatusBadge status={insp.result as 'passed' | 'failed'} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {showHandleModal && selectedAlert && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg animate-fade-in-up">
            <div className="p-5 border-b border-slatejudge-200 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-slatejudge-900">处理预警</h3>
              <button
                onClick={() => setShowHandleModal(false)}
                className="p-1.5 rounded-lg hover:bg-slatejudge-100 transition-colors"
              >
                <X className="w-5 h-5 text-slatejudge-500" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div className={cn('p-4 rounded-xl', severityBg[selectedAlert.severity])}>
                <div className="flex items-center gap-2 mb-1">
                  <StatusBadge status={selectedAlert.severity as 'critical' | 'high' | 'medium' | 'low'} />
                  <span className="text-sm font-medium">{alertTypeLabels[selectedAlert.alertType]}</span>
                </div>
                <p className="text-sm text-slatejudge-700">{selectedAlert.description}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">处理结果</label>
                <textarea
                  value={handleResult}
                  onChange={(e) => setHandleResult(e.target.value)}
                  rows={4}
                  placeholder="请输入处理结果说明..."
                  className="w-full px-3 py-2 rounded-lg border border-slatejudge-300 focus:border-judge-500 focus:ring-2 focus:ring-judge-500/20 outline-none transition-all resize-none"
                />
              </div>
            </div>
            <div className="p-5 border-t border-slatejudge-200 flex justify-end gap-3">
              <button
                onClick={() => setShowHandleModal(false)}
                className="h-10 px-5 rounded-lg border border-slatejudge-300 text-slatejudge-700 hover:bg-slatejudge-50 transition-colors"
              >
                取消
              </button>
              <button
                onClick={() => {
                  alert('预警处理完成！（模拟）');
                  setShowHandleModal(false);
                  setHandleResult('');
                }}
                className="h-10 px-5 rounded-lg bg-gradient-to-r from-judge-500 to-judge-700 text-white font-medium hover:from-judge-600 hover:to-judge-800 transition-all"
              >
                确认处理
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
