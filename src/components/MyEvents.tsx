import React, { useState, useEffect, useCallback, memo } from 'react';
import { Event } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useDialogContext } from '../contexts/DialogContext';
import { projectId } from '../utils/supabase/info';
import { Calendar, Edit, Trash2, FileEdit, Users, MapPin } from 'lucide-react';
import { apiCache } from '../utils/cache';

interface MyEventsProps {
  onEventClick: (event: Event) => void;
  onEditEvent?: (event: Event) => void;
  onSetupForm?: (eventId: string) => void;
  onNavigateToDashboard?: () => void;
  onViewRegistrations?: (eventId: string) => void;
}

export const MyEvents = memo(function MyEvents({ onEventClick, onEditEvent, onSetupForm, onViewRegistrations }: MyEventsProps) {
  const { accessToken, user } = useAuth();
  const { confirm, alert } = useDialogContext();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingEventId, setDeletingEventId] = useState<string | null>(null);

  const fetchMyEvents = useCallback(async () => {
    if (!accessToken) return;

    try {
      setLoading(true);
      const cacheKey = `my-events-${user?.id}`;
      
      // Check cache first
      const cachedData = apiCache.get<Event[]>(cacheKey);
      if (cachedData) {
        setEvents(cachedData);
        setLoading(false);
        return;
      }

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a3c77138/my-events`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        // Filter out any null or undefined events
        const validEvents = (data.events || []).filter((e: Event | null) => e !== null && e !== undefined);
        setEvents(validEvents);
        // Cache for 20 seconds
        apiCache.set(cacheKey, validEvents, 20000);
      }
    } catch (error) {
      console.error('Error fetching my events:', error);
    } finally {
      setLoading(false);
    }
  }, [accessToken, user?.id]);

  useEffect(() => {
    fetchMyEvents();
  }, [fetchMyEvents]);

  const handleDeleteEvent = useCallback(async (eventId: string) => {
    const confirmed = await confirm('Are you sure you want to delete this event? This action cannot be undone.', 'Delete Event');
    
    if (!confirmed) {
      return;
    }

    setDeletingEventId(eventId);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a3c77138/events/${eventId}`,
        {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        setEvents(prevEvents => prevEvents.filter(e => e.id !== eventId));
        // Invalidate cache
        apiCache.invalidatePattern('events');
        apiCache.invalidatePattern('my-events');
        await alert('Event deleted successfully', 'Success', 'success');
      } else {
        const error = await response.json();
        await alert(error.error || 'Failed to delete event', 'Error', 'error');
      }
    } catch (error) {
      console.error('Error deleting event:', error);
      await alert('Failed to delete event', 'Error', 'error');
    } finally {
      setDeletingEventId(null);
    }
  }, [accessToken, confirm, alert]);

  const title = user?.role === 'event_maker' ? 'My Created Events' : 'My Registered Events';
  const emptyMessage = user?.role === 'event_maker' 
    ? "You haven't created any events yet" 
    : "You haven't registered for any events yet";

  return (
    <>
      <div className="mb-6">
        <h1 className="text-gray-900 mb-2">{title}</h1>
        <p className="text-gray-600">
          {user?.role === 'event_maker' 
            ? 'Manage your event announcements' 
            : 'View events you have registered for'
          }
        </p>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-600">Loading events...</p>
        </div>
      ) : events.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">{emptyMessage}</p>
          {user?.role === 'participant' && (
            <p className="text-gray-500 text-sm">
              Browse all events to find something interesting
            </p>
          )}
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
                  <th className="px-6 py-3 text-left text-sm text-gray-600">Category</th>
                  <th className="px-6 py-3 text-left text-sm text-gray-600">Status</th>
                  <th className="px-6 py-3 text-left text-sm text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {events.map((event) => (
                  <tr key={event.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <button
                        onClick={() => onEventClick(event)}
                        className="text-blue-600 hover:text-blue-700 hover:underline text-left"
                      >
                        {event.title}
                      </button>
                    </td>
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
                    <td className="px-6 py-4 text-gray-600">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        <span className="truncate max-w-xs">{event.location}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-gray-600">{event.category}</td>
                    <td className="px-6 py-4">
                      {event.status === 'draft' ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs bg-yellow-100 text-yellow-800">
                          Draft
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs bg-green-100 text-green-800">
                          Published
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {user?.role === 'event_maker' && (
                          <>
                            {event.status === 'draft' && onSetupForm && (
                              <button
                                onClick={() => onSetupForm(event.id)}
                                className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                title="Setup registration form"
                              >
                                <FileEdit className="w-4 h-4" />
                              </button>
                            )}
                            {onEditEvent && (
                              <button
                                onClick={() => onEditEvent(event)}
                                className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                title="Edit event"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                            )}
                            <button
                              onClick={() => handleDeleteEvent(event.id)}
                              disabled={deletingEventId === event.id}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                              title="Delete event"
                            >
                              {deletingEventId === event.id ? (
                                <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                              ) : (
                                <Trash2 className="w-4 h-4" />
                              )}
                            </button>

                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
});
