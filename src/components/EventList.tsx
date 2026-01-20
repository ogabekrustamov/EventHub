import React, { useState, useEffect, useMemo, useCallback, memo } from 'react';
import { Event, EVENT_CATEGORIES } from '../types';
import { EventCard } from './EventCard';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { Filter, Search } from 'lucide-react';
import { apiCache } from '../utils/cache';

interface EventListProps {
  onEventClick: (event: Event) => void;
}

export const EventList = memo(function EventList({ onEventClick }: EventListProps) {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchEvents = useCallback(async () => {
    try {
      setLoading(true);
      const cacheKey = `events-${selectedCategory}`;
      
      // Check cache first
      const cachedData = apiCache.get<Event[]>(cacheKey);
      if (cachedData) {
        setEvents(cachedData);
        setLoading(false);
        return;
      }

      const url = `https://${projectId}.supabase.co/functions/v1/make-server-a3c77138/events${
        selectedCategory !== 'all' ? `?category=${encodeURIComponent(selectedCategory)}` : ''
      }`;

      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        // Filter out null/undefined values (include both draft and published events)
        const validEvents = (data.events || []).filter((e: Event | null) => 
          e !== null && e !== undefined
        );
        setEvents(validEvents);
        // Cache the result for 30 seconds
        apiCache.set(cacheKey, validEvents, 30000);
      }
    } catch (error) {
      console.error('Error fetching events:', error);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const filteredEvents = useMemo(() => {
    if (!searchQuery) return events;
    
    const query = searchQuery.toLowerCase();
    return events.filter(event => {
      if (!event) return false;
      return (
        event.title.toLowerCase().includes(query) ||
        event.description.toLowerCase().includes(query) ||
        event.location.toLowerCase().includes(query) ||
        event.organizer_name.toLowerCase().includes(query)
      );
    });
  }, [events, searchQuery]);

  const eventStats = useMemo(() => {
    const draft = filteredEvents.filter(e => e.status === 'draft').length;
    const published = filteredEvents.filter(e => e.status === 'published').length;
    return { draft, published, total: filteredEvents.length };
  }, [filteredEvents]);

  const handleCategoryChange = useCallback((category: string) => {
    setSelectedCategory(category);
  }, []);

  const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    // Update immediately for responsive UI
    setSearchQuery(e.target.value);
  }, []);

  const handleClearSearch = useCallback(() => {
    setSearchQuery('');
  }, []);

  return (
    <>

      {/* Search Bar */}
      <div className="mb-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search events by title, description, location, or organizer..."
            value={searchQuery}
            onChange={handleSearchChange}
            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
          />
        </div>
      </div>

      {/* Category Filter */}
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="w-5 h-5 text-gray-600" />
          <span className="text-gray-700">Filter by category:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleCategoryChange('all')}
            className={`px-4 py-2 rounded-lg transition-colors ${
              selectedCategory === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            All Categories
          </button>
          {EVENT_CATEGORIES.map((category) => (
            <button
              key={category}
              onClick={() => handleCategoryChange(category)}
              className={`px-4 py-2 rounded-lg transition-colors ${
                selectedCategory === category
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Event Stats */}
      {!loading && filteredEvents.length > 0 && (
        <div className="mb-4 flex items-center gap-4 text-sm text-gray-600">
          <span>Showing {eventStats.total} event{eventStats.total !== 1 ? 's' : ''}</span>
          {eventStats.draft > 0 && (
            <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full">
              {eventStats.draft} Draft
            </span>
          )}
          {eventStats.published > 0 && (
            <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full">
              {eventStats.published} Published
            </span>
          )}
        </div>
      )}

      {/* Events Grid */}
      {loading ? (
        <div className="text-center py-12">
          <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-600">Loading events...</p>
        </div>
      ) : filteredEvents.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-gray-600">No events found.</p>
          {searchQuery && (
            <button
              onClick={handleClearSearch}
              className="mt-4 text-blue-600 hover:underline"
            >
              Clear search
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredEvents.map((event) => (
            <EventCard key={event.id} event={event} onClick={() => onEventClick(event)} />
          ))}
        </div>
      )}
    </>
  );
});
