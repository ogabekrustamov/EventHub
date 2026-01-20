# Verification Checklist

Use this checklist to verify that all changes are working correctly.

## ✅ Event Visibility

- [ ] Create a new event as Event Maker
- [ ] Event appears in "My Events" immediately
- [ ] Event appears in main "Events" menu immediately
- [ ] Log in as Participant - event is visible to them
- [ ] Other Event Makers can also see the event

## ✅ Migration Tool

- [ ] Migration button appears in bottom-right corner
- [ ] Button shows "Publish All Events" text
- [ ] Clicking button shows loading state
- [ ] Success message displays with count of migrated events
- [ ] After migration, refresh shows all events in Events menu
- [ ] Running migration multiple times is safe (idempotent)

## ✅ Form Spacing & UI

- [ ] Create Event form has consistent spacing between fields
- [ ] Submit button has proper top margin (spacing from last field)
- [ ] Button text reads "Create Event" (not "Continue to Form Builder")
- [ ] Loading state shows "Creating Event..."
- [ ] All form fields are properly aligned
- [ ] Image upload section displays correctly
- [ ] Location picker shows map preview

## ✅ Event Creation Flow

- [ ] Fill in all required fields
- [ ] Upload optional image
- [ ] Use location picker to select location
- [ ] Add optional partners
- [ ] Toggle free/paid pricing
- [ ] Set optional max participants
- [ ] Click "Create Event"
- [ ] Success message appears
- [ ] Redirects to "My Events"
- [ ] Event is immediately published

## ✅ Registration System

- [ ] Click on any event to view details
- [ ] "Register for this event" button is visible
- [ ] Clicking shows registration form modal
- [ ] Form includes: Name, Surname, Phone, Email fields
- [ ] All fields are marked as required
- [ ] Submit registration successfully
- [ ] Modal closes after successful registration
- [ ] Participant count increases

## ✅ Edit Functionality

- [ ] Go to "My Events" as Event Maker
- [ ] Hover over event card - Edit button appears
- [ ] Click Edit button
- [ ] Form pre-fills with existing data
- [ ] Make changes to event details
- [ ] Click "Update Event"
- [ ] Success message appears
- [ ] Returns to "My Events"
- [ ] Event remains visible in Events menu (status preserved)

## ✅ Delete Functionality

- [ ] Go to "My Events" as Event Maker
- [ ] Hover over event card - Delete button appears
- [ ] Click Delete button
- [ ] Confirmation dialog appears
- [ ] Confirm deletion
- [ ] Event removed from "My Events"
- [ ] Event removed from main Events menu
- [ ] Other users no longer see the event

## ✅ Category Filtering

- [ ] Events menu shows category dropdown
- [ ] Select different categories
- [ ] Events filter correctly by category
- [ ] "All Categories" shows all events
- [ ] Published events from all organizers appear

## ✅ Image Display

- [ ] Events with images show image on card
- [ ] Image appears on event detail page
- [ ] Image maintains aspect ratio
- [ ] Upload works for PNG and JPG
- [ ] Can remove uploaded image before submitting
- [ ] Events without images display correctly

## ✅ Location Features

- [ ] Location picker search works
- [ ] Typing shows location suggestions
- [ ] Selecting location updates form
- [ ] Map preview appears with marker
- [ ] Coordinates are captured
- [ ] Event detail shows map when location set
- [ ] Map displays correctly with OpenStreetMap

## ✅ Backend Verification

- [ ] Events stored with `status: 'published'`
- [ ] Events have `registration_fields` array
- [ ] Edit preserves `status` and `registration_fields`
- [ ] Delete removes event from database
- [ ] Registration creates proper records
- [ ] User events list updates correctly

## ✅ Cross-User Testing

- [ ] Create event as Event Maker A
- [ ] Log in as Event Maker B - see Event Maker A's event
- [ ] Log in as Participant - see all events
- [ ] Register as Participant for Event Maker A's event
- [ ] Event Maker A sees increased participant count

## ⚠️ Known Good Behaviors

- [x] Auto-publish: Events are published immediately
- [x] Default fields: All events have Name, Surname, Phone, Email registration
- [x] Status preservation: Editing doesn't change published status
- [x] Migration safety: Can run migration multiple times
- [x] Responsive design: Works on mobile and desktop
- [x] Real-time updates: Events appear immediately after creation

## 🐛 If Issues Occur

### Events Not Showing
1. Check if events have `status: 'published'`
2. Run migration tool
3. Refresh browser
4. Check browser console for errors

### Registration Not Working
1. Verify event has `registration_fields`
2. Check browser console for errors
3. Verify user is logged in
4. Check event hasn't reached max participants

### Edit/Delete Not Working
1. Verify user is the organizer
2. Check if buttons appear on hover
3. Verify access token is valid
4. Check browser console for errors

### Migration Button Not Showing
1. Verify user is logged in
2. Check App.tsx includes MigrationButton
3. Refresh browser
4. Check z-index of button (should be z-50)

## 📊 Success Criteria

All checkboxes above should be checked for a successful verification.

If any issues are found, refer to:
- `/SOLUTION_SUMMARY.md` for technical details
- `/TESTING_GUIDE.md` for testing procedures
- `/README.md` for feature documentation
- Browser console for error messages
