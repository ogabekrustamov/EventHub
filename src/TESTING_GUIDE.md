# EventHub Testing Guide

This guide helps you test all the new features that have been implemented.

## ⚠️ IMPORTANT - First Time Setup

If you have existing events that aren't showing up in the Events menu:

1. Look for the **"Database Migration"** panel in the bottom-right corner of the screen
2. Click the **"Publish All Events"** button
3. Wait for the success message
4. Refresh the page
5. Your events should now appear in the Events menu!

This one-time migration publishes all draft events created before the auto-publish feature was added.

## New Features Implemented

### 1. Event Visibility Fix ✅
- **Issue**: Created events were not visible in the main Events menu
- **Solution**: Events are now published immediately upon creation with `status: 'published'`
- **Test**: 
  1. Create an event as an Event Maker
  2. Event should immediately appear in both "My Events" AND the main "Events" menu
  3. Log in as a Participant - the event should be visible to them as well

### 2. Edit Event Functionality ✅
- **Feature**: Organizers can edit their published events
- **Test**:
  1. Log in as an Event Maker
  2. Go to "My Events"
  3. Hover over any event card to see Edit and Delete buttons
  4. Click the Edit button (blue button)
  5. Modify event details and click "Update Event"
  6. Event should be updated successfully

### 3. Delete Event Functionality ✅
- **Feature**: Organizers can delete their events
- **Test**:
  1. Log in as an Event Maker
  2. Go to "My Events"
  3. Hover over any event card
  4. Click the Delete button (red button)
  5. Confirm the deletion
  6. Event should be removed from the list

### 4. Event Image Upload ✅
- **Feature**: Add images to events
- **Test**:
  1. When creating or editing an event
  2. Look for "Event Image (optional)" section
  3. Click to upload an image (PNG/JPG up to 10MB)
  4. Image preview should appear
  5. After publishing, image appears on event cards and detail page

### 5. Location Picker with Map ✅
- **Feature**: Search for locations with live map preview using OpenStreetMap
- **Test**:
  1. When creating or editing an event
  2. In the "Location" field, start typing an address or place name
  3. Wait for search results to appear
  4. Select a location from the dropdown
  5. Map should display the selected location below
  6. Coordinates are automatically captured

### 6. Back Button Improvements ✅
- **Feature**: Better navigation with back buttons
- **Test**:
  1. Click "Create New Event" button
  2. Back button should be visible at the top
  3. Clicking it returns to "My Events" page (not the general events page)
  4. Same behavior in Edit Event page

## Testing Checklist

### As Event Maker:
- [ ] Create an event with all fields filled
- [ ] Upload an image to the event
- [ ] Use location picker to search and select a location
- [ ] View the map preview of the selected location
- [ ] Click "Create Event"
- [ ] Verify event appears in "My Events"
- [ ] **IMPORTANT**: Verify event also appears in the main "Events" menu
- [ ] Edit an existing event
- [ ] Verify changes are saved and event remains published
- [ ] Delete an event
- [ ] Verify event is removed from both "My Events" and "Events" menu

### As Participant:
- [ ] View all published events in the Events list
- [ ] Verify event images are displayed on cards
- [ ] Click on an event to see details
- [ ] Verify event image appears in detail page
- [ ] Verify location map is displayed
- [ ] Register for an event
- [ ] View registered events in "My Events"

## Known Behaviors

1. **Auto-Publish**: Events are automatically published when created and appear immediately in the Events menu
2. **Default Registration Fields**: All events have default registration fields (Name, Surname, Phone, Email)
3. **Image Storage**: Images are stored as base64 in the event data
4. **Location Data**: Coordinates are automatically captured when selecting a location
5. **Edit/Delete Buttons**: Only visible to the event organizer when hovering over event cards in "My Events"
6. **Status Preservation**: When editing an event, the published status is preserved

## Troubleshooting

If events are not showing:
1. Ensure the event has `status: 'published'`
2. Check the browser console for errors
3. Verify the server is running

If location picker doesn't work:
1. Type at least 3 characters to trigger search
2. Wait 500ms for debounced search
3. Check internet connection (uses OpenStreetMap API)

If images don't display:
1. Verify image file is PNG or JPG
2. Check file size is under 10MB
3. Ensure browser supports base64 images
