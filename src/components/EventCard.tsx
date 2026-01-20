import React, { memo, useMemo } from 'react';
import { Event } from '../types';
import { MapPin, Clock, Users, ArrowRight, CheckCircle, CalendarPlus } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface EventCardProps {
  event: Event;
  onClick: () => void;
}

export const EventCard = memo(function EventCard({ event, onClick }: EventCardProps) {
  const { month, day } = useMemo(() => {
    const date = new Date(event.date);
    const dayNum = date.getDate();
    return {
      month: date.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
      day: isNaN(dayNum) ? 1 : dayNum
    };
  }, [event.date]);

  const duration = useMemo(() => {
    // Extract duration if available in time field, otherwise show just time
    // Assuming format like "09:00" or "09:00 - 17:00"
    const timeParts = event.time.split('-');
    if (timeParts.length === 2) {
      const start = timeParts[0].trim();
      const end = timeParts[1].trim();
      // Calculate hours difference (simplified)
      const startHour = parseInt(start.split(':')[0]);
      const endHour = parseInt(end.split(':')[0]);
      const hours = endHour - startHour;
      if (!isNaN(hours) && hours > 0) {
        return `${start} • ${hours} hours`;
      }
    }
    return event.time;
  }, [event.time]);

  const shortLocation = useMemo(() => {
    // Extract only 2-3 key parts of location (e.g., "Venue, City" or "City, Country")
    const parts = event.location.split(',').map(part => part.trim()).filter(part => part);
    if (parts.length <= 2) {
      return event.location;
    }
    // Return last 2-3 most relevant parts (typically venue/building and city, or city and country)
    return parts.slice(-2).join(', ');
  }, [event.location]);

  const spotsLeft = useMemo(() => {
    if (event.max_participants && event.participant_count !== undefined && event.participant_count !== null) {
      return event.max_participants - event.participant_count;
    }
    return null;
  }, [event.max_participants, event.participant_count]);

  const progressPercentage = useMemo(() => {
    if (event.max_participants && event.participant_count !== undefined && event.participant_count !== null) {
      const percentage = (event.participant_count / event.max_participants) * 100;
      return isNaN(percentage) ? 0 : percentage;
    }
    return 0;
  }, [event.max_participants, event.participant_count]);

  const formattedCreatedAt = useMemo(() => {
    if (!event.created_at) return null;
    const date = new Date(event.created_at);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }, [event.created_at]);

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-lg transition-all cursor-pointer"
    >
      {/* Image Section with Overlays */}
      <div className="relative w-full h-64 overflow-hidden bg-gray-900">
        {event.image_url ? (
          <ImageWithFallback
            src={event.image_url}
            alt={event.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
            <span className="text-white text-4xl opacity-50">{event.title.charAt(0)}</span>
          </div>
        )}
        
        {/* Badges - Top Left */}
        <div className="absolute top-4 left-4 flex flex-col gap-2">
          <span className="px-4 py-2 bg-blue-600 text-white rounded-full text-sm">
            {event.category}
          </span>
        </div>

        {/* Date Badge - Top Right */}
        <div className="absolute top-4 right-4 bg-white rounded-2xl px-4 py-3 text-center shadow-lg min-w-[70px]">
          <div className="text-xs text-gray-600">{month}</div>
          <div className="text-3xl text-gray-900 leading-none">{day}</div>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-6">
        {/* Title */}
        <h3 className="text-2xl text-blue-600 mb-6">{event.title}</h3>

        {/* Location */}
        <div className="flex items-center gap-3 text-gray-600 mb-3">
          <MapPin className="w-5 h-5 flex-shrink-0" />
          <span>{shortLocation}</span>
        </div>

        {/* Time */}
        <div className="flex items-center gap-3 text-gray-600 mb-3">
          <Clock className="w-5 h-5 flex-shrink-0" />
          <span>{duration}</span>
        </div>

        {/* Created At */}
        {formattedCreatedAt && (
          <div className="flex items-center gap-3 text-gray-500 mb-4 text-sm">
            <CalendarPlus className="w-4 h-4 flex-shrink-0" />
            <span>Created {formattedCreatedAt}</span>
          </div>
        )}

        {/* Organizer */}
        <div className="flex items-center gap-3 mb-6">
          {event.organizer_profile_image ? (
            <img
              src={event.organizer_profile_image}
              alt={event.organizer_name}
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <div className="w-10 h-10 bg-red-500 rounded-full flex items-center justify-center">
              <span className="text-white">
                {event.organizer_name?.charAt(0).toUpperCase()}
              </span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <span className="text-gray-900">{event.organizer_name}</span>
            <CheckCircle className="w-4 h-4 text-blue-500 fill-blue-500" />
          </div>
        </div>

        {/* Registration Progress */}
        {event.max_participants && (
          <div className="mb-6">
            <div className="flex items-center justify-between text-gray-600 mb-2">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                <span>{event.participant_count || 0}/{event.max_participants} registered</span>
              </div>
              {spotsLeft !== null && spotsLeft > 0 && (
                <span className="text-gray-600">{spotsLeft} spots left</span>
              )}
            </div>
            {/* Progress Bar */}
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-600 rounded-full transition-all"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>
        )}

        {/* Bottom Section - Price and View Details */}
        <div className="flex items-center justify-between pt-4">
          {event.is_free ? (
            <span className="px-5 py-2 bg-green-50 text-green-600 rounded-xl">
              Free Entry
            </span>
          ) : (
            <span className="px-5 py-2 bg-blue-50 text-blue-600 rounded-xl">
              ${event.price || 0}
            </span>
          )}
          <button className="text-blue-600 flex items-center gap-2 hover:gap-3 transition-all">
            View Details
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
});