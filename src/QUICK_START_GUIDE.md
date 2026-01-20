# EventHub Quick Start Guide

## Creating an Event (Updated Flow)

As an **Event Maker**, you now have two options when creating an event:

### Option 1: Publish Now (Quick Publish)
Perfect for when you want your event live immediately with standard registration fields.

1. Click **"Create Event"** in the navbar
2. Fill in all event details (title, description, date, location, etc.)
3. Click **"Publish Now"** button
4. ✅ Event is immediately published and visible in "All Events" menu
5. Uses default registration fields: Name, Surname, Phone, Email

**Use this when:**
- You want immediate visibility
- Default registration fields are sufficient
- You want to save time

### Option 2: Customize Registration Form
Perfect for when you need custom registration information from participants.

1. Click **"Create Event"** in the navbar
2. Fill in all event details
3. Click **"Customize Registration Form"** button
4. You'll be taken to the Form Builder
5. Customize your registration form (add/remove/reorder fields)
6. Click **"Publish Event"** when ready
7. ✅ Event is now published and visible in "All Events" menu

**Use this when:**
- You need specific information (age, workplace, file uploads, etc.)
- You want multiple choice or single choice questions
- You need custom fields beyond the defaults

## Event Visibility

### Published Events
- ✅ Visible in "All Events" menu to all participants
- ✅ Participants can view details and register
- ✅ Shows in your "My Events" dashboard

### Draft Events
- ⚠️ Only visible in your "My Events" dashboard (not in "All Events")
- Shows a yellow "Draft" badge
- Green "Setup Form" button to customize registration form
- Must be published to become visible to participants

## Managing Your Events

In **"My Events"** dashboard, hover over any event card to see action buttons:

### For Draft Events:
- 🟢 **Green icon** - Setup/edit registration form
- 🔵 **Blue icon** - Edit event details
- 🔴 **Red icon** - Delete event

### For Published Events:
- 🔵 **Blue icon** - Edit event details
- 🔴 **Red icon** - Delete event

## Performance Optimizations

EventHub has been optimized for fast loading:

- **Smart Filtering**: Only published events load in "All Events"
- **Memoization**: Components update only when necessary
- **Efficient Callbacks**: Reduced unnecessary re-renders
- **Optimized Queries**: Category filters work server-side

## Registration Form Fields

### Default Fields (Always Available)
1. **Name** - Text field
2. **Surname** - Text field
3. **Phone Number** - Phone input
4. **Email** - Email input with validation

### Additional Fields You Can Add
5. **Address** - Text field
6. **City** - Text field
7. **Workplace** - Text field
8. **Age** - Number input
9. **Multiple Choice** - Checkboxes (multiple selections)
10. **Single Choice** - Radio buttons (one selection)
11. **Text Area** - Multi-line text
12. **Telegram Link** - Text field for @username
13. **File Upload** - Document/image upload

## Tips for Success

### For Quick Events
✅ Use "Publish Now" if:
- It's a simple event
- You only need basic contact info
- You want immediate visibility

### For Detailed Events
✅ Use "Customize Registration Form" if:
- You need age, workplace, or other specific info
- You want to collect files/documents
- You need multiple choice questions (e.g., meal preference, t-shirt size)

### Best Practices
- Add a clear, descriptive event title
- Include a detailed description
- Upload an eye-catching image
- Set accurate date and location
- Add partner organizations for credibility
- Preview your registration form before publishing

## Troubleshooting

**Q: My event isn't showing in All Events menu**
A: Check if it's marked as "Draft" in your My Events dashboard. Click the green button to setup the form and publish it, or create a new event and use "Publish Now".

**Q: How do I edit a published event?**
A: Go to My Events, hover over the event card, and click the blue edit icon.

**Q: Can I change the registration form after publishing?**
A: Currently, you can only edit the form before publishing. Plan your form carefully!

**Q: Page is loading slowly**
A: The latest version includes performance optimizations. Make sure you're using the latest version. Clear your browser cache if needed.

## Need Help?

- **Draft Events**: Events waiting for form setup or publishing
- **Published Events**: Live events visible to all participants
- **Default Fields**: Name, Surname, Phone, Email (can be removed in form builder)
- **Custom Fields**: Additional fields you can add to registration form
