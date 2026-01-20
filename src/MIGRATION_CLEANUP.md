# Migration Button Cleanup Instructions

The migration button is a temporary tool to help migrate existing draft events to published status.

## When to Remove

Remove the migration button after all users have had a chance to migrate their events (e.g., after 1-2 weeks).

## How to Remove

### Step 1: Remove from App.tsx

In `/App.tsx`, remove the import:
```tsx
import { MigrationButton } from './components/MigrationButton';
```

And remove the component from the JSX:
```tsx
<MigrationButton />
```

### Step 2: Delete the Component

Delete the file:
```
/components/MigrationButton.tsx
```

### Step 3: (Optional) Remove Migration Endpoint

In `/supabase/functions/server/index.tsx`, you can optionally remove the migration endpoint:

```tsx
// Migration endpoint - Publish all draft events
app.post('/make-server-a3c77138/migrate-publish-events', async (c) => {
  // ... entire endpoint code
});
```

However, keeping this endpoint won't cause any issues and can serve as a backup migration tool if needed.

### Step 4: Update Documentation

Remove migration-related sections from:
- `/README.md` - Remove "First Time Setup" section
- `/TESTING_GUIDE.md` - Remove "IMPORTANT - First Time Setup" section
- `/CHANGES_SUMMARY.md` - Remove "Migration Tool Added" section

## Verification

After cleanup:
1. The app should run without errors
2. No migration button should appear on screen
3. All functionality should work normally
4. New events should still be auto-published
