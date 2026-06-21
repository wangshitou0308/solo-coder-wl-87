import { ArrowUpRight, ArrowDownRight, Minus, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    direction: 'up' | 'down' | 'neutral';
  };
  color?: 'judge' | 'seal' | 'gilded' | 'slatejudge';
  className?: string;
}

const colorMap = {
  judge: 'from-judge-500 to-judge-700',
  seal: 'from-seal-500 to-seal-700',
  gilded: 'from-gilded-500 to-gilded-700',
  slatejudge: 'from-slatejudge-500 to-slatejudge-700',
};

const iconBgMap = {
  judge: 'bg-judge-100 text-judge-600',
  seal: 'bg-seal-100 text-seal-600',
  gilded: 'bg-gilded-100 text-gilded-600',
  slatejudge: 'bg-slatejudge-100 text-slatejudge-600',
};

export default function StatCard({ title, value, icon: Icon, trend, color = 'judge', className }: StatCardProps) {
  return (
    <div
      className={cn(
        'bg-white rounded-xl shadow-sm border border-slatejudge-200 p-5 hover:shadow-md transition-all duration-300 animate-fade-in-up',
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium text-slatejudge-500 mb-1">{title}</p>
          <p className="text-2xl font-bold text-slatejudge-900">{value}</p>
          {trend && (
            <div className="flex items-center mt-2 text-xs">
              {trend.direction === 'up' && (
                <ArrowUpRight className="w-3.5 h-3.5 text-green-600 mr-1" />
              )}
              {trend.direction === 'down' && (
                <ArrowDownRight className="w-3.5 h-3.5 text-seal-600 mr-1" />
              )}
              {trend.direction === 'neutral' && (
                <Minus className="w-3.5 h-3.5 text-slatejudge-500 mr-1" />
              )}
              <span
                className={cn(
                  'font-medium',
                  trend.direction === 'up' && 'text-green-600',
                  trend.direction === 'down' && 'text-seal-600',
                  trend.direction === 'neutral' && 'text-slatejudge-500'
                )}
              >
                {trend.value}%
              </span>
              <span className="text-slatejudge-400 ml-1">较上周</span>
            </div>
          )}
        </div>
        <div
          className={cn(
            'w-12 h-12 rounded-xl flex items-center justify-center bg-gradient-to-br',
            colorMap[color]
          )}
        >
          <Icon className="w-6 h-6 text-white" />
        </div>
      </div>
      <div
        className={cn(
          'mt-4 h-1 rounded-full bg-gradient-to-r opacity-50',
          colorMap[color]
        )}
      />
    </div>
  );
}
