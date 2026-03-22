import { useState } from 'react';
import { FileText, Download, Calendar, Filter } from 'lucide-react';
import api from '../api/axios';
import toast from 'react-hot-toast';

export default function ReportsPage() {
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    start_date: '',
    end_date: '',
    cloud_provider: '',
  });

  const handleExport = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      toast('Generating report...', { icon: '📊' });
      
      const query = new URLSearchParams();
      query.append('format', 'csv');
      if (filters.start_date) query.append('start_date', filters.start_date);
      if (filters.end_date) query.append('end_date', filters.end_date);
      if (filters.cloud_provider) query.append('cloud_provider', filters.cloud_provider);

      // We need responseType blob to trigger a file download from Axios
      const response = await api.get(`/reports/export?${query.toString()}`, {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `cloud_costs_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast.success('Download complete!');
    } catch (err) {
      toast.error('Failed to export report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
          <FileText className="w-6 h-6 text-brand-600 dark:text-brand-400" />
          Export Reports
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Download your cost data as CSV for offline analysis and accounting.</p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6 md:p-8">
        <h2 className="text-lg font-medium text-gray-900 dark:text-gray-100 flex items-center gap-2 mb-6">
          <Filter className="w-5 h-5 text-gray-400" />
          Report Filters
        </h2>
        
        <form onSubmit={handleExport} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Start Date</label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Calendar className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="date"
                  className="focus:ring-brand-500 focus:border-brand-500 block w-full pl-10 sm:text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg py-2.5 border outline-none transition-colors"
                  value={filters.start_date}
                  onChange={(e) => setFilters({ ...filters, start_date: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">End Date</label>
              <div className="mt-1 relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Calendar className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  type="date"
                  className="focus:ring-brand-500 focus:border-brand-500 block w-full pl-10 sm:text-sm border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg py-2.5 border outline-none transition-colors"
                  value={filters.end_date}
                  onChange={(e) => setFilters({ ...filters, end_date: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Cloud Provider</label>
            <select
              value={filters.cloud_provider}
              onChange={(e) => setFilters({ ...filters, cloud_provider: e.target.value })}
              className="mt-1 block w-full sm:max-w-sm rounded-md border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white border py-2.5 px-3 shadow-sm focus:border-brand-500 focus:ring-brand-500 sm:text-sm transition-colors"
            >
              <option value="">All Providers</option>
              <option value="aws">Amazon Web Services (AWS)</option>
              <option value="azure">Microsoft Azure</option>
              <option value="gcp">Google Cloud Platform (GCP)</option>
            </select>
          </div>

          <div className="pt-4 border-t border-gray-100 dark:border-gray-700 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center px-6 py-3 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-brand-500 disabled:opacity-50 transition-colors"
            >
              <Download className="-ml-1 mr-2 h-5 w-5" />
              {loading ? 'Exporting...' : 'Export as CSV'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
