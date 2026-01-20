import React, { useState, useEffect } from 'react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { useAuth } from '../contexts/AuthContext';
import { useDialogContext } from '../contexts/DialogContext';
import { projectId } from '../utils/supabase/info';
import { FormField } from '../types';
import { 
  GripVertical, 
  Trash2, 
  Plus, 
  Type, 
  Mail, 
  Phone, 
  MapPin, 
  Building, 
  Calendar, 
  CheckSquare, 
  Circle, 
  AlignLeft, 
  Send, 
  FileUp,
  ArrowLeft,
  Eye
} from 'lucide-react';

interface FormBuilderProps {
  eventId: string;
  onBack: () => void;
  onSuccess: () => void;
}

const ITEM_TYPE = 'FORM_FIELD';

// Available field types that can be added
const AVAILABLE_FIELDS = [
  { type: 'text', label: 'Address', icon: MapPin, id: 'address' },
  { type: 'text', label: 'City', icon: Building, id: 'city' },
  { type: 'text', label: 'Workplace', icon: Building, id: 'workplace' },
  { type: 'number', label: 'Age', icon: Calendar, id: 'age' },
  { type: 'checkbox-multiple', label: 'Multiple Choice', icon: CheckSquare, id: 'checkbox-multiple' },
  { type: 'checkbox-single', label: 'Single Choice', icon: Circle, id: 'checkbox-single' },
  { type: 'textarea', label: 'Text Area', icon: AlignLeft, id: 'textarea' },
  { type: 'telegram', label: 'Telegram Link', icon: Send, id: 'telegram' },
  { type: 'file', label: 'File Upload', icon: FileUp, id: 'file' },
];

// Default fields that start in the form
const DEFAULT_FORM_FIELDS: FormField[] = [
  { id: 'name', type: 'text', label: 'Name', required: true },
  { id: 'surname', type: 'text', label: 'Surname', required: true },
  { id: 'phone', type: 'phone', label: 'Phone Number', required: true },
  { id: 'email', type: 'email', label: 'Email', required: true },
];

interface DraggableFieldProps {
  field: FormField;
  index: number;
  moveField: (dragIndex: number, hoverIndex: number) => void;
  removeField: (index: number) => void;
  updateField: (index: number, updates: Partial<FormField>) => void;
}

