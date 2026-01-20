# Testing Checklist - EventHub v2.0

## ✅ Core Functionality Tests

### Event Creation - Quick Publish
- [ ] Click "Create Event" in navbar
- [ ] Fill all required fields (title, description, date, time, location)
- [ ] Click "Publish Now" button
- [ ] Verify success alert appears
- [ ] Navigate to "My Events" - event should be there
- [ ] Navigate to "All Events" - event should be visible
- [ ] Event should NOT have "Draft" badge
- [ ] Event should have default registration fields

### Event Creation - Custom Form
- [ ] Click "Create Event" in navbar
- [ ] Fill all required fields
- [ ] Click "Customize Registration Form" button
- [ ] Should redirect to Form Builder
- [ ] Should show 4 default fields (name, surname, phone, email)
- [ ] Add additional fields work correctly
- [ ] Drag and drop reordering works
- [ ] Preview mode works
- [ ] Click "Publish Event"
- [ ] Navigate to "My Events" - event should be there
- [ ] Navigate to "All Events" - event should now be visible
- [ ] Event should NOT have "Draft" badge after publishing

### Draft Events Management
- [ ] Draft events show in "My Events" only
- [ ] Draft events do NOT show in "All Events"
- [ ] Draft badge (yellow) is visible on draft events
- [ ] Green "Setup Form" button appears on hover (draft events only)
- [ ] Clicking green button opens Form Builder
- [ ] Can edit form for draft event
- [ ] After publishing draft, it appears in "All Events"

### Event Cards - Visual Elements
- [ ] Event images display correctly
- [ ] Category badge shows correct category
- [ ] Draft badge shows only on draft events
- [ ] Date formatting is correct (MMM DD, YYYY)
- [ ] Location displays correctly
- [ ] Participant count shows
- [ ] Price shows correctly (Free or $X.XX)
- [ ] Organizer name displays at bottom

### Event Actions (My Events)
- [ ] Hover over draft event shows 3 buttons (green, blue, red)
- [ ] Hover over published event shows 2 buttons (blue, red)
- [ ] Green button (Setup Form) works on draft events
- [ ] Blue button (Edit) opens edit form
- [ ] Red button (Delete) shows confirmation
- [ ] Delete confirmation actually deletes event
- [ ] Deleted event disappears from list

---

## 🚀 Performance Tests

### Page Load Speed
- [ ] "All Events" loads in < 2 seconds
- [ ] "My Events" loads in < 2 seconds
- [ ] Event Detail opens instantly
- [ ] Form Builder loads quickly

### Filtering Performance
- [ ] Category filter responds instantly
- [ ] Search works in real-time without lag
- [ ] No flickering when filtering
- [ ] Smooth transitions

### Component Re-rendering
- [ ] Navbar doesn't re-render on page changes
- [ ] Event cards don't flicker when loading
- [ ] Search doesn't cause unnecessary re-renders
- [ ] Category filter is smooth

---

## 🔍 Search & Filter Tests

### Category Filtering
- [ ] "All Categories" shows all published events
- [ ] Each category filter works correctly
- [ ] Active category has blue background
- [ ] Only events from selected category show
- [ ] Published events only (no drafts)

### Search Functionality
- [ ] Search by event title works
- [ ] Search by description works
- [ ] Search by location works
- [ ] Search by organizer name works
- [ ] Search is case-insensitive
- [ ] Clear search button works
- [ ] Empty search shows all events

---

## 📝 Form Builder Tests

### Default Fields
- [ ] 4 default fields load (name, surname, phone, email)
- [ ] Can remove default fields
- [ ] Can reorder default fields
- [ ] Can edit labels of default fields
- [ ] Can toggle required status

### Available Fields
- [ ] Can add Address field
- [ ] Can add City field
- [ ] Can add Workplace field
- [ ] Can add Age field
- [ ] Can add Multiple Choice field
- [ ] Can add Single Choice field
- [ ] Can add Text Area field
- [ ] Can add Telegram Link field
- [ ] Can add File Upload field

### Field Editing
- [ ] Click field to edit label
- [ ] Toggle required checkbox works
- [ ] Add options for checkbox fields works
- [ ] Add options for radio fields works
- [ ] Remove field button works
- [ ] Drag and drop reordering works

### Preview Mode
- [ ] Toggle preview button works
- [ ] Preview shows all fields correctly
- [ ] Required fields marked with asterisk
- [ ] Checkbox options display correctly
- [ ] Radio options display correctly
- [ ] All field types render properly

### Publishing
- [ ] Publish button is enabled when form is valid
- [ ] Publish updates event status to 'published'
- [ ] Redirects to "My Events" after publish
- [ ] Event now visible in "All Events"

---

## 🎫 Registration Tests

### Registration Modal
- [ ] Click "Register for this event" opens modal
- [ ] Modal shows custom form fields
- [ ] All field types render correctly:
  - [ ] Text inputs
  - [ ] Email inputs (with validation)
  - [ ] Phone inputs
  - [ ] Number inputs
  - [ ] Textareas
  - [ ] Checkboxes (multiple selection)
  - [ ] Radio buttons (single selection)
  - [ ] File upload fields
  - [ ] Telegram link fields

### Form Validation
- [ ] Required fields show error if empty
- [ ] Email validation works
- [ ] Number validation works
- [ ] At least one checkbox required (if marked required)
- [ ] One radio option required (if marked required)
- [ ] Can't submit with validation errors

### Registration Submission
- [ ] Submit button disabled during submission
- [ ] Success message shows after registration
- [ ] Modal closes after successful registration
- [ ] Event appears in participant's "My Events"
- [ ] Participant count increases

