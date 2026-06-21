import { useState } from 'react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs';
import { BarChart3, FileText, Download, Calendar, FileDown } from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { cn } from '@/lib/utils';

const evidenceMonthly = [
  { month: '1月', 文档: 45, 图片: 32, 视频: 12, 音频: 8 },
  { month: '2月', 文档: 52, 图片: 41, 视频: 18, 音频: 11 },
  { month: '3月', 文档: 68, 图片: 55, 视频: 22, 音频: 14 },
  { month: '4月', 文档: 73, 图片: 62, 视频: 28, 音频: 19 },
  { month: '5月', 文档: 85, 图片: 71, 视频: 35, 音频: 23 },
  { month: '6月', 文档: 92, 图片: 78, 视频: 41, 音频: 27 },
];

const caseTrend = [
  { month: '1月', 案件数: 12, 证据数: 97 },
  { month: '2月', 案件数: 18, 证据数: 122 },
  { month: '3月', 案件数: 24, 证据数: 159 },
  { month: '4月', 案件数: 28, 证据数: 182 },
  { month: '5月', 案件数: 32, 证据数: 214 },
  { month: '6月', 案件数: 38, 证据数: 238 },
];

const roleStats = [
  { name: '调查员', value: 342, color: '#1B3A5C' },
  { name: '证据管理员', value: 198, color: '#D4AF37' },
  { name: '律师', value: 256, color: '#64748B' },
  { name: '法官', value: 87, color: '#10B981' },
  { name: '审计员', value: 45, color: '#C0392B' },
];

const alertStats = [
  { name: '链断裂', value: 3, color: '#C0392B' },
  { name: '哈希不匹配', value: 7, color: '#F97316' },
  { name: '签名无效', value: 5, color: '#EAB308' },
  { name: '未授权访问', value: 12, color: '#1B3A5C' },
];

const evidenceStats = [
  { type: '文档', count: 415, size: '2.4 GB' },
  { type: '图片', count: 339, size: '1.8 GB' },
  { type: '视频', count: 156, size: '45.2 GB' },
  { type: '音频', count: 102, size: '3.1 GB' },
  { type: '邮件', count: 78, size: '156 MB' },
  { type: '其他', count: 41, size: '512 MB' },
];

const mockCases = [
  { id: '1', caseNumber: '(2024)京01民初123号', caseName: '某某科技公司合同纠纷案' },
  { id: '2', caseNumber: '(2024)京01民初456号', caseName: '知识产权侵权诉讼案' },
  { id: '3', caseNumber: '(2024)京02刑初789号', caseName: '网络诈骗刑事案件' },
];

