import { Briefcase, FileText, Activity, AlertTriangle, Clock, CheckCircle, Upload, GitBranch } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import StatCard from '@/components/StatCard';
import StatusBadge from '@/components/StatusBadge';

const chainHealthData = [
  { name: '有效节点', value: 156, color: '#10B981' },
  { name: '验证中', value: 12, color: '#D4AF37' },
  { name: '异常节点', value: 2, color: '#C0392B' },
];

const recentActivities = [
  { id: 1, user: '张调查员', action: '上传证据', target: '合同扫描件_2024.pdf', time: '5分钟前', icon: Upload, color: 'bg-judge-100 text-judge-600' },
  { id: 2, user: '李证据管理员', action: '验证通过', target: '案件(2024)京01民初123号', time: '18分钟前', icon: CheckCircle, color: 'bg-green-100 text-green-600' },
  { id: 3, user: '王律师', action: '提交质证', target: '证据EVD-2024-0089', time: '32分钟前', icon: GitBranch, color: 'bg-gilded-100 text-gilded-600' },
  { id: 4, user: '系统', action: '自动巡检', target: '全链节点检测', time: '1小时前', icon: Activity, color: 'bg-slatejudge-100 text-slatejudge-600' },
  { id: 5, user: '刘法官', action: '通过质证', target: '质证申请CE-2024-0023', time: '2小时前', icon: CheckCircle, color: 'bg-green-100 text-green-600' },
];

const alerts = [
  { id: 1, type: 'chain_break', severity: 'critical', description: '检测到链断裂 - 节点#128与前驱节点哈希不匹配', time: '10分钟前' },
  { id: 2, type: 'hash_mismatch', severity: 'high', description: '证据EVD-2024-0045哈希校验失败', time: '45分钟前' },
  { id: 3, type: 'signature_invalid', severity: 'medium', description: '审计日志签名验证异常', time: '2小时前' },
  { id: 4, type: 'unauthorized_access', severity: 'low', description: '可疑登录尝试 - IP: 192.168.1.105', time: '3小时前' },
];

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slatejudge-900">仪表盘</h2>
        <p className="text-slatejudge-500 mt-1">系统概览与关键指标监控</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="案件总数"
          value={128}
          icon={Briefcase}
          color="judge"
          trend={{ value: 12, direction: 'up' }}
        />
        <StatCard
          title="证据总数"
          value={2847}
          icon={FileText}
          color="gilded"
          trend={{ value: 8, direction: 'up' }}
        />
        <StatCard
          title="链健康度"
          value="98.7%"
          icon={Activity}
          color="judge"
          trend={{ value: 0.5, direction: 'up' }}
        />
        <StatCard
          title="待处理预警"
          value={7}
          icon={AlertTriangle}
          color="seal"
          trend={{ value: 3, direction: 'down' }}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-slatejudge-200 p-6 lg:col-span-1">
          <h3 className="text-lg font-semibold text-slatejudge-900 mb-4">链健康状态</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chainHealthData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={85}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {chainHealthData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="#fff" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)',
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            {chainHealthData.map((item) => (
              <div key={item.name}>
                <div className="text-2xl font-bold" style={{ color: item.color }}>
                  {item.value}
                </div>
                <div className="text-xs text-slatejudge-500">{item.name}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slatejudge-200 p-6 lg:col-span-1">
          <h3 className="text-lg font-semibold text-slatejudge-900 mb-4">最近活动</h3>
          <div className="space-y-4">
            {recentActivities.map((activity, index) => {
              const Icon = activity.icon;
              return (
                <div key={activity.id} className="flex items-start gap-3 animate-fade-in-up" style={{ animationDelay: `${index * 0.05}s` }}>
                  <div className={`w-9 h-9 rounded-lg ${activity.color} flex items-center justify-center shrink-0`}>
                    <Icon className="w-4.5 h-4.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-slatejudge-900">
                      <span className="font-medium">{activity.user}</span>
                      <span className="text-slatejudge-500"> {activity.action} </span>
                      <span className="font-medium text-judge-600">{activity.target}</span>
                    </div>
                    <div className="flex items-center gap-1 mt-0.5 text-xs text-slatejudge-400">
                      <Clock className="w-3 h-3" />
                      {activity.time}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slatejudge-200 p-6 lg:col-span-1">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-slatejudge-900">预警列表</h3>
            <span className="text-xs text-judge-600 hover:underline cursor-pointer">查看全部</span>
          </div>
          <div className="space-y-3">
            {alerts.map((alert, index) => (
              <div
                key={alert.id}
                className="p-3 rounded-lg border border-slatejudge-200 hover:bg-slatejudge-50 transition-colors animate-fade-in-up"
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-slatejudge-900 line-clamp-2">{alert.description}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <StatusBadge status={alert.severity as 'critical' | 'high' | 'medium' | 'low'} />
                      <span className="text-xs text-slatejudge-400">{alert.time}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
