import { AlertTriangle, RefreshCw } from 'lucide-react';

interface ServerStatusBannerProps {
  onRetry: () => void;
}

export function ServerStatusBanner({ onRetry }: ServerStatusBannerProps) {
  return (
    <div className="bg-red-600 text-white">
      <div className="max-w-7xl mx-auto py-3 px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between flex-wrap">
          <div className="w-0 flex-1 flex items-center">
            <span className="flex p-2 rounded-lg bg-red-800">
              <AlertTriangle className="h-6 w-6 text-white" />
            </span>
            <p className="ml-3 truncate">
              <span className="md:hidden">
                Server offline - Deploy Edge Function
              </span>
              <span className="hidden md:inline">
                <strong className="font-semibold">Server Unavailable:</strong> The EventHub server is not responding. Please deploy the Supabase Edge Function to continue.
              </span>
            </p>
          </div>
          <div className="order-3 mt-2 flex-shrink-0 w-full sm:order-2 sm:mt-0 sm:w-auto">
            <button
              onClick={onRetry}
              className="flex items-center justify-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm bg-white text-red-600 hover:bg-red-50 transition-colors"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry Connection
            </button>
          </div>
          <div className="order-2 flex-shrink-0 sm:order-3 sm:ml-3">
            <a
              href="https://supabase.com/dashboard"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center px-4 py-2 border border-white rounded-md shadow-sm text-sm hover:bg-red-700 transition-colors"
            >
              Open Dashboard
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
