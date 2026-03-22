import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { ChartSkeleton } from '../shared/Skeleton';
import { useCurrency } from '../../context/CurrencyContext';

const COLORS = ['#14b8a6', '#0ea5e9', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#64748b', '#2dd4bf', '#38bdf8', '#fbbf24', '#f87171', '#a78bfa', '#f472b6', '#94a3b8'];

export default function CostByServiceChart({ data, loading }) {
  const { currentCurrency } = useCurrency();
  
  if (loading) return <ChartSkeleton />;
  if (!data?.length) return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 h-80 flex items-center justify-center text-gray-500 shadow-sm transition-colors duration-200">
      No service data available
    </div>
  );

  const total = data.reduce((sum, item) => sum + Number(item.total_cost), 0);

  return (
    <div className="bg-white dark:bg-gray-800 p-5 sm:p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 min-h-[400px] flex flex-col transition-colors duration-200">
      <div className="flex items-center justify-between mb-4 sm:mb-6">
        <h3 className="text-base sm:text-lg font-bold text-gray-900 dark:text-gray-100 uppercase tracking-tight">Cost by Service</h3>
        <span className="text-[10px] font-bold text-gray-500 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full">
          {data.length} Categories
        </span>
      </div>
      
      <div className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-8 overflow-hidden">
        {/* Left Side: Chart */}
        <div className="w-full lg:w-1/2 h-64 sm:h-72 relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius="65%"
                outerRadius="90%"
                paddingAngle={4}
                dataKey="total_cost"
                nameKey="service_name"
                animationBegin={0}
                animationDuration={1000}
              >
                {data.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} className="focus:outline-none stroke-white dark:stroke-gray-800 stroke-2" />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value) => `${currentCurrency.symbol}${Number(value).toLocaleString()}`}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-[10px] uppercase font-bold text-gray-400">Total Spend</span>
            <span className="text-lg sm:text-xl font-black text-gray-900 dark:text-gray-100">
              {currentCurrency.symbol}{Math.round(total).toLocaleString()}
            </span>
          </div>
        </div>

        {/* Right Side: Custom Scrollable Legend */}
        <div className="w-full lg:w-1/2 max-h-[220px] lg:max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
            {data.map((item, index) => (
              <div key={item.service_name} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors group">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                  <span className="text-xs font-semibold text-gray-700 dark:text-gray-100 truncate group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">
                    {item.service_name}
                  </span>
                </div>
                <div className="text-right ml-4">
                  <span className="text-xs font-mono font-bold text-gray-900 dark:text-white">
                    {currentCurrency.symbol}{Number(item.total_cost).toLocaleString()}
                  </span>
                  <p className="text-[10px] text-gray-400 dark:text-gray-500 font-bold">
                    {((Number(item.total_cost) / total) * 100).toFixed(1)}%
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-700 text-center">
        <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">
          Top spending services across all accounts
        </p>
      </div>
    </div>
  );
}
