import React, { useState } from 'react';
import { X, FileUp, CheckSquare, Circle } from 'lucide-react';
import { FormField } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { projectId } from '../utils/supabase/info';

interface RegistrationFormProps {
  eventId: string;
  eventTitle: string;
  registrationFields: FormField[];
  onClose: () => void;
  onSuccess: () => void;
}

export function RegistrationForm({ 
  eventId, 
  eventTitle, 
  registrationFields, 
  onClose, 
  onSuccess 
}: RegistrationFormProps) {
  const { accessToken } = useAuth();
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (fieldId: string, value: any) => {
    setFormData(prev => ({ ...prev, [fieldId]: value }));
  };

  const handleCheckboxMultiple = (fieldId: string, option: string, checked: boolean) => {
    const current = formData[fieldId] || [];
    if (checked) {
      handleInputChange(fieldId, [...current, option]);
    } else {
      handleInputChange(fieldId, current.filter((o: string) => o !== option));
    }
  };

  const handleFileChange = (fieldId: string, file: File | null) => {
    if (file) {
      // For this demo, we'll store file info (in production, upload to storage)
      handleInputChange(fieldId, {
        name: file.name,
        size: file.size,
        type: file.type,
      });
    } else {
      handleInputChange(fieldId, null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validate required fields
    const missingFields = registrationFields.filter(
      field => field.required && !formData[field.id]
    );

    if (missingFields.length > 0) {
      setError('Please fill in all required fields');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a3c77138/events/${eventId}/register-with-form`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({ formData }),
        }
      );

      if (response.ok) {
        onSuccess();
      } else {
        const error = await response.json();
        setError(error.error || 'Failed to register for event');
      }
    } catch (error) {
      console.error('Error submitting registration:', error);
      setError('Failed to register for event');
    } finally {
      setLoading(false);
    }
  };

  const renderField = (field: FormField) => {
    switch (field.type) {
      case 'text':
      case 'email':
      case 'phone':
      case 'telegram':
        return (
          <input
            type={field.type === 'email' ? 'email' : field.type === 'phone' ? 'tel' : 'text'}
            value={formData[field.id] || ''}
            onChange={(e) => handleInputChange(field.id, e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            placeholder={field.label}
            required={field.required}
          />
        );

      case 'number':
        return (
          <input
            type="number"
            value={formData[field.id] || ''}
            onChange={(e) => handleInputChange(field.id, e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
            placeholder={field.label}
            min="1"
            required={field.required}
          />
        );

      case 'textarea':
        return (
          <textarea
            value={formData[field.id] || ''}
            onChange={(e) => handleInputChange(field.id, e.target.value)}
            rows={4}
            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none"
            placeholder={field.label}
            required={field.required}
          />
        );

      case 'checkbox-multiple':
        return (
          <div className="space-y-2">
            {field.options?.map((option, idx) => (
              <label key={idx} className="flex items-center gap-2 p-3 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  type="checkbox"
                  checked={(formData[field.id] || []).includes(option)}
                  onChange={(e) => handleCheckboxMultiple(field.id, option, e.target.checked)}
                  className="w-4 h-4 text-blue-600"
                />
                <CheckSquare className="w-4 h-4 text-gray-400" />
                <span className="text-gray-700">{option}</span>
              </label>
            ))}
          </div>
        );

      case 'checkbox-single':
        return (
          <div className="space-y-2">
            {field.options?.map((option, idx) => (
              <label key={idx} className="flex items-center gap-2 p-3 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  type="radio"
                  name={field.id}
                  checked={formData[field.id] === option}
                  onChange={() => handleInputChange(field.id, option)}
                  className="w-4 h-4 text-blue-600"
                  required={field.required}
                />
                <Circle className="w-4 h-4 text-gray-400" />
                <span className="text-gray-700">{option}</span>
              </label>
            ))}
          </div>
        );

      case 'file':
        return (
          <div>
            <label className="flex items-center justify-center w-full px-4 py-8 border-2 border-dashed border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
              <div className="text-center">
                <FileUp className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <span className="text-sm text-gray-600">
                  {formData[field.id] ? formData[field.id].name : 'Click to upload file'}
                </span>
              </div>
              <input
                type="file"
                onChange={(e) => handleFileChange(field.id, e.target.files?.[0] || null)}
                className="hidden"
                required={field.required}
              />
            </label>
            {formData[field.id] && (
              <div className="mt-2 text-sm text-gray-600">
                Selected: {formData[field.id].name} ({(formData[field.id].size / 1024).toFixed(2)} KB)
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl p-8 my-8 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="mb-8">
          <h2 className="text-2xl text-gray-900 mb-2">Event Registration</h2>
          <p className="text-gray-600">{eventTitle}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {registrationFields.map((field) => (
            <div key={field.id}>
              <label className="block text-gray-700 mb-2">
                {field.label}
                {field.required && <span className="text-red-600 ml-1">*</span>}
              </label>
              {renderField(field)}
            </div>
          ))}

          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Registering...' : 'Register for Event'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
