import { useState } from 'react';
import useFetch from '../hooks/useFetch';
import api from '../api/axios';
import { Lightbulb, Check, X, Search, Zap } from 'lucide-react';
import { CardSkeleton } from '../components/shared/Skeleton';
import { ErrorBanner } from '../components/shared/ErrorBanner';
import toast from 'react-hot-toast';
import { useCurrency } from '../context/CurrencyContext';

export default function InsightsPage() {
  const { currentCurrency } = useCurrency();
  const [filter, setFilter] = useState('open'); // open, dismissed
  const { data, loading, error, refetch } = useFetch(`/insights?status=${filter}`, { insights: [] });
  const [detecting, setDetecting] = useState(false);

  const handleDetect = async () => {
    setDetecting(true);
    try {
      toast('Scanning for hidden costs...', { icon: '🔍' });
      await api.post('/insights/detect');
      toast.success('Scan complete!');
      refetch();
    } catch (err) {
      toast.error('Scan failed');
    } finally {
      setDetecting(false);
    }
  };

  const handleDismiss = async (id) => {
    try {
      await api.patch(`/insights/${id}/dismiss`);
      toast.success('Insight dismissed');
      refetch();
    } catch (err) {
      toast.error('Failed to dismiss');
    }
  };

  const totalSavings = data.insights.reduce((acc, curr) => acc + parseFloat(curr.estimated_savings || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
            <Lightbulb className="w-6 h-6 text-yellow-500" />
            Cost Insights & Optimizations
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Discover hidden waste and get actionable recommendations.</p>
        </div>
        <button
          onClick={handleDetect}
          disabled={detecting}
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 disabled:opacity-50"
        >
          <Search className="-ml-1 mr-2 h-4 w-4" />
          {detecting ? 'Scanning...' : 'Run Analysis'}
        </button>
      </div>

      <div className="bg-gradient-to-r from-brand-600 to-brand-800 rounded-xl shadow-md p-6 text-white flex items-center justify-between">
        <div>
          <p className="text-brand-100/80 text-sm">Potential Annual Savings</p>
          <p className="text-4xl font-bold mt-1">{currentCurrency.symbol}{totalSavings.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
        </div>
        <Zap className="w-16 h-16 text-brand-400 opacity-50" />
      </div>

      <div className="flex space-x-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg w-max">
        {['open', 'dismissed'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-1.5 text-sm font-medium rounded-md capitalize transition-colors ${
              filter === status ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 shadow' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      <ErrorBanner error={error} />

      {loading ? (
        <div className="space-y-4">
          <CardSkeleton /><CardSkeleton />
        </div>
      ) : (
        <div className="space-y-4">
          {data.insights.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 border-dashed">
              <Check className="mx-auto h-12 w-12 text-green-400" />
              <h3 className="mt-2 text-sm font-semibold text-gray-900 dark:text-white">Your cloud is highly optimized!</h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">We didn't find any actionable waste for this filter.</p>
            </div>
          ) : (
            data.insights.map((insight) => (
              <div key={insight.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-5 pl-6 border-l-4 border-l-yellow-400 flex flex-col md:flex-row gap-4 md:items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 uppercase tracking-widest">
                      {insight.cloud_provider}
                    </span>
                    <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">{insight.insight_type.replace(/_/g, ' ')}</h3>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{insight.description}</p>
                  <p className="text-xs text-gray-400 dark:text-gray-500 mt-2 font-mono" title="Resource ID">ID: {insight.resource_id}</p>
                </div>
                
                <div className="flex items-center justify-between md:justify-end gap-6 min-w-[200px]">
                  <div className="text-right">
                    <p className="text-xs text-gray-500 dark:text-gray-400 uppercase font-semibold">Savings</p>
                    <p className="text-lg font-bold text-green-600 dark:text-green-400">
                    {currentCurrency.symbol}{parseFloat(insight.estimated_savings).toFixed(2)}<span className="text-xs text-gray-400 dark:text-gray-500 font-normal">/mo</span>
                  </p>
                  </div>
                  
                  {filter === 'open' && (
                    <button
                      onClick={() => handleDismiss(insight.id)}
                      className="text-gray-400 dark:text-gray-500 hover:text-gray-900 dark:hover:text-white p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                      title="Dismiss insight"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
