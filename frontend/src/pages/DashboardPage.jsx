import { useState } from 'react';
import useFetch from '../hooks/useFetch';
import MetricCard from '../components/dashboard/MetricCard';
import CostByServiceChart from '../components/dashboard/CostByServiceChart';
import DailySpendChart from '../components/dashboard/DailySpendChart';
import RegionCostChart from '../components/dashboard/RegionCostChart';
import MultiCloudCompare from '../components/dashboard/MultiCloudCompare';
import DateFilter from '../components/dashboard/DateFilter';
import RegionalInsightCard from '../components/dashboard/RegionalInsightCard';
import { DollarSign, TrendingUp, Calendar, AlertCircle, Download, Lightbulb, Search, Layers, BarChart3, PieChart, Activity, Zap, GripVertical, RotateCcw } from 'lucide-react';
import axiosInstance from '../api/axios';
import toast from 'react-hot-toast';
import { Responsive, WidthProvider } from 'react-grid-layout';
import '../styles/grid-layout.css';

const ResponsiveGridLayout = WidthProvider(Responsive);

const DEFAULT_LAYOUTS = {
  lg: [
    { i: 'metric-1', x: 0, y: 0, w: 3, h: 2 },
    { i: 'metric-2', x: 3, y: 0, w: 3, h: 2 },
    { i: 'metric-3', x: 6, y: 0, w: 3, h: 2 },
    { i: 'metric-4', x: 9, y: 0, w: 3, h: 2 },
    { i: 'daily-spend', x: 0, y: 2, w: 8, h: 7 },
    { i: 'cost-service', x: 8, y: 2, w: 4, h: 7 },
    { i: 'regional-detail', x: 0, y: 9, w: 4, h: 8 },
    { i: 'region-bar', x: 4, y: 9, w: 4, h: 8 },
    { i: 'multi-cloud', x: 8, y: 9, w: 4, h: 8 },
    { i: 'efficiency', x: 8, y: 2, w: 4, h: 4 }, // Re-adjusting some default positions
    { i: 'spending-cat', x: 0, y: 17, w: 6, h: 7 },
    { i: 'optimization', x: 6, y: 17, w: 6, h: 7 }
  ]
};
import { useCurrency } from '../context/CurrencyContext';

