import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useDialogContext } from '../contexts/DialogContext';
import { projectId } from '../utils/supabase/info';
import { EVENT_CATEGORIES, FormField } from '../types';
import { ArrowLeft, Plus, X, Upload, Image as ImageIcon } from 'lucide-react';
import { LocationPicker } from './LocationPicker';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { apiCache } from '../utils/cache';

interface CreateEventProps {
  onBack: () => void;
  onSuccess: (eventId: string) => void;
}

const DEFAULT_FIELDS: FormField[] = [
  { id: 'name', type: 'text', label: 'Name', required: true },
  { id: 'surname', type: 'text', label: 'Surname', required: true },
  { id: 'phone', type: 'phone', label: 'Phone Number', required: true },
  { id: 'email', type: 'email', label: 'Email', required: true },
];

export function CreateEvent({ onBack, onSuccess }: CreateEventProps) {
  const { accessToken } = useAuth();
  const { alert } = useDialogContext();
  const [loading, setLoading] = useState(false);
  const [partners, setPartners] = useState<string[]>([]);
  const [partnerInput, setPartnerInput] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'IT & Technology',
    date: '',
    time: '',
    location: '',
    latitude: '',
    longitude: '',
    is_free: true,
    price: 0,
    max_participants: '',
    image_url: '',
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    
    if (type === 'checkbox') {
      const checked = (e.target as HTMLInputElement).checked;
      setFormData(prev => ({ ...prev, [name]: checked }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const addPartner = () => {
    if (partnerInput.trim() && !partners.includes(partnerInput.trim())) {
      setPartners([...partners, partnerInput.trim()]);
      setPartnerInput('');
    }
  };

  const removePartner = (partner: string) => {
    setPartners(partners.filter(p => p !== partner));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLocationSelect = (location: string, latitude: number, longitude: number) => {
    setFormData(prev => ({
      ...prev,
      location,
      latitude: latitude.toString(),
      longitude: longitude.toString(),
    }));
  };

  const validateForm = async (): Promise<boolean> => {
    // Validate required text fields
    if (!formData.title.trim()) {
      await alert('Please enter an event title', 'Validation Error', 'warning');
      return false;
    }

    if (!formData.description.trim()) {
      await alert('Please enter an event description', 'Validation Error', 'warning');
      return false;
    }

    // Validate image is required
    if (!imagePreview) {
      await alert('Please upload an event image. An attractive image helps participants discover your event!', 'Image Required', 'warning');
      return false;
    }

    // Validate category
    if (!formData.category) {
      await alert('Please select a category', 'Validation Error', 'warning');
      return false;
    }

    // Validate date
    if (!formData.date) {
      await alert('Please select an event date', 'Validation Error', 'warning');
      return false;
    }

    // Validate time
    if (!formData.time) {
      await alert('Please select an event time', 'Validation Error', 'warning');
      return false;
    }

    // Validate location with coordinates
    if (!formData.location.trim()) {
      await alert('Please select a location using the map search', 'Validation Error', 'warning');
      return false;
    }

    if (!formData.latitude || !formData.longitude) {
      await alert('Please select a location from the map to get coordinates', 'Location Coordinates Required', 'warning');
      return false;
    }

    // Validate partners (now required)
    if (partners.length === 0) {
      await alert('Please add at least one partner organization', 'Partners Required', 'warning');
      return false;
    }

    // Validate price if not free
    if (!formData.is_free && (!formData.price || Number(formData.price) <= 0)) {
      await alert('Please enter a valid price for the event', 'Validation Error', 'warning');
      return false;
    }

    // Validate max participants (now required)
    if (!formData.max_participants || Number(formData.max_participants) < 1) {
      await alert('Please specify the maximum number of participants (must be at least 1)', 'Validation Error', 'warning');
      return false;
    }

    return true;
  };

  const createEvent = async (status: 'draft' | 'published') => {
    // Validate form before submitting
    const isValid = await validateForm();
    if (!isValid) {
      return null;
    }

    setLoading(true);

    try {
      const eventData = {
        ...formData,
        partners,
        price: formData.is_free ? 0 : Number(formData.price),
        max_participants: formData.max_participants ? Number(formData.max_participants) : null,
        latitude: formData.latitude ? Number(formData.latitude) : null,
        longitude: formData.longitude ? Number(formData.longitude) : null,
        status,
        image_url: imagePreview,
        registration_fields: DEFAULT_FIELDS,
      };

      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a3c77138/events`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify(eventData),
        }
      );

      if (response.ok) {
        const result = await response.json();
        // Invalidate cache
        apiCache.invalidatePattern('events');
        apiCache.invalidatePattern('my-events');
        return result.event.id;
      } else {
        const error = await response.json();
        await alert(error.error || 'Failed to create event', 'Creation Failed', 'error');
        return null;
      }
    } catch (error) {
      console.error('Error creating event:', error);
      await alert('Failed to create event', 'Creation Failed', 'error');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const handleContinueToForm = async (e: React.FormEvent) => {
    e.preventDefault();
    const eventId = await createEvent('draft');
    if (eventId) {
      onSuccess(eventId);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-5 h-5" />
        Back
      </button>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        <h1 className="text-3xl text-gray-900 mb-2">Create New Event</h1>
        <p className="text-gray-600 mb-2">
          Fill in all the details to create your event announcement
        </p>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <p className="text-sm text-blue-900 font-medium mb-2">📋 Required Fields:</p>
          <ul className="text-sm text-blue-800 space-y-1 ml-4 list-disc">
            <li>Event Title, Description, and Category</li>
            <li>Event Image (helps attract participants)</li>
            <li>Date and Time</li>
            <li>Location with map coordinates</li>
            <li>At least one Partner Organization</li>
            <li>Maximum number of Participants</li>
            <li>Price (if not free)</li>
          </ul>
        </div>

        <form className="space-y-6">
          <div>
            <label className="block text-gray-700 mb-2">Event Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              placeholder="Tech Innovation Summit 2024"
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 mb-2">Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
              placeholder="Describe your event..."
              required
            />
          </div>

          <div>
            <label className="block text-gray-700 mb-2">
              Event Image *
              <span className="text-sm text-gray-500 ml-2">(Required - helps attract participants)</span>
            </label>
            <div className="flex items-start gap-4">
              {imagePreview ? (
                <div className="relative w-full">
                  <ImageWithFallback
                    src={imagePreview}
                    alt="Event preview"
                    className="w-full h-48 object-cover rounded-lg border-2 border-green-300"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setImageFile(null);
                      setImagePreview('');
                    }}
                    className="absolute top-2 right-2 p-2 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <div className="absolute bottom-2 left-2 px-3 py-1 bg-green-600 text-white text-sm rounded-full">
                    ✓ Image uploaded
                  </div>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-red-300 rounded-lg hover:bg-red-50 cursor-pointer transition-colors bg-red-50/30">
                  <div className="text-center">
                    <ImageIcon className="w-12 h-12 text-red-500 mx-auto mb-2" />
                    <span className="text-sm text-gray-900 font-medium">Click to upload event image *</span>
                    <span className="text-xs text-gray-600 block mt-1">PNG, JPG up to 10MB</span>
                    <span className="text-xs text-red-600 block mt-2 font-medium">⚠️ Required field</span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          <div>
            <label className="block text-gray-700 mb-2">Category *</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              required
            >
              {EVENT_CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-gray-700 mb-2">Date *</label>
              <input
                type="date"
                name="date"
                value={formData.date}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-gray-700 mb-2">Time *</label>
              <input
                type="time"
                name="time"
                value={formData.time}
                onChange={handleChange}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                required
              />
            </div>
          </div>

          <div>
            <LocationPicker
              initialLocation={formData.location}
              initialLatitude={formData.latitude ? Number(formData.latitude) : undefined}
              initialLongitude={formData.longitude ? Number(formData.longitude) : undefined}
              onLocationSelect={handleLocationSelect}
            />
          </div>

          <div>
            <label className="block text-gray-700 mb-2">
              Partner Organizations *
              <span className="text-sm text-gray-500 ml-2">(Add at least one partner)</span>
            </label>
            <div className="flex gap-2 mb-2">
              <input
                type="text"
                value={partnerInput}
                onChange={(e) => setPartnerInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addPartner())}
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                placeholder="Add partner organization (e.g., Tech University, Innovation Hub)"
              />
              <button
                type="button"
                onClick={addPartner}
                className="px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
            {partners.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {partners.map(partner => (
                  <span
                    key={partner}
                    className="px-3 py-1 bg-blue-50 text-blue-700 rounded-full flex items-center gap-2"
                  >
                    {partner}
                    <button
                      type="button"
                      onClick={() => removePartner(partner)}
                      className="hover:text-blue-900"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-red-600 mt-1">⚠️ Please add at least one partner organization</p>
            )}
          </div>

          <div className="border border-gray-200 rounded-lg p-4">
            <label className="flex items-center gap-2 mb-4">
              <input
                type="checkbox"
                name="is_free"
                checked={formData.is_free}
                onChange={handleChange}
                className="w-4 h-4 text-blue-600"
              />
              <span className="text-gray-700">This is a free event</span>
            </label>

            {!formData.is_free && (
              <div>
                <label className="block text-gray-700 mb-2">Price ($) *</label>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="29.99"
                  required={!formData.is_free}
                />
              </div>
            )}
          </div>

          <div>
            <label className="block text-gray-700 mb-2">
              Maximum Participants *
              <span className="text-sm text-gray-500 ml-2">(Required)</span>
            </label>
            <input
              type="number"
              name="max_participants"
              value={formData.max_participants}
              onChange={handleChange}
              min="1"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              placeholder="e.g., 100"
              required
            />
          </div>

          <button
            type="button"
            onClick={handleContinueToForm}
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed mt-8"
          >
            {loading ? 'Creating Event...' : 'Continue to Registration Form'}
          </button>
          <p className="text-sm text-gray-500 text-center mt-2">
            Next, you'll set up the registration form for participants
          </p>
        </form>
      </div>
    </div>
  );
}
