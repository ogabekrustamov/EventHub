# Form Builder Feature Guide

## Overview
The Form Builder allows event organizers to create custom registration forms for their events with a drag-and-drop interface.

## Workflow

### 1. Create Event
- Organizer clicks "Create Event" in the navbar
- Fills out event details (title, description, date, location, etc.)
- Clicks "Continue to Form Builder"
- Event is created with status: 'draft'

### 2. Customize Registration Form
After creating the event, the organizer is automatically directed to the Form Builder where they can:

#### Default Fields (Pre-loaded)
- **Name** - Required text field
- **Surname** - Required text field
- **Phone Number** - Required phone field
- **Email** - Required email field

These fields can be:
- Reordered by dragging
- Removed by clicking the trash icon
- Modified (change label, toggle required status)

#### Available Fields (Add from sidebar)
Click any field to add it to the form:
- **Address** - Text input field
- **City** - Text input field  
- **Workplace** - Text input field
- **Age** - Number input field
- **Multiple Choice** - Checkbox group (multiple selections allowed)
- **Single Choice** - Radio button group (one selection only)
- **Text Area** - Multi-line text input
- **Telegram Link** - Text field for Telegram username
- **File Upload** - File attachment field

#### Form Editor Features
- **Drag & Drop** - Click and drag the grip icon to reorder fields
- **Field Settings**:
  - Edit field label
  - Toggle required/optional
  - Add options for checkbox/radio fields
- **Preview Mode** - Click "Preview" to see how participants will view the form
- **Delete Fields** - Click trash icon to remove fields

### 3. Publish Event
- Once the form is complete, click "Publish Event"
- Event status changes from 'draft' to 'published'
- Event becomes visible in the main Events list
- Participants can now register using the custom form

### 4. Managing Draft Events
In "My Events":
- **Draft events** show a yellow "Draft" badge
- **Green form icon** appears on hover - click to setup/edit the registration form
- **Blue edit icon** - edit event details
- **Red delete icon** - delete the event

## Participant Experience

When a participant registers for an event:
1. Clicks "Register for this event" button
2. Registration modal opens with the custom form
3. Fills out all required fields
4. Submits registration
5. Registration is saved with all form data

## Field Types & Validation

| Field Type | Input Type | Validation |
|------------|-----------|------------|
| Text | Single line text | Required flag |
| Email | Email input | Email format + required flag |
| Phone | Tel input | Required flag |
| Number | Number input | Min value: 1, required flag |
| Textarea | Multi-line text | Required flag |
| Multiple Choice | Checkboxes | Required flag |
| Single Choice | Radio buttons | Required flag (one must be selected) |
| Telegram | Text input | Required flag |
| File Upload | File picker | Required flag, file metadata stored |

## Technical Details

### Data Structure
```typescript
interface FormField {
  id: string;                    // Unique identifier
  type: string;                  // Field type
  label: string;                 // Display label
  required?: boolean;            // Validation flag
  options?: string[];            // For checkbox/radio fields
}
```

### Status Flow
```
1. Event Created → status: 'draft'
2. Form Published → status: 'published'
3. Visible to participants → Only 'published' events shown
```

### Endpoints Used
- `POST /events` - Create draft event
- `GET /events/:id` - Load event for form builder
- `PUT /events/:id` - Update form fields and publish
- `POST /events/:id/register-with-form` - Submit registration with form data

## Tips for Organizers

1. **Start Simple** - Begin with default fields and add only what you need
2. **Test Preview** - Always preview the form before publishing
3. **Clear Labels** - Use descriptive field labels (e.g., "T-shirt Size" not just "Size")
4. **Required Fields** - Only mark truly essential fields as required
5. **Multiple Choice** - Add clear, distinct options
6. **File Uploads** - Specify what type of file you expect in the label

## Future Enhancements

Potential features for future versions:
- Conditional field logic
- Field validation rules (regex, min/max length)
- Pre-filled options from templates
- Form analytics
- Export registration data to CSV