function DraggableField({ field, index, moveField, removeField, updateField }: DraggableFieldProps) {
  const [{ isDragging }, drag, preview] = useDrag({
    type: ITEM_TYPE,
    item: { index, field },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [, drop] = useDrop({
    accept: ITEM_TYPE,
    hover: (item: { index: number }) => {
      if (item.index !== index) {
        moveField(item.index, index);
        item.index = index;
      }
    },
  });

  const getFieldIcon = () => {
    switch (field.type) {
      case 'email': return <Mail className="w-4 h-4" />;
      case 'phone': return <Phone className="w-4 h-4" />;
      case 'textarea': return <AlignLeft className="w-4 h-4" />;
      case 'checkbox-multiple': return <CheckSquare className="w-4 h-4" />;
      case 'checkbox-single': return <Circle className="w-4 h-4" />;
      case 'telegram': return <Send className="w-4 h-4" />;
      case 'file': return <FileUp className="w-4 h-4" />;
      case 'number': return <Calendar className="w-4 h-4" />;
      default: return <Type className="w-4 h-4" />;
    }
  };

  return (
    <div
      ref={(node) => drag(drop(node))}
      className={`bg-white border border-gray-200 rounded-lg p-4 mb-3 transition-all ${
        isDragging ? 'opacity-50 scale-95' : 'opacity-100 scale-100'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="cursor-move mt-1">
          <GripVertical className="w-5 h-5 text-gray-400" />
        </div>
        
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            {getFieldIcon()}
            <input
              type="text"
              value={field.label}
              onChange={(e) => updateField(index, { label: e.target.value })}
              className="flex-1 border-b border-transparent hover:border-gray-300 focus:border-blue-500 outline-none py-1"
              placeholder="Field label"
            />
          </div>
          
          {/* Options for checkbox fields */}
          {(field.type === 'checkbox-multiple' || field.type === 'checkbox-single') && (
            <div className="mt-2 space-y-2">
              <label className="text-sm text-gray-600">Options (one per line):</label>
              <textarea
                value={field.options?.join('\n') || ''}
                onChange={(e) => updateField(index, { options: e.target.value.split('\n').filter(o => o.trim()) })}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                rows={3}
                placeholder="Option 1&#10;Option 2&#10;Option 3"
              />
            </div>
          )}
          
          <div className="flex items-center gap-4 mt-2">
            <label className="flex items-center gap-2 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={field.required || false}
                onChange={(e) => updateField(index, { required: e.target.checked })}
                className="rounded border-gray-300"
              />
              Required
            </label>
            
            <span className="text-xs text-gray-400">Type: {field.type}</span>
          </div>
        </div>
        
        <button
          onClick={() => removeField(index)}
          className="text-red-500 hover:text-red-700 p-1 mt-1"
        >
          <Trash2 className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

interface AvailableFieldItemProps {
  fieldTemplate: typeof AVAILABLE_FIELDS[0];
  onAdd: (field: FormField) => void;
}

function AvailableFieldItem({ fieldTemplate, onAdd }: AvailableFieldItemProps) {
  const Icon = fieldTemplate.icon;
  
  const handleAdd = () => {
    const newField: FormField = {
      id: `${fieldTemplate.id}-${Date.now()}`,
      type: fieldTemplate.type as any,
      label: fieldTemplate.label,
      required: false,
      options: (fieldTemplate.type === 'checkbox-multiple' || fieldTemplate.type === 'checkbox-single') 
        ? ['Option 1', 'Option 2', 'Option 3'] 
        : undefined,
    };
    onAdd(newField);
  };

  return (
    <button
      onClick={handleAdd}
      className="flex items-center gap-2 w-full bg-white border border-gray-200 rounded-lg p-3 hover:border-blue-500 hover:bg-blue-50 transition-all text-left"
    >
      <Icon className="w-4 h-4 text-gray-600" />
      <span className="text-sm">{fieldTemplate.label}</span>
      <Plus className="w-4 h-4 ml-auto text-gray-400" />
    </button>
  );
}

export function FormBuilder({ eventId, onBack, onSuccess }: FormBuilderProps) {
  const { accessToken } = useAuth();
  const { alert } = useDialogContext();
  const [formFields, setFormFields] = useState<FormField[]>(DEFAULT_FORM_FIELDS);
  const [loading, setLoading] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [eventTitle, setEventTitle] = useState('');

  useEffect(() => {
    loadEvent();
  }, [eventId]);

  const loadEvent = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a3c77138/events/${eventId}`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );
      
      if (response.ok) {
        const data = await response.json();
        setEventTitle(data.event.title);
        if (data.event.registration_fields && data.event.registration_fields.length > 0) {
          setFormFields(data.event.registration_fields);
        }
      }
    } catch (error) {
      console.error('Error loading event:', error);
    }
  };

  const moveField = (dragIndex: number, hoverIndex: number) => {
    const draggedField = formFields[dragIndex];
    const newFields = [...formFields];
    newFields.splice(dragIndex, 1);
    newFields.splice(hoverIndex, 0, draggedField);
    setFormFields(newFields);
  };

  const removeField = (index: number) => {
    setFormFields(formFields.filter((_, i) => i !== index));
  };

  const updateField = (index: number, updates: Partial<FormField>) => {
    const newFields = [...formFields];
    newFields[index] = { ...newFields[index], ...updates };
    setFormFields(newFields);
  };

  const addField = (field: FormField) => {
    setFormFields([...formFields, field]);
  };

  const handlePublish = async () => {
    if (formFields.length === 0) {
      await alert('Please add at least one field to the form', 'Validation Error', 'warning');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a3c77138/events/${eventId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${accessToken}`,
          },
          body: JSON.stringify({
            registration_fields: formFields,
            status: 'published',
          }),
        }
      );

      if (response.ok) {
        await alert('Event published successfully! It is now visible to participants.', 'Success', 'success');
        onSuccess();
      } else {
        const error = await response.json();
        await alert(error.error || 'Failed to publish event', 'Publish Failed', 'error');
      }
    } catch (error) {
      console.error('Error publishing event:', error);
      await alert('Failed to publish event', 'Publish Failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const renderPreviewField = (field: FormField) => {
    switch (field.type) {
      case 'textarea':
        return (
          <textarea
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            rows={3}
            placeholder={`Enter ${field.label.toLowerCase()}`}
            disabled
          />
        );
      
      case 'checkbox-multiple':
        return (
          <div className="space-y-2">
            {field.options?.map((option, i) => (
              <label key={i} className="flex items-center gap-2">
                <input type="checkbox" disabled className="rounded" />
                <span>{option}</span>
              </label>
            ))}
          </div>
        );
      
      case 'checkbox-single':
        return (
          <div className="space-y-2">
            {field.options?.map((option, i) => (
              <label key={i} className="flex items-center gap-2">
                <input type="radio" name={field.id} disabled className="rounded-full" />
                <span>{option}</span>
              </label>
            ))}
          </div>
        );
      
      case 'file':
        return (
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
            <FileUp className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-500">Click to upload file</p>
          </div>
        );
      
      default:
        return (
          <input
            type={field.type === 'number' ? 'number' : field.type === 'email' ? 'email' : field.type === 'phone' ? 'tel' : 'text'}
            className="w-full border border-gray-300 rounded-lg px-3 py-2"
            placeholder={`Enter ${field.label.toLowerCase()}`}
            disabled
          />
        );
    }
  };

  return (
    <DndProvider backend={HTML5Backend}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Event
        </button>

        <div className="mb-6">
          <h1 className="text-3xl mb-2">Customize Registration Form</h1>
          <p className="text-gray-600">
            {eventTitle ? `Event: ${eventTitle}` : 'Design the registration form for your event'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Available Fields */}
          <div className="lg:col-span-1">
            <div className="bg-gray-50 rounded-lg p-4 sticky top-4">
              <h2 className="text-lg mb-4">Available Fields</h2>
              <p className="text-sm text-gray-600 mb-4">
                Click to add fields to your form
              </p>
              <div className="space-y-2">
                {AVAILABLE_FIELDS.map((fieldTemplate) => (
                  <AvailableFieldItem
                    key={fieldTemplate.id}
                    fieldTemplate={fieldTemplate}
                    onAdd={addField}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Form Builder */}
          <div className="lg:col-span-2">
            <div className="bg-gray-50 rounded-lg p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg">Registration Form Fields</h2>
                <button
                  onClick={() => setShowPreview(!showPreview)}
                  className="flex items-center gap-2 text-blue-600 hover:text-blue-700 text-sm"
                >
                  <Eye className="w-4 h-4" />
                  {showPreview ? 'Edit' : 'Preview'}
                </button>
              </div>
              
              <p className="text-sm text-gray-600 mb-4">
                {showPreview 
                  ? 'This is how participants will see the form'
                  : 'Drag fields to reorder, click ✕ to remove'
                }
              </p>

              {formFields.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-lg border-2 border-dashed border-gray-300">
                  <Type className="w-12 h-12 text-gray-400 mx-auto mb-3" />
                  <p className="text-gray-500">No fields added yet</p>
                  <p className="text-sm text-gray-400 mt-1">
                    Add fields from the left panel
                  </p>
                </div>
              ) : showPreview ? (
                <div className="bg-white rounded-lg p-6 space-y-4">
                  {formFields.map((field) => (
                    <div key={field.id}>
                      <label className="block mb-2">
                        <span className="text-sm">
                          {field.label}
                          {field.required && <span className="text-red-500 ml-1">*</span>}
                        </span>
                      </label>
                      {renderPreviewField(field)}
                    </div>
                  ))}
                </div>
              ) : (
                <div>
                  {formFields.map((field, index) => (
                    <DraggableField
                      key={field.id}
                      field={field}
                      index={index}
                      moveField={moveField}
                      removeField={removeField}
                      updateField={updateField}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                onClick={handlePublish}
                disabled={loading || formFields.length === 0}
                className="flex-1 bg-green-600 text-white py-3 rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Publishing...' : 'Publish Event'}
              </button>
            </div>
            
            <p className="text-sm text-gray-500 mt-3 text-center">
              Publishing will make your event visible to all participants
            </p>
          </div>
        </div>
      </div>
    </DndProvider>
  );
}
