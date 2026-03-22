import { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronDown, Check, Clock } from 'lucide-react';
import { 
  format, 
  startOfToday, 
  subDays, 
  startOfMonth, 
  endOfMonth, 
  startOfYear, 
  endOfYear, 
  startOfISOWeek, 
  endOfISOWeek,
  eachMonthOfInterval,
  getYear,
  setYear,
  setMonth,
  startOfQuarter,
  endOfQuarter,
  subMonths
} from 'date-fns';

const PRESETS = [
  { label: 'Today', getValue: () => ({ start: format(startOfToday(), 'yyyy-MM-dd'), end: format(startOfToday(), 'yyyy-MM-dd') }), days: '1' },
  { label: 'Last 7 Days', getValue: () => ({ start: format(subDays(startOfToday(), 7), 'yyyy-MM-dd'), end: format(startOfToday(), 'yyyy-MM-dd') }), days: '7' },
  { label: 'Last 30 Days', getValue: () => ({ start: format(subDays(startOfToday(), 30), 'yyyy-MM-dd'), end: format(startOfToday(), 'yyyy-MM-dd') }), days: '30' },
  { label: 'This Month', getValue: () => ({ start: format(startOfMonth(startOfToday()), 'yyyy-MM-dd'), end: format(endOfMonth(startOfToday()), 'yyyy-MM-dd') }) },
  { label: 'Last Quarter', getValue: () => {
      const lastQStart = startOfQuarter(subMonths(startOfToday(), 3));
      const lastQEnd = endOfQuarter(subMonths(startOfToday(), 3));
      return { start: format(lastQStart, 'yyyy-MM-dd'), end: format(lastQEnd, 'yyyy-MM-dd') };
    }, days: '90' },
  { label: 'This Year', getValue: () => ({ start: format(startOfYear(startOfToday()), 'yyyy-MM-dd'), end: format(endOfYear(startOfToday()), 'yyyy-MM-dd') }), days: '365' },
];

export default function DateFilter({ onFilterChange, initialDays = '30' }) {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState('preset'); // preset, custom
  const [selectedLabel, setSelectedLabel] = useState(PRESETS.find(p => p.days === initialDays)?.label || 'Last 30 Days');
  
  const containerRef = useRef(null);
  const customStartRef = useRef(null);
  const customEndRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (start, end, label, days = null) => {
    onFilterChange({ start_date: start, end_date: end, days });
    setSelectedLabel(label);
    setIsOpen(false);
  };

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-gray-50 dark:bg-gray-900/50 border border-gray-300 dark:border-gray-700 rounded-lg px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition-all duration-200"
      >
        <Calendar className="h-4 w-4 text-brand-500" />
        <span>{selectedLabel}</span>
        <ChevronDown className={`h-4 w-4 ml-1 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in zoom-in duration-200">
          <div className="flex border-b border-gray-100 dark:border-gray-700 overflow-x-auto no-scrollbar">
            {[
              { id: 'preset', label: 'Presets' },
              { id: 'custom', label: 'Custom Range' }
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                className={`flex-1 px-4 py-2 text-xs font-semibold capitalize border-b-2 transition-colors ${
                  mode === m.id 
                    ? 'border-brand-500 text-brand-600 dark:text-brand-400 bg-brand-50/50 dark:bg-brand-900/10' 
                    : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="p-2 max-h-80 overflow-y-auto">
            {mode === 'preset' && (
              <div className="space-y-1">
                {PRESETS.map((p) => (
                  <button
                    key={p.label}
                    onClick={() => {
                      const { start, end } = p.getValue();
                      handleSelect(start, end, p.label, p.days);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                      selectedLabel === p.label 
                        ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-300' 
                        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 opacity-60" />
                      {p.label}
                    </div>
                    {selectedLabel === p.label && <Check className="h-4 w-4" />}
                  </button>
                ))}
              </div>
            )}

            {mode === 'custom' && (
              <div className="p-3 space-y-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider font-bold text-gray-500 dark:text-gray-400 mb-2 px-1">Specific Date</label>
                  <input
                    type="date"
                    onChange={(e) => {
                      if (e.target.value) {
                        handleSelect(e.target.value, e.target.value, format(new Date(e.target.value), 'MMM dd, yyyy'));
                      }
                    }}
                    className="w-full rounded-lg border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 text-sm focus:ring-brand-500 focus:border-brand-500 dark:text-gray-200"
                  />
                </div>
                
                <div className="pt-3 border-t border-gray-100 dark:border-gray-700">
                  <label className="block text-[10px] uppercase tracking-wider font-bold text-gray-500 dark:text-gray-400 mb-2 px-1">Date Range</label>
                  <div className="grid grid-cols-1 gap-3">
                    <div className="space-y-1">
                      <span className="text-[10px] text-gray-400 ml-1">Start Date</span>
                      <input
                        type="date"
                        ref={customStartRef}
                        className="w-full rounded-lg border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 text-sm p-2 dark:text-gray-200"
                      />
                    </div>
                    <div className="space-y-1">
                      <span className="text-[10px] text-gray-400 ml-1">End Date</span>
                      <input
                        type="date"
                        ref={customEndRef}
                        className="w-full rounded-lg border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 text-sm p-2 dark:text-gray-200"
                      />
                    </div>
                    <button
                      onClick={() => {
                        const start = customStartRef.current?.value;
                        const end = customEndRef.current?.value;
                        if (start && end) {
                          handleSelect(start, end, `${format(new Date(start), 'MMM dd')} - ${format(new Date(end), 'MMM dd')}`);
                        }
                      }}
                      className="w-full bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold py-2.5 rounded-lg mt-1 shadow-sm transition-all active:scale-95"
                    >
                      Apply Custom Range
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