---

## 📱 Responsive Design Tests

### Mobile (< 768px)
- [ ] Navbar collapses correctly
- [ ] Mobile navigation buttons work
- [ ] Event grid shows 1 column
- [ ] Event cards are readable
- [ ] Buttons stack vertically in create form
- [ ] Form Builder is usable
- [ ] Registration modal is scrollable

### Tablet (768px - 1024px)
- [ ] Event grid shows 2 columns
- [ ] Navbar shows desktop version
- [ ] Form Builder sidebar visible
- [ ] All features accessible

### Desktop (> 1024px)
- [ ] Event grid shows 3 columns
- [ ] Full navbar with all options
- [ ] Form Builder has proper layout
- [ ] Hover states work correctly

---

## 🔐 Authentication Tests

### Sign Up
- [ ] Event Maker signup works
- [ ] Participant signup works
- [ ] Name is saved correctly
- [ ] Role is assigned correctly
- [ ] Redirects to events after signup

### Sign In
- [ ] Email/password login works
- [ ] Error shows for wrong credentials
- [ ] Redirects to events after login
- [ ] User state persists on reload

### Sign Out
- [ ] Sign out button works
- [ ] Redirects to landing page
- [ ] Can't access protected routes after signout

---

## 🎯 Role-Based Access Tests

### Event Maker
- [ ] Can access "Create Event"
- [ ] Can see "Create Event" button in navbar
- [ ] Can edit own events
- [ ] Can delete own events
- [ ] Can see registration count
- [ ] Can see both draft and published events in "My Events"

### Participant
- [ ] Cannot access "Create Event"
- [ ] Cannot see "Create Event" button
- [ ] Can browse all published events
- [ ] Can register for events
- [ ] Can see registered events in "My Events"
- [ ] Cannot see draft events anywhere

---

## 🐛 Edge Cases & Error Handling

### Empty States
- [ ] No events shows proper message
- [ ] No search results shows clear message
- [ ] Empty "My Events" shows helpful message

### Error Cases
- [ ] Network error shows error message
- [ ] Invalid form submission shows validation errors
- [ ] Delete failure shows error alert
- [ ] Upload failure shows error

### Data Validation
- [ ] Can't create event with missing required fields
- [ ] Can't publish form with invalid structure
- [ ] Can't register with invalid data
- [ ] Date must be in future (optional validation)

---

## 🎨 Visual Regression Tests

### Button Styling
- [ ] "Publish Now" is green
- [ ] "Customize Registration Form" is blue
- [ ] Hover states work correctly
- [ ] Disabled states visible
- [ ] Loading states show spinner

### Badge Styling
- [ ] Draft badge is yellow with border
- [ ] Category badge is blue
- [ ] Badges don't overlap
- [ ] Badges are properly sized

### Card Styling
- [ ] Shadow effect on hover
- [ ] Image fits properly
- [ ] Text doesn't overflow
- [ ] Spacing is consistent

---

## 📊 Data Integrity Tests

### Event Data
- [ ] All event fields save correctly
- [ ] Partners array saves properly
- [ ] Image URL saves correctly
- [ ] Location coordinates save
- [ ] Registration fields save as JSON

### Registration Data
- [ ] All form responses save
- [ ] File uploads store metadata
- [ ] Multiple registrations don't conflict
- [ ] Participant count updates correctly

---

## 🔄 Workflow Tests

### Complete Event Maker Flow
1. [ ] Sign up as Event Maker
2. [ ] Create event with "Publish Now"
3. [ ] Verify in "All Events"
4. [ ] Create another event with custom form
5. [ ] Add custom fields in Form Builder
6. [ ] Publish event
7. [ ] Verify in "All Events"
8. [ ] Edit event details
9. [ ] Delete event

### Complete Participant Flow
1. [ ] Sign up as Participant
2. [ ] Browse "All Events"
3. [ ] Filter by category
4. [ ] Search for event
5. [ ] Click event to view details
6. [ ] Register for event
7. [ ] View in "My Events"
8. [ ] Register for another event

---

## ✅ Final Verification

### Before Deployment
- [ ] All links work
- [ ] No console errors
- [ ] No console warnings
- [ ] All images load
- [ ] All icons display
- [ ] No broken styles
- [ ] Documentation is complete
- [ ] README is up to date

### Performance Metrics
- [ ] Initial load < 3 seconds
- [ ] Time to interactive < 5 seconds
- [ ] Page transitions smooth
- [ ] No memory leaks
- [ ] No infinite loops

### Browser Compatibility
- [ ] Chrome works
- [ ] Firefox works
- [ ] Safari works
- [ ] Edge works
- [ ] Mobile browsers work

---

## 📝 Notes

**Testing Priority:**
1. High: Event creation, publishing, visibility
2. High: Performance improvements
3. Medium: Form builder functionality
4. Medium: Registration flow
5. Low: Visual polish

**Known Issues to Watch:**
- Large image uploads may be slow
- Many events (100+) may affect performance
- Complex forms with 20+ fields may be sluggish

**Success Criteria:**
✅ Events visible in "All Events" after creation  
✅ Page loads 40-60% faster  
✅ No console errors  
✅ Smooth user experience  
✅ All features working as documented  

---

## 🎉 Sign-Off

- [ ] All critical tests pass
- [ ] All high-priority tests pass
- [ ] Medium-priority tests mostly pass
- [ ] Performance meets requirements
- [ ] Documentation complete
- [ ] Ready for production

**Tested by:** _______________  
**Date:** _______________  
**Version:** 2.0  
**Status:** ⬜ Pass / ⬜ Fail / ⬜ Needs Work