export default function DashboardPage() {
  const { currency: targetCurrency, currentCurrency } = useCurrency();
  const [filters, setFilters] = useState({ 
    provider: '', 
    dateRange: '30', 
    startDate: '', 
    endDate: '', 
    account: '', 
    service: '', 
    category: '' 
  });
  const [layouts, setLayouts] = useState(() => {
    const saved = localStorage.getItem('costra_optix_dashboard_layout');
    return saved ? JSON.parse(saved) : DEFAULT_LAYOUTS;
  });

  const onLayoutChange = (current, all) => {
    setLayouts(all);
    localStorage.setItem('costra_optix_dashboard_layout', JSON.stringify(all));
  };

  const resetLayout = () => {
    setLayouts(DEFAULT_LAYOUTS);
    localStorage.removeItem('costra_optix_dashboard_layout');
    toast.success('Dashboard layout reset to default');
  };
  
  const query = `?cloud_provider=${filters.provider}${filters.startDate ? `&start_date=${filters.startDate}` : ''}${filters.endDate ? `&end_date=${filters.endDate}` : ''}${!filters.startDate && filters.dateRange ? `&days=${filters.dateRange}` : ''}${filters.account ? `&account_id=${encodeURIComponent(filters.account)}` : ''}${filters.service ? `&service_name=${encodeURIComponent(filters.service)}` : ''}${filters.category ? `&service_category=${encodeURIComponent(filters.category)}` : ''}&currency=${targetCurrency}`;

  const { data: accountsData } = useFetch('/accounts', { data: [] });

  const { data: summary, loading: summaryLoading } = useFetch(`/costs/summary${query}`, { total: 0, mtd: 0, trend_pct: 0 });
  const { data: services, loading: srvLoading } = useFetch(`/costs/by-service${query}`, { data: [] });
  const { data: daily, loading: dailyLoading } = useFetch(`/costs/daily${query}`, { data: [] });
  const { data: regions, loading: regionLoading } = useFetch(`/costs/by-region${query}`, { data: [] });
  const { data: providers, loading: provLoading } = useFetch(`/costs/by-provider${query}`, { data: [] });
  const { data: categories, loading: catLoading } = useFetch(`/costs/by-category${query}`, { data: [] });
  const { data: regionDetail, loading: regionDetailLoading } = useFetch(`/costs/by-region-service${query}`, { data: [] });
  const { data: forecast, loading: forecastLoading } = useFetch(`/costs/forecast${query}`, { projected_eom: 0, daily_avg: 0 });
  const { data: utilization, loading: utilLoading } = useFetch(`/costs/utilization${query}`, { overall_score: 0, potential_rightsizing_savings: 0 });
  const { data: insightsData, loading: insightsLoading } = useFetch(`/insights`, { data: [] });

  const summaryData = summary || { total: 0, mtd: 0, trend_pct: 0 };
  const topInsights = (insightsData?.data || []).slice(0, 5);

  const handleExport = async () => {
    try {
      const response = await axiosInstance.get(`/reports/export${query}`, { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `cost_report_${filters.dateRange}days.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Report exported successfully');
    } catch (err) {
      toast.error('Failed to export report');
    }
  };

  const getBudgetStatus = (amount, budget = 5000) => {
    if (amount > budget) return 'danger';
    if (amount > budget * 0.8) return 'warning';
    return 'success';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="bg-brand-100 dark:bg-brand-900/30 p-2 rounded-lg">
            <Activity className="h-6 w-6 text-brand-600 dark:text-brand-400" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100">Cost Intelligence</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 hidden sm:block">Real-time multi-cloud cost visibility</p>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          <div className="flex-1 min-w-[140px]">
            <select
              value={filters.provider}
              onChange={(e) => setFilters(f => ({ ...f, provider: e.target.value }))}
              className="w-full rounded-lg border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 text-gray-800 dark:text-gray-200 text-sm py-2 px-3 focus:ring-brand-500 border"
            >
              <option value="">All Clouds</option>
              <option value="aws">AWS</option>
              <option value="azure">Azure</option>
              <option value="gcp">GCP</option>
            </select>
          </div>
          <div className="flex-1 min-w-[140px]">
            <DateFilter 
              initialDays={filters.dateRange}
              onFilterChange={(d) => setFilters(f => ({ ...f, startDate: d.start_date, endDate: d.end_date, dateRange: d.days || '' }))}
            />
          </div>
          <button
            onClick={resetLayout}
            className="flex items-center justify-center p-2 rounded-lg border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-gray-600 dark:text-gray-400"
            title="Reset Layout"
          >
            <RotateCcw className="h-5 w-5" />
          </button>
          <button
            onClick={handleExport}
            className="flex items-center justify-center p-2 rounded-lg border border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            title="Export to CSV"
          >
            <Download className="h-5 w-5 text-gray-600 dark:text-gray-400" />
          </button>
        </div>
      </div>

      {/* Advanced Filters Bar */}
      <div className="flex flex-wrap gap-2">
          <select
            value={filters.account}
            onChange={(e) => setFilters(f => ({ ...f, account: e.target.value }))}
            className="rounded-lg border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 text-xs sm:text-sm py-1.5 px-3 border focus:ring-brand-500 outline-none transition-colors"
          >
            <option value="">All Accounts</option>
            {(accountsData?.data || []).map(acc => (
              <option key={acc.id} value={acc.id}>{acc.account_alias || acc.cloud_provider}</option>
            ))}
          </select>
          <select
            value={filters.category}
            onChange={(e) => setFilters(f => ({ ...f, category: e.target.value }))}
            className="rounded-lg border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 text-xs sm:text-sm py-1.5 px-3 border focus:ring-brand-500 outline-none transition-colors"
          >
            <option value="">All Categories</option>
            <option value="Compute">Compute</option>
            <option value="Networking">Networking</option>
            <option value="Storage">Storage</option>
            <option value="Database">Database</option>
            <option value="Security & IAM">Security & IAM</option>
          </select>
          <div className="relative flex-1 max-w-[200px]">
            <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-gray-400" />
            <input
              type="text"
              placeholder="Search services..."
              value={filters.service}
              onChange={(e) => setFilters(f => ({ ...f, service: e.target.value }))}
              className="w-full rounded-lg border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 text-xs sm:text-sm py-1.5 pl-8 pr-3 border focus:ring-brand-500 outline-none transition-colors"
            />
          </div>
      </div>

      {/* Grid Layout Container */}
      <ResponsiveGridLayout
        className="layout"
        layouts={layouts}
        breakpoints={{ lg: 1200, md: 996, sm: 768, xs: 480, xxs: 0 }}
        cols={{ lg: 12, md: 10, sm: 6, xs: 4, xxs: 2 }}
        rowHeight={30}
        draggableHandle=".drag-handle"
        onLayoutChange={onLayoutChange}
        margin={[16, 16]}
      >
        {/* Metric Cards */}
        <div key="metric-1">
          <MetricCard
            title="Total Period Spend"
            value={summaryData.total?.toLocaleString()}
            prefix={currentCurrency.symbol}
            icon={<DollarSign className="w-6 h-6 text-brand-600" />}
            loading={summaryLoading}
            status={getBudgetStatus(summaryData.total, 10000)}
          />
        </div>
        <div key="metric-2">
          <MetricCard
            title="Month to Date"
            value={summaryData.mtd?.toLocaleString()}
            prefix={currentCurrency.symbol}
            icon={<Calendar className="w-6 h-6 text-indigo-600" />}
            loading={summaryLoading}
            status={getBudgetStatus(summaryData.mtd, 5000)}
          />
        </div>
        <div key="metric-3">
          <MetricCard
            title="Forecasted Spend (EOM)"
            value={forecast.projected_eom?.toLocaleString()}
            prefix={currentCurrency.symbol}
            icon={<TrendingUp className="w-6 h-6 text-orange-500" />}
            loading={forecastLoading}
            trend={Math.round(((forecast.projected_eom - summaryData.prev_month) / (summaryData.prev_month || 1)) * 100)}
            status={getBudgetStatus(forecast.projected_eom, 6000)}
          />
        </div>
        <div key="metric-4">
          <MetricCard
            title="Resource Utilization"
            value={utilization.overall_score}
            prefix=""
            icon={<Zap className="w-6 h-6 text-yellow-500" />}
            loading={utilLoading}
            status={utilization.overall_score > 80 ? 'success' : 'warning'}
          />
        </div>

        {/* Charts and Details */}
        <div key="daily-spend">
          <div className="h-full bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden flex flex-col">
            <div className="drag-handle p-2 flex justify-center hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors border-b border-gray-100 dark:border-gray-700">
              <GripVertical className="h-4 w-4 text-gray-300" />
            </div>
            <div className="flex-1 overflow-hidden p-4">
              <DailySpendChart data={daily?.data} loading={dailyLoading} />
            </div>
          </div>
        </div>

        <div key="cost-service">
          <div className="h-full bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden flex flex-col">
            <div className="drag-handle p-2 flex justify-center hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors border-b border-gray-100 dark:border-gray-700">
              <GripVertical className="h-4 w-4 text-gray-300" />
            </div>
            <div className="flex-1 overflow-hidden p-4">
              <CostByServiceChart data={services?.data} loading={srvLoading} />
            </div>
          </div>
        </div>

        <div key="regional-detail">
          <div className="h-full bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden flex flex-col">
            <div className="drag-handle p-2 flex justify-center hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors border-b border-gray-100 dark:border-gray-700">
              <GripVertical className="h-4 w-4 text-gray-300" />
            </div>
            <div className="flex-1 overflow-hidden">
              <RegionalInsightCard data={regionDetail?.data} loading={regionDetailLoading} />
            </div>
          </div>
        </div>

        <div key="region-bar">
          <div className="h-full bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden flex flex-col">
            <div className="drag-handle p-2 flex justify-center hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors border-b border-gray-100 dark:border-gray-700">
              <GripVertical className="h-4 w-4 text-gray-300" />
            </div>
            <div className="flex-1 overflow-hidden p-4">
              <RegionCostChart data={regions?.data} loading={regionLoading} />
            </div>
          </div>
        </div>

        <div key="multi-cloud">
          <div className="h-full bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden flex flex-col">
            <div className="drag-handle p-2 flex justify-center hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors border-b border-gray-100 dark:border-gray-700">
              <GripVertical className="h-4 w-4 text-gray-300" />
            </div>
            <div className="flex-1 overflow-hidden p-4">
              <MultiCloudCompare data={providers?.data} loading={provLoading} />
            </div>
          </div>
        </div>

        <div key="efficiency">
          <div className="h-full bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden flex flex-col">
            <div className="drag-handle p-2 flex justify-center hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors border-b border-gray-100 dark:border-gray-700">
              <GripVertical className="h-4 w-4 text-gray-300" />
            </div>
            <div className="flex-1 overflow-hidden p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 flex items-center text-sm sm:text-base">
                  <AlertCircle className="h-5 w-5 text-brand-500 mr-2" />
                  Efficiency Insights
                </h3>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-xs sm:text-sm">
                  <span className="text-gray-500 dark:text-gray-400">Rightsizing Savings</span>
                  <span className="text-green-600 font-medium">{currentCurrency.symbol}{Number(utilization.potential_rightsizing_savings || 0).toLocaleString()}</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1.5 sm:h-2 mt-4">
                  <div className="bg-brand-600 h-1.5 sm:h-2 rounded-full" style={{ width: `${utilization.overall_score}%` }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div key="spending-cat">
          <div className="h-full bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden flex flex-col">
            <div className="drag-handle p-2 flex justify-center hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors border-b border-gray-100 dark:border-gray-700">
              <GripVertical className="h-4 w-4 text-gray-300" />
            </div>
            <div className="flex-1 overflow-hidden p-4">
              <div className="flex items-center mb-4">
                <Layers className="h-5 w-5 text-brand-500 mr-2" />
                <h3 className="font-semibold text-gray-900 dark:text-gray-100">Spending by Category</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                  <thead className="bg-gray-50 dark:bg-gray-900/50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Category</th>
                      <th className="px-4 py-2 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase">Cost</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {catLoading ? (
                      <tr><td colSpan="2" className="px-4 py-4 text-center dark:text-gray-400">Loading...</td></tr>
                    ) : (categories?.data || []).slice(0, 5).map((cat) => (
                      <tr key={cat.category} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors group">
                        <td className="px-4 py-2 font-medium text-gray-900 dark:text-gray-100 text-sm group-hover:text-brand-600 dark:group-hover:text-brand-400">{cat.category}</td>
                        <td className="px-4 py-2 text-right font-mono text-gray-900 dark:text-gray-100 text-sm group-hover:text-brand-600 dark:group-hover:text-brand-400">
                          {currentCurrency.symbol}{Number(cat.total_cost).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        <div key="optimization">
          <div className="h-full bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden flex flex-col">
            <div className="drag-handle p-2 flex justify-center hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors border-b border-gray-100 dark:border-gray-700">
              <GripVertical className="h-4 w-4 text-gray-300" />
            </div>
            <div className="flex-1 overflow-hidden p-4">
              <div className="flex items-center mb-4">
                <Lightbulb className="h-5 w-5 text-yellow-500 mr-2" />
                <h3 className="font-semibold text-gray-900 dark:text-gray-100">Actionable Optimization</h3>
              </div>
              <div className="space-y-3">
                {insightsLoading ? (
                  <div className="p-2 text-center text-gray-500 dark:text-gray-400 text-xs">Loading insights...</div>
                ) : topInsights.length === 0 ? (
                  <div className="p-2 text-center text-gray-500 dark:text-gray-400 text-xs">No suggestions yet.</div>
                ) : (
                  topInsights.slice(0, 3).map((insight) => (
                    <div key={insight.id} className="p-2 flex items-start gap-3 hover:bg-gray-50 dark:hover:bg-gray-700/50 rounded-lg transition-colors group">
                      <div className="flex-shrink-0 bg-yellow-100 dark:bg-yellow-900/30 p-1.5 rounded-lg group-hover:bg-yellow-200 dark:group-hover:bg-yellow-900/50 transition-colors">
                        <AlertCircle className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-gray-900 dark:text-gray-100 line-clamp-1 group-hover:text-brand-600 dark:group-hover:text-brand-400 transition-colors">{insight.description}</p>
                        <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5 font-bold">-{currentCurrency.symbol}{Number(insight.estimated_savings).toLocaleString()}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </ResponsiveGridLayout>
    </div>
  );
}