export default function Reports() {
  const [activeTab, setActiveTab] = useState('case');
  const [selectedCase, setSelectedCase] = useState('1');
  const [startDate, setStartDate] = useState('2024-01-01');
  const [endDate, setEndDate] = useState('2024-06-30');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slatejudge-900">统计报告</h2>
          <p className="text-slatejudge-500 mt-1">查看系统数据统计与各类业务报表</p>
        </div>
        <button className="h-10 px-5 rounded-lg bg-gradient-to-r from-gilded-500 to-gilded-600 text-white font-medium flex items-center gap-2 hover:from-gilded-600 hover:to-gilded-700 shadow-gilded-glow transition-all">
          <FileDown className="w-4 h-4" />
          导出报告
        </button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="case">
            <BarChart3 className="w-4 h-4" />
            案件保全报告
          </TabsTrigger>
          <TabsTrigger value="audit">
            <FileText className="w-4 h-4" />
            审计报表
          </TabsTrigger>
        </TabsList>

        <TabsContent value="case" className="mt-5 space-y-6">
          <div className="bg-white rounded-xl border border-slatejudge-200 p-5">
            <div className="flex flex-wrap items-end gap-4">
              <div>
                <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">选择案件</label>
                <select
                  value={selectedCase}
                  onChange={(e) => setSelectedCase(e.target.value)}
                  className="h-10 px-3 rounded-lg border border-slatejudge-300 focus:border-judge-500 focus:ring-2 focus:ring-judge-500/20 outline-none transition-all bg-white min-w-64"
                >
                  {mockCases.map((c) => (
                    <option key={c.id} value={c.id}>{c.caseNumber} - {c.caseName}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-slatejudge-200 p-6">
              <h3 className="font-semibold text-slatejudge-900 mb-4">证据类型月度分布</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={evidenceMonthly}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="文档" fill="#1B3A5C" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="图片" fill="#D4AF37" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="视频" fill="#C0392B" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="音频" fill="#64748B" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slatejudge-200 p-6">
              <h3 className="font-semibold text-slatejudge-900 mb-4">案件与证据增长趋势</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={caseTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="案件数" stroke="#1B3A5C" strokeWidth={2.5} dot={{ r: 4 }} />
                    <Line type="monotone" dataKey="证据数" stroke="#D4AF37" strokeWidth={2.5} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slatejudge-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slatejudge-200 flex items-center justify-between">
              <h3 className="font-semibold text-slatejudge-900">证据统计明细</h3>
              <button className="text-sm text-judge-600 hover:text-judge-700 flex items-center gap-1">
                <Download className="w-4 h-4" /> 导出 CSV
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slatejudge-50 border-b border-slatejudge-200">
                  <tr>
                    <th className="px-5 py-3 text-left text-xs font-medium text-slatejudge-500 uppercase">证据类型</th>
                    <th className="px-5 py-3 text-center text-xs font-medium text-slatejudge-500 uppercase">数量</th>
                    <th className="px-5 py-3 text-center text-xs font-medium text-slatejudge-500 uppercase">总大小</th>
                    <th className="px-5 py-3 text-center text-xs font-medium text-slatejudge-500 uppercase">占比</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slatejudge-100">
                  {(() => {
                    const total = evidenceStats.reduce((s, e) => s + e.count, 0);
                    return evidenceStats.map((e, i) => (
                      <tr key={e.type} className="hover:bg-slatejudge-50 animate-fade-in-up" style={{ animationDelay: `${i * 0.05}s` }}>
                        <td className="px-5 py-3 text-sm font-medium text-slatejudge-900">{e.type}</td>
                        <td className="px-5 py-3 text-center text-sm text-slatejudge-700">{e.count}</td>
                        <td className="px-5 py-3 text-center text-sm text-slatejudge-700">{e.size}</td>
                        <td className="px-5 py-3 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <div className="w-24 h-2 bg-slatejudge-200 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-judge-500 to-judge-600 rounded-full"
                                style={{ width: `${(e.count / total) * 100}%` }}
                              />
                            </div>
                            <span className="text-sm text-slatejudge-600">{((e.count / total) * 100).toFixed(1)}%</span>
                          </div>
                        </td>
                      </tr>
                    ));
                  })()}
                </tbody>
              </table>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="audit" className="mt-5 space-y-6">
          <div className="bg-white rounded-xl border border-slatejudge-200 p-5">
            <div className="flex flex-wrap items-end gap-4">
              <div>
                <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">开始日期</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slatejudge-400" />
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="h-10 pl-10 pr-3 rounded-lg border border-slatejudge-300 focus:border-judge-500 focus:ring-2 focus:ring-judge-500/20 outline-none transition-all"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slatejudge-700 mb-1.5">结束日期</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slatejudge-400" />
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="h-10 pl-10 pr-3 rounded-lg border border-slatejudge-300 focus:border-judge-500 focus:ring-2 focus:ring-judge-500/20 outline-none transition-all"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-slatejudge-200 p-6">
              <h3 className="font-semibold text-slatejudge-900 mb-4">各角色操作分布</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={roleStats}
                      cx="50%"
                      cy="50%"
                      outerRadius={90}
                      innerRadius={50}
                      dataKey="value"
                      paddingAngle={2}
                    >
                      {roleStats.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slatejudge-200 p-6">
              <h3 className="font-semibold text-slatejudge-900 mb-4">异常告警类型统计</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={alertStats} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis type="number" tick={{ fontSize: 12 }} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={80} />
                    <Tooltip />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                      {alertStats.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
