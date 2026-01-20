import React, { useState, useEffect } from 'react';
import { Event } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useDialogContext } from '../contexts/DialogContext';
import { projectId } from '../utils/supabase/info';
import { RegistrationForm } from './RegistrationForm';
import { ImageWithFallback } from './figma/ImageWithFallback';
import {
  Calendar,
  MapPin,
  Users,
  DollarSign,
  Tag,
  Building2,
  ArrowLeft,
  CheckCircle,
} from 'lucide-react';

interface EventDetailProps {
  event: Event;
  onBack: () => void;
}

export function EventDetail({ event, onBack }: EventDetailProps) {
  const { accessToken, user } = useAuth();
  const { alert } = useDialogContext();
  const [isRegistered, setIsRegistered] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checkingRegistration, setCheckingRegistration] = useState(true);
  const [showRegistrationForm, setShowRegistrationForm] = useState(false);

  useEffect(() => {
    checkRegistrationStatus();
  }, [event.id]);

  const checkRegistrationStatus = async () => {
    if (!accessToken) {
      setCheckingRegistration(false);
      return;
    }

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a3c77138/events/${event.id}/check-registration`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        setIsRegistered(data.isRegistered);
      }
    } catch (error) {
      console.error('Error checking registration:', error);
    } finally {
      setCheckingRegistration(false);
    }
  };

  const handleRegister = async () => {
    if (!accessToken || isRegistered) return;

    // Check if event has custom registration form
    if (event.registration_fields && event.registration_fields.length > 0) {
      setShowRegistrationForm(true);
      return;
    }

    // Otherwise use simple registration
    setLoading(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a3c77138/events/${event.id}/register`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        setIsRegistered(true);
        // Update participant count
        event.participant_count += 1;
      } else {
        const error = await response.json();
        await alert(error.error || 'Failed to register', 'Registration Failed', 'error');
      }
    } catch (error) {
      console.error('Error registering for event:', error);
      await alert('Failed to register for event', 'Registration Failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRegistrationSuccess = () => {
    setShowRegistrationForm(false);
    setIsRegistered(true);
    event.participant_count += 1;
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      weekday: 'long',
      month: 'long', 
      day: 'numeric', 
      year: 'numeric' 
    });
  };

  // Simple map placeholder - in production, you'd use Google Maps or Mapbox
  const mapUrl = event.latitude && event.longitude
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${event.longitude - 0.01},${event.latitude - 0.01},${event.longitude + 0.01},${event.latitude + 0.01}&layer=mapnik&marker=${event.latitude},${event.longitude}`
    : null;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to events
      </button>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Event Image */}
        {event.image_url && (
          <div className="w-full h-80 overflow-hidden">
            <ImageWithFallback
              src={event.image_url}
              alt={event.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-8">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-3">
                <span className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm">
                  <Tag className="w-3 h-3 inline mr-1" />
                  {event.category}
                </span>
              </div>
              <h1 className="text-3xl mb-2">{event.title}</h1>
              <div className="flex items-center gap-2">
                {event.organizer_profile_image ? (
                  <img
                    src={event.organizer_profile_image}
                    alt={event.organizer_name}
                    className="w-8 h-8 rounded-full object-cover border-2 border-white/30"
                  />
                ) : (
                  <div className="w-8 h-8 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border-2 border-white/30">
                    <span className="text-white text-sm">
                      {event.organizer_name?.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
                <p className="text-blue-100">Organized by {event.organizer_name}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-4xl mb-1">
                {event.is_free ? 'FREE' : `$${event.price}`}
              </div>
              {!event.is_free && <div className="text-blue-100 text-sm">per person</div>}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          {/* Key Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-blue-600 mt-1" />
              <div>
                <div className="text-gray-500 text-sm">Date & Time</div>
                <div className="text-gray-900">{formatDate(event.date)}</div>
                <div className="text-gray-700">{event.time}</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-blue-600 mt-1" />
              <div>
                <div className="text-gray-500 text-sm">Location</div>
                <div className="text-gray-900">{event.location}</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Users className="w-5 h-5 text-blue-600 mt-1" />
              <div>
                <div className="text-gray-500 text-sm">Participants</div>
                <div className="text-gray-900">
                  {event.participant_count} registered
                  {event.max_participants && ` / ${event.max_participants} max`}
                </div>
              </div>
            </div>

            {event.partners && event.partners.length > 0 && (
              <div className="flex items-start gap-3">
                <Building2 className="w-5 h-5 text-blue-600 mt-1" />
                <div>
                  <div className="text-gray-500 text-sm">Partners</div>
                  <div className="text-gray-900">{event.partners.join(', ')}</div>
                </div>
              </div>
            )}
          </div>

          {/* Description */}
          <div className="mb-8">
            <h2 className="text-xl text-gray-900 mb-3">About this event</h2>
            <p className="text-gray-700 whitespace-pre-wrap">{event.description}</p>
          </div>

          {/* Map */}
          {mapUrl && (
            <div className="mb-8">
              <h2 className="text-xl text-gray-900 mb-3">Location</h2>
              <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden">
                <iframe
                  src={mapUrl}
                  className="w-full h-full"
                  style={{ border: 0 }}
                  loading="lazy"
                />
              </div>
            </div>
          )}

          {/* Registration Button */}
          {user?.role === 'participant' && (
            <div className="border-t border-gray-200 pt-6">
              {checkingRegistration ? (
                <div className="text-center text-gray-600">Checking registration status...</div>
              ) : isRegistered ? (
                <div className="flex items-center justify-center gap-2 text-green-600 bg-green-50 py-3 rounded-lg">
                  <CheckCircle className="w-5 h-5" />
                  You are registered for this event
                </div>
              ) : (
                <button
                  onClick={handleRegister}
                  disabled={loading}
                  className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? 'Registering...' : 'Register for this event'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Custom Registration Form Modal */}
      {showRegistrationForm && event.registration_fields && (
        <RegistrationForm
          eventId={event.id}
          eventTitle={event.title}
          registrationFields={event.registration_fields}
          onClose={() => setShowRegistrationForm(false)}
          onSuccess={handleRegistrationSuccess}
        />
      )}
    </div>
  );
}
