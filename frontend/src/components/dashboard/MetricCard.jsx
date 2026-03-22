import { CardSkeleton } from '../shared/Skeleton';

export default function MetricCard({ title, value, icon, loading, trend, prefix = '$', status }) {
  if (loading) return <CardSkeleton />;

  const getStatusColor = () => {
    switch (status) {
      case 'success': return 'text-green-600 dark:text-green-400';
      case 'warning': return 'text-yellow-600 dark:text-yellow-400';
      case 'danger': return 'text-red-600 dark:text-red-400';
      default: return 'text-brand-600 dark:text-brand-400';
    }
  };

  const getStatusBg = () => {
    switch (status) {
      case 'success': return 'bg-green-50 dark:bg-green-900/20 border-green-100 dark:border-green-900/30';
      case 'warning': return 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-100 dark:border-yellow-900/30';
      case 'danger': return 'bg-red-50 dark:bg-red-900/20 border-red-100 dark:border-red-900/30';
      default: return 'bg-gray-50 dark:bg-gray-900 border-gray-100 dark:border-gray-800';
    }
  };

  return (
    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm rounded-xl border border-gray-200 dark:border-gray-700 transition-colors duration-200">
      <div className="p-5">
        <div className="flex items-center space-x-4 sm:space-x-5">
          <div className={`flex-shrink-0 rounded-xl p-3 border transition-colors duration-200 ${getStatusBg()}`}>
            {icon}
          </div>
          <div className="min-w-0 flex-1">
            <dl>
              <dt className="text-xs sm:text-sm font-medium text-gray-500 dark:text-gray-400">{title}</dt>
              <dd className="flex items-baseline flex-wrap gap-2">
                <div className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {prefix}{value}
                </div>
                {trend !== undefined && (
                  <div className={`inline-flex items-baseline px-2 py-0.5 rounded-full text-xs font-semibold ${trend > 0 ? 'bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400' : 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400'}`}>
                    {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
                  </div>
                )}
              </dd>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
