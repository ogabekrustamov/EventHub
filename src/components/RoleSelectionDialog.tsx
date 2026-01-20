import React, { useState } from 'react';
import { X, Users, Calendar } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface RoleSelectionDialogProps {
  onClose: () => void;
  accessToken: string;
  onRoleSelected: () => void;
}

export function RoleSelectionDialog({ onClose, accessToken, onRoleSelected }: RoleSelectionDialogProps) {
  const [role, setRole] = useState<'event_maker' | 'participant'>('participant');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError('');
    setLoading(true);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a3c77138/update-role`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ role }),
        }
      );

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to set role');
      }

      // Notify parent that role was selected
      onRoleSelected();
    } catch (err: any) {
      setError(err.message || 'Failed to set role');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="text-center mb-8">
          <h2 className="text-2xl text-gray-900 mb-2">Choose Your Role</h2>
          <p className="text-gray-600">How would you like to use EventHub?</p>
        </div>

        <div className="space-y-4 mb-6">
          <button
            onClick={() => setRole('participant')}
            className={`w-full p-6 border-2 rounded-xl transition-all text-left ${
              role === 'participant'
                ? 'border-blue-600 bg-blue-50'
                : 'border-gray-300 hover:border-blue-300'
            }`}
          >
            <div className="flex items-start gap-4">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                role === 'participant' ? 'bg-blue-100' : 'bg-gray-100'
              }`}>
                <Users className={`w-6 h-6 ${
                  role === 'participant' ? 'text-blue-600' : 'text-gray-600'
                }`} />
              </div>
              <div>
                <div className="text-lg text-gray-900 mb-1">Join as Participant</div>
                <div className="text-sm text-gray-600">
                  Discover and register for technology and academic events in your area
                </div>
              </div>
            </div>
          </button>

          <button
            onClick={() => setRole('event_maker')}
            className={`w-full p-6 border-2 rounded-xl transition-all text-left ${
              role === 'event_maker'
                ? 'border-indigo-600 bg-indigo-50'
                : 'border-gray-300 hover:border-indigo-300'
            }`}
          >
            <div className="flex items-start gap-4">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                role === 'event_maker' ? 'bg-indigo-100' : 'bg-gray-100'
              }`}>
                <Calendar className={`w-6 h-6 ${
                  role === 'event_maker' ? 'text-indigo-600' : 'text-gray-600'
                }`} />
              </div>
              <div>
                <div className="text-lg text-gray-900 mb-1">Join as Event Maker</div>
                <div className="text-sm text-gray-600">
                  Create, manage, and promote your technology and academic events
                </div>
              </div>
            </div>
          </button>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm mb-4">
            {error}
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Setting up your account...' : 'Continue'}
        </button>
      </div>
    </div>
  );
}
