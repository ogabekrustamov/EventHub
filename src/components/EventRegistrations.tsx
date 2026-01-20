import { useState, useEffect, useCallback } from 'react';
import { ArrowLeft, Download, Users, RefreshCw } from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { useAuth } from '../contexts/AuthContext';
import { apiCache } from '../utils/cache';
import * as XLSX from 'xlsx';

interface Registration {
  id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  registered_at: string;
  form_data: Record<string, any>;
}

interface RegistrationField {
  id: string;
  type: string;
  label: string;
  required?: boolean;
  options?: string[];
}

interface EventInfo {
  id: string;
  title: string;
  registration_fields: RegistrationField[];
}

interface EventRegistrationsProps {
  eventId: string;
  onBack: () => void;
}

export function EventRegistrations({ eventId, onBack }: EventRegistrationsProps) {
  const { accessToken } = useAuth();
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [eventInfo, setEventInfo] = useState<EventInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const fetchRegistrations = useCallback(async (forceRefresh = false) => {
    if (forceRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError('');

    if (!accessToken) {
      console.error('EventRegistrations: No access token available');
      setError('Please log in to view registrations');
      setLoading(false);
      setRefreshing(false);
      return;
    }

    console.log('EventRegistrations: Fetching registrations for event:', eventId);

    // Invalidate cache when force refreshing
    if (forceRefresh) {
      apiCache.invalidatePattern('registrations');
      apiCache.invalidatePattern('events');
    }

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a3c77138/events/${eventId}/registrations`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      console.log('EventRegistrations: Response status:', response.status);

      if (response.ok) {
        const data = await response.json();
        console.log('EventRegistrations: Success, found registrations:', data.registrations?.length || 0);
        setRegistrations(data.registrations);
        setEventInfo(data.event);
      } else {
        const errorData = await response.json();
        console.error('EventRegistrations: Server error:', errorData);
        setError(errorData.error || 'Failed to load registrations');
      }
    } catch (err) {
      console.error('EventRegistrations: Network error:', err);
      setError('Network error while loading registrations');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [eventId, accessToken]);

  useEffect(() => {
    if (accessToken) {
      // Always fetch fresh data when viewing registrations
      fetchRegistrations(true);
    } else {
      setLoading(false);
    }
  }, [accessToken, fetchRegistrations]);

  const exportToExcel = () => {
    if (!registrations.length || !eventInfo) return;

    // Prepare data for Excel
    const excelData = registrations.map(reg => {
      const row: Record<string, any> = {
        'Registration ID': reg.id,
        'User Name': reg.user_name,
        'User Email': reg.user_email,
        'Registered At': new Date(reg.registered_at).toLocaleString(),
      };

      // Add custom form fields
      eventInfo.registration_fields.forEach(field => {
        const value = reg.form_data[field.id];
        if (field.type === 'file' && value) {
          row[field.label] = 'File uploaded';
        } else if (Array.isArray(value)) {
          row[field.label] = value.join(', ');
        } else {
          row[field.label] = value || '';
        }
      });

      return row;
    });

    // Create worksheet
    const ws = XLSX.utils.json_to_sheet(excelData);
    
    // Create workbook
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Registrations');

    // Generate file name
    const fileName = `${eventInfo.title.replace(/[^a-z0-9]/gi, '_')}_registrations_${new Date().toISOString().split('T')[0]}.xlsx`;

    // Download
    XLSX.writeFile(wb, fileName);
  };

  const formatFieldValue = (field: RegistrationField, value: any) => {
    if (!value) return '-';
    
    if (field.type === 'file') {
      return <span className="text-blue-600">File uploaded</span>;
    }
    
    if (Array.isArray(value)) {
      return value.join(', ');
    }
    
    if (field.type === 'checkbox') {
      return value ? 'Yes' : 'No';
    }
    
    return String(value);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading registrations...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-6xl mx-auto">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Registrations
          </button>
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <p className="text-red-600">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft className="w-5 h-5" />
            Back to Registrations
          </button>
          
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-gray-900 mb-2">{eventInfo?.title}</h1>
                <div className="flex items-center gap-4 text-gray-600">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    <span>{registrations.length} {registrations.length === 1 ? 'Registration' : 'Registrations'}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <button
                  onClick={() => fetchRegistrations(true)}
                  disabled={refreshing}
                  className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                  {refreshing ? 'Refreshing...' : 'Refresh'}
                </button>
                
                {registrations.length > 0 && (
                  <button
                    onClick={exportToExcel}
                    className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Download className="w-5 h-5" />
                    Download Excel
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Registrations Table */}
        {registrations.length === 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-gray-900 mb-2">No registrations yet</h3>
            <p className="text-gray-600">When people register for your event, they will appear here.</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm text-gray-600 whitespace-nowrap">Name</th>
                    <th className="px-4 py-3 text-left text-sm text-gray-600 whitespace-nowrap">Email</th>
                    <th className="px-4 py-3 text-left text-sm text-gray-600 whitespace-nowrap">Registered At</th>
                    {eventInfo?.registration_fields.map((field) => (
                      <th key={field.id} className="px-4 py-3 text-left text-sm text-gray-600 whitespace-nowrap">
                        {field.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {registrations.map((registration) => (
                    <tr key={registration.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm text-gray-900 whitespace-nowrap">{registration.user_name}</td>
                      <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">{registration.user_email}</td>
                      <td className="px-4 py-3 text-sm text-gray-500 whitespace-nowrap">
                        {new Date(registration.registered_at).toLocaleString()}
                      </td>
                      {eventInfo?.registration_fields.map((field) => (
                        <td key={field.id} className="px-4 py-3 text-sm text-gray-900 whitespace-nowrap">
                          {formatFieldValue(field, registration.form_data[field.id])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
