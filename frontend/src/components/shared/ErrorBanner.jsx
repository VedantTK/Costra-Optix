import { AlertCircle } from 'lucide-react';

export const ErrorBanner = ({ error }) => {
  if (!error) return null;
  return (
    <div className="bg-red-50 text-red-700 p-4 rounded-lg flex items-center gap-3 mb-6 border border-red-100">
      <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
      <span className="text-sm font-medium">{error}</span>
    </div>
  );
};
