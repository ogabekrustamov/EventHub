import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { projectId } from '../utils/supabase/info';
import { Users, Calendar, Eye, RefreshCw } from 'lucide-react';
import { apiCache } from '../utils/cache';

interface EventWithRegistrations {
  id: string;
  title: string;
  date: string;
  location: string;
  registration_count: number;
}

interface RegistrationsOverviewProps {
  onViewDetails: (eventId: string) => void;
  onNavigateToDashboard?: () => void;
}

export function RegistrationsOverview({ onViewDetails }: RegistrationsOverviewProps) {
  const { accessToken } = useAuth();
  const [events, setEvents] = useState<EventWithRegistrations[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const fetchMyEventsWithRegistrations = useCallback(async (forceRefresh = false) => {
    if (!accessToken) {
      setLoading(false);
      return;
    }

    try {
      if (forceRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      
      // Invalidate cache on page load to ensure fresh data
      if (forceRefresh) {
        apiCache.invalidatePattern('my-events');
        apiCache.invalidatePattern('registrations');
      }

      // Fetch my events
      const eventsResponse = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a3c77138/my-events`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (eventsResponse.ok) {
        const eventsData = await eventsResponse.json();
        console.log('Events data:', eventsData);
        
        // Filter only published events (can't have registrations if not published)
        const publishedEvents = (eventsData.events || []).filter((e: any) => e && e.status === 'published');
        
        // Fetch registration counts for each event
        const eventsWithCounts = await Promise.all(
          publishedEvents.map(async (event: any) => {
            try {
              const regResponse = await fetch(
                `https://${projectId}.supabase.co/functions/v1/make-server-a3c77138/events/${event.id}/registrations`,
                {
                  headers: {
                    'Authorization': `Bearer ${accessToken}`,
                  },
                }
              );

              if (regResponse.ok) {
                const regData = await regResponse.json();
                console.log('Registration data for event', event.title, ':', regData);
                return {
                  id: event.id,
                  title: event.title,
                  date: event.date,
                  location: event.location,
                  registration_count: regData.registrations?.length || 0,
                };
              } else {
                const error = await regResponse.json();
                console.error('Failed to fetch registrations for event:', event.id, error);
                
                // If authorization failed (403), skip this event entirely
                // This can happen if the event list contains events from another account
                if (regResponse.status === 403) {
                  console.warn('Skipping event due to authorization error - event may be from different account');
                  return null;
                }
              }
            } catch (err) {
              console.error('Error fetching registrations for event:', event.id, err);
            }

            return {
              id: event.id,
              title: event.title,
              date: event.date,
              location: event.location,
              registration_count: 0,
            };
          })
        );

        // Filter out null entries (events that failed authorization)
        const validEvents = eventsWithCounts.filter(e => e !== null);
        
        console.log('Events with counts:', validEvents);
        setEvents(validEvents);
        setError('');
      } else {
        const errorData = await eventsResponse.json();
        console.error('Failed to load events:', errorData);
        setError('Failed to load events');
      }
    } catch (err) {
      console.error('Error fetching events:', err);
      setError('Network error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [accessToken]);

  useEffect(() => {
    // Always fetch fresh data when this component mounts
    fetchMyEventsWithRegistrations(true);
  }, [fetchMyEventsWithRegistrations]);

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading registrations...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-gray-900 mb-2">Event Registrations</h1>
          <p className="text-gray-600">View who registered for your events</p>
        </div>
        <button
          onClick={() => fetchMyEventsWithRegistrations(true)}
          disabled={refreshing}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {events.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-gray-900 mb-2">No published events</h3>
          <p className="text-gray-600">You need to publish your events and set up registration forms to receive registrations.</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-sm text-gray-600">Event Title</th>
                  <th className="px-6 py-3 text-left text-sm text-gray-600">Date</th>
                  <th className="px-6 py-3 text-left text-sm text-gray-600">Location</th>
                  <th className="px-6 py-3 text-left text-sm text-gray-600">Registrations</th>
                  <th className="px-6 py-3 text-left text-sm text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {events.map((event) => (
                  <tr key={event.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 text-gray-900">{event.title}</td>
                    <td className="px-6 py-4 text-gray-600 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        {new Date(event.date).toLocaleDateString('en-US', { 
                          month: 'short', 
                          day: 'numeric', 
                          year: 'numeric' 
                        })}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{event.location}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-blue-600" />
                        <span className={`${event.registration_count > 0 ? 'text-blue-600' : 'text-gray-500'}`}>
                          {event.registration_count}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => onViewDetails(event.id)}
                        className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                      >
                        <Eye className="w-4 h-4" />
                        View Registrations
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
