import { cn } from '@/lib/utils';
import type { EvidenceStatus } from '@shared/types';

type BadgeType = EvidenceStatus | 'critical' | 'high' | 'medium' | 'low' | 'pending' | 'accepted' | 'rejected' | 'active' | 'disabled' | 'passed' | 'failed' | 'handled' | 'dismissed' | 'scheduled' | 'manual';

interface StatusBadgeProps {
  status: BadgeType;
  className?: string;
  children?: React.ReactNode;
}

const statusStyles: Record<BadgeType, string> = {
  pending: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  verified: 'bg-green-100 text-green-700 border-green-300',
  locked: 'bg-judge-100 text-judge-700 border-judge-300',
  compromised: 'bg-seal-100 text-seal-700 border-seal-300',
  critical: 'bg-seal-100 text-seal-700 border-seal-300',
  high: 'bg-orange-100 text-orange-700 border-orange-300',
  medium: 'bg-yellow-100 text-yellow-700 border-yellow-300',
  low: 'bg-slatejudge-100 text-slatejudge-700 border-slatejudge-300',
  accepted: 'bg-green-100 text-green-700 border-green-300',
  rejected: 'bg-seal-100 text-seal-700 border-seal-300',
  active: 'bg-green-100 text-green-700 border-green-300',
  disabled: 'bg-slatejudge-100 text-slatejudge-700 border-slatejudge-300',
  passed: 'bg-green-100 text-green-700 border-green-300',
  failed: 'bg-seal-100 text-seal-700 border-seal-300',
  handled: 'bg-green-100 text-green-700 border-green-300',
  dismissed: 'bg-slatejudge-100 text-slatejudge-700 border-slatejudge-300',
  scheduled: 'bg-judge-100 text-judge-700 border-judge-300',
  manual: 'bg-gilded-100 text-gilded-700 border-gilded-300',
};

const statusLabels: Record<BadgeType, string> = {
  pending: '待审核',
  verified: '已验证',
  locked: '已封存',
  compromised: '已篡改',
  critical: '严重',
  high: '高危',
  medium: '中危',
  low: '低危',
  accepted: '通过',
  rejected: '驳回',
  active: '启用',
  disabled: '禁用',
  passed: '通过',
  failed: '失败',
  handled: '已处理',
  dismissed: '已忽略',
  scheduled: '定时',
  manual: '手动',
};

export default function StatusBadge({ status, className, children }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border',
        statusStyles[status] || 'bg-slatejudge-100 text-slatejudge-700 border-slatejudge-300',
        className
      )}
    >
      {children !== undefined ? children : (statusLabels[status] || status)}
    </span>
  );
}
