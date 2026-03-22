import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ChartSkeleton } from '../shared/Skeleton';
import { useCurrency } from '../../context/CurrencyContext';

const PROVIDER_COLORS = {
  aws: '#ff9900',
  azure: '#0078d4',
  gcp: '#ea4335',
};

export default function MultiCloudCompare({ data, loading }) {
  const { currentCurrency } = useCurrency();
  if (loading) return <ChartSkeleton />;
  if (!data?.length) return <div className="bg-white p-6 rounded-xl border h-80 flex items-center justify-center text-gray-500">No multi-cloud data</div>;

  const chartData = data.map(d => ({
    name: d.cloud_provider.toUpperCase(),
    cost: parseFloat(d.total_cost),
    provider: d.cloud_provider,
  }));

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 h-96 transition-colors duration-200">
      <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Multi-Cloud Composition</h3>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 20 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.3} />
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontWeight: 600, fontSize: 11}} dy={10} />
            <YAxis axisLine={false} tickLine={false} tickFormatter={(v) => `${currentCurrency.symbol}${v}`} dx={-10} tick={{fill: '#94a3b8', fontSize: 11}} />
            <Tooltip
              cursor={{fill: 'rgba(255, 255, 255, 0.05)'}}
              contentStyle={{ backgroundColor: '#1e293b', borderRadius: '12px', border: '1px solid #334155', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.5)', color: '#f8fafc' }}
              itemStyle={{ color: '#f8fafc' }}
              labelStyle={{ color: '#94a3b8', fontWeight: 'bold', marginBottom: '4px' }}
              formatter={(value) => [`${currentCurrency.symbol}${value}`, 'Cost']}
            />
            <Bar dataKey="cost" radius={[4, 4, 0, 0]} maxBarSize={60}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={PROVIDER_COLORS[entry.provider] || '#94a3b8'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
