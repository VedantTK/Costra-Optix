import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { ChartSkeleton } from '../shared/Skeleton';
import { useCurrency } from '../../context/CurrencyContext';

const COLORS = ['#3b82f6', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316'];

export default function RegionCostChart({ data, loading }) {
  const { currentCurrency } = useCurrency();
  if (loading) return <ChartSkeleton />;
  if (!data?.length) return <div className="bg-white p-6 rounded-xl border h-80 flex items-center justify-center text-gray-500">No region data</div>;

  const chartData = data.map(d => ({ ...d, cost: parseFloat(d.total_cost) }));

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 h-96 transition-colors duration-200">
      <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Cost by Region</h3>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} layout="vertical" margin={{ left: 30 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#334155" opacity={0.3} />
            <XAxis type="number" axisLine={false} tickLine={false} tickFormatter={(v) => `${currentCurrency.symbol}${v}`} tick={{fill: '#94a3b8', fontSize: 10}} />
            <YAxis dataKey="region" type="category" axisLine={false} tickLine={false} width={100} tick={{fontSize: 12, fill: '#94a3b8'}} />
            <Tooltip
              contentStyle={{ backgroundColor: '#1e293b', borderRadius: '12px', border: '1px solid #334155', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.5)', color: '#f8fafc' }}
              itemStyle={{ color: '#f8fafc' }}
              labelStyle={{ color: '#94a3b8', fontWeight: 'bold', marginBottom: '4px' }}
              formatter={(value) => [`${currentCurrency.symbol}${value}`, 'Cost']}
            />
            <Bar dataKey="cost" radius={[0, 4, 4, 0]} maxBarSize={40}>
              {chartData.map((_, i) => (
                <Cell key={`cell-${i}`} fill={COLORS[i % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
