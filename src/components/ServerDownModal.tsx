import { AlertTriangle, ExternalLink, RefreshCw, Terminal } from 'lucide-react';
import { useState } from 'react';

interface ServerDownModalProps {
  onRetry: () => void;
  onClose?: () => void;
}

export function ServerDownModal({ onRetry, onClose }: ServerDownModalProps) {
  const [isRetrying, setIsRetrying] = useState(false);

  const handleRetry = async () => {
    setIsRetrying(true);
    await onRetry();
    setTimeout(() => setIsRetrying(false), 2000);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="bg-red-600 text-white px-6 py-4 rounded-t-lg">
          <div className="flex items-center">
            <AlertTriangle className="h-8 w-8 mr-3" />
            <div>
              <h2 className="text-xl">Server Not Responding</h2>
              <p className="text-red-100 text-sm mt-1">
                EventHub requires a backend server to function
              </p>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-6 space-y-6">
          {/* Problem */}
          <div>
            <h3 className="text-lg text-gray-900 mb-2">What's the Problem?</h3>
            <p className="text-gray-700">
              The Supabase Edge Function that powers EventHub is not responding. This could mean:
            </p>
            <ul className="mt-2 space-y-1 text-gray-700 list-disc list-inside">
              <li>The Edge Function hasn't been deployed yet</li>
              <li>The function is taking too long to start (cold start)</li>
              <li>There's a configuration error in the deployment</li>
              <li>Required environment variables are missing</li>
            </ul>
          </div>

          {/* Solution */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h3 className="text-lg text-gray-900 mb-3 flex items-center">
              <Terminal className="h-5 w-5 mr-2 text-blue-600" />
              How to Fix This
            </h3>
            <ol className="space-y-3 text-gray-700">
              <li className="flex items-start">
                <span className="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm mr-3 flex-shrink-0 mt-0.5">
                  1
                </span>
                <div>
                  <p className="font-medium">Open Supabase Dashboard</p>
                  <a
                    href="https://supabase.com/dashboard"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-700 text-sm flex items-center mt-1"
                  >
                    Go to Dashboard <ExternalLink className="h-3 w-3 ml-1" />
                  </a>
                </div>
              </li>
              
              <li className="flex items-start">
                <span className="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm mr-3 flex-shrink-0 mt-0.5">
                  2
                </span>
                <div>
                  <p className="font-medium">Navigate to Edge Functions</p>
                  <p className="text-sm text-gray-600 mt-1">
                    Find the "Edge Functions" section in the left sidebar
                  </p>
                </div>
              </li>
              
              <li className="flex items-start">
                <span className="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm mr-3 flex-shrink-0 mt-0.5">
                  3
                </span>
                <div>
                  <p className="font-medium">Deploy the Server Function</p>
                  <p className="text-sm text-gray-600 mt-1">
                    Look for a function named "server" or "make-server-a3c77138" and click Deploy
                  </p>
                </div>
              </li>
              
              <li className="flex items-start">
                <span className="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm mr-3 flex-shrink-0 mt-0.5">
                  4
                </span>
                <div>
                  <p className="font-medium">Check Environment Variables</p>
                  <p className="text-sm text-gray-600 mt-1">
                    Ensure SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and SUPABASE_DB_URL are set
                  </p>
                </div>
              </li>
              
              <li className="flex items-start">
                <span className="bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm mr-3 flex-shrink-0 mt-0.5">
                  5
                </span>
                <div>
                  <p className="font-medium">View Logs</p>
                  <p className="text-sm text-gray-600 mt-1">
                    Check the function logs for any error messages
                  </p>
                </div>
              </li>
            </ol>
          </div>

          {/* Additional Help */}
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-2">Still Having Issues?</h4>
            <ul className="text-sm text-gray-700 space-y-2">
              <li>• Cold starts can take 10-30 seconds - wait and retry</li>
              <li>• Check your browser console for detailed error messages</li>
              <li>• Verify your Supabase project is active and not paused</li>
              <li>• Ensure you're using the correct Supabase project URL</li>
            </ul>
          </div>
        </div>

        {/* Actions */}
        <div className="bg-gray-50 px-6 py-4 rounded-b-lg flex items-center justify-between border-t">
          <p className="text-sm text-gray-600">
            The app will work once the server is deployed
          </p>
          <div className="flex gap-3">
            <button
              onClick={handleRetry}
              disabled={isRetrying}
              className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isRetrying ? 'animate-spin' : ''}`} />
              {isRetrying ? 'Checking...' : 'Retry Connection'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
