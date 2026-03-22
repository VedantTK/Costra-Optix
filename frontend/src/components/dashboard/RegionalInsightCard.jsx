import { useState } from 'react';
import { MapPin, ChevronRight, ChevronDown, Package } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';

export default function RegionalInsightCard({ data, loading }) {
  const { currentCurrency } = useCurrency();
  const [expandedRegions, setExpandedRegions] = useState({});

  const toggleRegion = (region) => {
    setExpandedRegions(prev => ({
      ...prev,
      [region]: !prev[region]
    }));
  };

  if (loading) {
    return (
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm animate-pulse h-80">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-6"></div>
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-12 bg-gray-100 dark:bg-gray-700/50 rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="bg-white dark:bg-gray-800 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm flex items-center justify-center text-gray-500 h-80">
        No regional data available
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden transition-all duration-200">
      <div className="p-5 border-b border-gray-100 dark:border-gray-700 flex items-center justify-between bg-gray-50/50 dark:bg-gray-900/20">
        <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 flex items-center gap-2">
          <MapPin className="h-5 w-5 text-brand-500" />
          Regional Service Insights
        </h3>
        <span className="text-xs font-medium text-gray-500 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full">
          {data.length} Regions
        </span>
      </div>
      
      <div className="divide-y divide-gray-100 dark:divide-gray-700 max-h-[400px] overflow-y-auto">
        {data.map((item) => (
          <div key={item.region} className="group">
            <button
              onClick={() => toggleRegion(item.region)}
              className="w-full p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className={`p-1.5 rounded-lg transition-colors ${expandedRegions[item.region] ? 'bg-brand-100 dark:bg-brand-900/40 text-brand-600 dark:text-brand-400' : 'bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400'}`}>
                  {expandedRegions[item.region] ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
                </div>
                <div className="text-left">
                  <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">{item.region}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">{item.services.length} services active</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
                  {currentCurrency.symbol}{item.total.toLocaleString()}
                </p>
                <div className="w-24 bg-gray-100 dark:bg-gray-700 h-1.5 rounded-full mt-1.5 overflow-hidden">
                  <div 
                    className="bg-brand-500 h-full rounded-full" 
                    style={{ width: `${Math.min(100, (item.total / data[0].total) * 100)}%` }}
                  ></div>
                </div>
              </div>
            </button>
            
            {expandedRegions[item.region] && (
              <div className="px-4 pb-4 pt-0 bg-gray-50/30 dark:bg-gray-900/10 space-y-2 animate-in slide-in-from-top-2 duration-200">
                <div className="grid grid-cols-1 gap-1.5 ml-9">
                  {item.services.map((svc, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 text-xs shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                      <div className="flex items-center gap-2">
                        <Package className="h-3.5 w-3.5 text-gray-400" />
                        <span className="font-medium text-gray-700 dark:text-gray-200">{svc.service_name}</span>
                      </div>
                      <span className="font-mono text-brand-600 dark:text-brand-400">
                        {currentCurrency.symbol}{svc.cost.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
      
      <div className="p-4 bg-gray-50 dark:bg-gray-900/40 border-t border-gray-100 dark:border-gray-700">
        <p className="text-[10px] text-gray-500 dark:text-gray-400 flex items-center gap-1">
          <Package className="h-3 w-3" />
          Click on a region to see detailed service-level cost distribution.
        </p>
      </div>
    </div>
  );
}
