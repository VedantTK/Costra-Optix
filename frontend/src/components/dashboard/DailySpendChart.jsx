import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { ChartSkeleton } from '../shared/Skeleton';
import { format, parseISO } from 'date-fns';
import { useCurrency } from '../../context/CurrencyContext';

export default function DailySpendChart({ data, loading }) {
  const { currentCurrency } = useCurrency();
  if (loading) return <ChartSkeleton />;
  if (!data?.length) return <div className="bg-white p-6 rounded-xl border h-80 flex items-center justify-center text-gray-500">No daily data</div>;

  const formattedData = data.map(d => ({
    ...d,
    dateLabel: format(parseISO(d.usage_date), 'MMM dd'),
    costItem: parseFloat(d.total_cost)
  }));

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 h-96 transition-colors duration-200">
      <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">Daily Spend Trend</h3>
      <div className="h-72">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={formattedData}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" opacity={0.3} />
            <XAxis dataKey="dateLabel" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11}} dy={10} />
            <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 11}} tickFormatter={(v) => `${currentCurrency.symbol}${v}`} dx={-10} />
            <Tooltip
              contentStyle={{ backgroundColor: '#1e293b', borderRadius: '12px', border: '1px solid #334155', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.5)', color: '#f8fafc' }}
              itemStyle={{ color: '#f8fafc' }}
              labelStyle={{ color: '#94a3b8', fontWeight: 'bold', marginBottom: '4px' }}
              formatter={(value) => [`${currentCurrency.symbol}${value}`, 'Cost']}
            />
            <Line type="monotone" dataKey="costItem" stroke="#14b8a6" strokeWidth={3} dot={false} activeDot={{ r: 6 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
