# EventHub Flow Diagrams

## Event Creation Flow (NEW - Auto-Publish)

```
┌─────────────────────────────────────────────────────────────┐
│                    EVENT MAKER                              │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  Click "Create Event" in Navigation                         │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  Fill in Event Details:                                     │
│  • Title, Description, Category                             │
│  • Date, Time, Location (with map)                          │
│  • Optional: Image, Partners, Price, Max Participants       │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  Click "Create Event" Button                                │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  Backend: Create Event with                                 │
│  • status: 'published' ✅                                   │
│  • registration_fields: [Name, Surname, Phone, Email] ✅    │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  Success! Redirect to "My Events"                           │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
        ┌─────────────────┴──────────────────┐
        │                                     │
        ▼                                     ▼
┌──────────────────┐              ┌──────────────────────┐
│  Event appears   │              │  Event appears in    │
│  in "My Events"  │              │  "Events" menu for   │
│  for organizer   │              │  ALL USERS ✅        │
└──────────────────┘              └──────────────────────┘
```

---

## Event Creation Flow (OLD - Manual Publish)

```
┌─────────────────────────────────────────────────────────────┐
│                    EVENT MAKER                              │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  Fill in Event Details                                      │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  Click "Continue to Form Builder"                           │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  Backend: Create Event with                                 │
│  • status: 'draft' ❌                                       │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  Build Registration Form (drag & drop fields)               │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  Click "Publish Event"                                      │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  Backend: Update status to 'published' ✅                   │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  NOW visible in Events menu                                 │
└─────────────────────────────────────────────────────────────┘

PROBLEM: Users forgot to complete form builder step ❌
RESULT: Events stuck in draft status, never visible ❌
```

---

## Migration Flow

```
┌─────────────────────────────────────────────────────────────┐
│  User has events created with OLD FLOW                      │
│  • Events in database with status: 'draft'                  │
│  • Not visible in main Events menu ❌                       │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  User sees Migration Button (bottom-right corner)           │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  Click "Publish All Events"                                 │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  Backend Migration Process:                                 │
│  1. Find all events where status = 'draft'                  │
│  2. Update each event:                                      │
│     • status → 'published'                                  │
│     • Add registration_fields if missing                    │
│  3. Count updated events                                    │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  Display Success Message:                                   │
│  "✅ Published 5 draft events. Please refresh."            │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  User refreshes browser (F5)                                │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  ✅ All events now visible in Events menu!                  │
└─────────────────────────────────────────────────────────────┘
```

---

## Event Registration Flow

```
┌─────────────────────────────────────────────────────────────┐
│                    PARTICIPANT                              │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  Browse Events in "Events" menu                             │
│  • See all published events ✅                              │
│  • Filter by category                                       │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  Click on event card to view details                        │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  Event Detail Page Shows:                                   │
│  • Full description                                         │
│  • Date, time, location                                     │
│  • Map (if coordinates set)                                 │
│  • Image (if uploaded)                                      │
│  • Partners, price, participants                            │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  Click "Register for this event"                            │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  Registration Form Modal Opens                              │
│  • Name (required)                                          │
│  • Surname (required)                                       │
│  • Phone (required)                                         │
│  • Email (required)                                         │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  Fill form and click "Submit Registration"                  │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  Backend: Create registration record                        │
│  • Link user to event                                       │
│  • Store form data                                          │
│  • Increment participant count                              │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│  Success! Modal closes                                      │
│  • Event appears in "My Events" for participant             │
│  • Organizer sees increased participant count               │
└─────────────────────────────────────────────────────────────┘
```

---

## Event Visibility Matrix

```
╔══════════════════╦═══════════════╦═══════════════╦═══════════════╗
║                  ║   Organizer   ║ Other Event   ║ Participants  ║
║  Event Status    ║   (Creator)   ║    Makers     ║               ║
╠══════════════════╬═══════════════╬═══════════════╬═══════════════╣
║ draft (OLD)      ║ My Events     ║ ❌ Hidden     ║ ❌ Hidden     ║
║                  ║ ❌ Hidden in  ║               ║               ║
║                  ║ Events menu   ║               ║               ║
╠══════════════════╬═══════════════╬═══════════════╬═══════════════╣
║ published (NEW)  ║ ✅ My Events  ║ ✅ Visible    ║ ✅ Visible    ║
║                  ║ ✅ Events menu║ in Events     ║ in Events     ║
║                  ║               ║ menu          ║ menu          ║
╚══════════════════╩═══════════════╩═══════════════╩═══════════════╝
```

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      FRONTEND (React)                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │  CreateEvent │  │   EventList  │  │  EventDetail │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │   MyEvents   │  │  EditEvent   │  │ Registration │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
│  ┌──────────────┐                                          │
│  │  Migration   │  (New feature)                           │
│  │    Button    │                                          │
│  └──────────────┘                                          │
└─────────────────────────────────────────────────────────────┘
                          │
                    HTTPS API Calls
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│              BACKEND (Supabase Edge Functions)              │
│                    Hono Web Server                          │
│                                                             │
│  API Routes:                                                │
│  • POST   /events                  (Create)                 │
│  • GET    /events                  (List all published)     │
│  • GET    /events/:id              (Get one)                │
│  • PUT    /events/:id              (Update)                 │
│  • DELETE /events/:id              (Delete)                 │
│  • POST   /events/:id/register     (Register)               │
│  • POST   /migrate-publish-events  (Migration) 🆕          │
└─────────────────────────────────────────────────────────────┘
                          │
                    Database Calls
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                 DATABASE (Supabase KV)                      │
│                                                             │
│  Keys:                                                      │
│  • event:{id}              → Event object                   │
│  • registration:{event}:{user} → Registration record        │
│  • user:{id}               → User profile                   │
└─────────────────────────────────────────────────────────────┘
```

---

## Data Flow: Event Creation

```
CreateEvent.tsx
     │
     │ handleSubmit()
     │ eventData = {
     │   ...formData,
     │   status: 'published',     ← KEY CHANGE
     │   registration_fields: DEFAULT_FIELDS
     │ }
     │
     ▼
POST /events
     │
     │ Server validates access token
     │ Gets user profile
     │ Generates event ID
     │
     ▼
kv.set(`event:${eventId}`, {
  ...eventData,
  organizer_id: user.id,
  organizer_name: user.name,
  participant_count: 0,
  created_at: new Date()
})
     │
     ▼
Response: { event }
     │
     ▼
CreateEvent.tsx
     │ Shows success alert
     │ Calls onSuccess()
     │
     ▼
App redirects to "My Events"
     │
     ▼
Event immediately visible
in all views because
status = 'published' ✅
```

---

## Key Changes Summary

### Before (Draft Flow)
```
Create → Draft → Form Builder → Publish → Visible
❌ Extra step
❌ Users forgot to publish
❌ Events hidden until manually published
```

### After (Auto-Publish Flow)
```
Create → Published → Visible
✅ One step
✅ Automatic
✅ Immediately visible to all
```

### Migration
```
Old Events (draft) → Migration Tool → Published → Visible
✅ One-click fix
✅ Idempotent
✅ Adds default fields
```

---

## Benefits

1. **Simpler User Experience**
   - One-click event creation
   - No confusing form builder step
   - Instant visibility

2. **Better Discovery**
   - Events appear immediately
   - More events visible to users
   - No hidden/forgotten events

3. **Consistent Registration**
   - All events have Name, Surname, Phone, Email
   - Reliable registration system
   - Better data quality

4. **Easy Migration**
   - One-click fix for existing events
   - Clear instructions
   - Safe to run multiple times
