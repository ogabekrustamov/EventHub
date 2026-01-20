import React, { useState, lazy, Suspense, useCallback } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { DialogProvider } from './contexts/DialogContext';
import { Event } from './types';

// Eager load critical components
import { LandingPage } from './components/LandingPage';
import { SimpleLayout } from './components/SimpleLayout';
import { DashboardLayout } from './components/DashboardLayout';
import { LoadingBar } from './components/LoadingBar';
import { ServerStatusBanner } from './components/ServerStatusBanner';
import { ServerDownModal } from './components/ServerDownModal';
import { RoleSelectionDialog } from './components/RoleSelectionDialog';

// Lazy load heavy components with preloading capability
const Overview = lazy(() => import('./components/Overview').then(m => ({ default: m.Overview })));
const EventDetail = lazy(() => import('./components/EventDetail').then(m => ({ default: m.EventDetail })));
const CreateEvent = lazy(() => import('./components/CreateEvent').then(m => ({ default: m.CreateEvent })));
const EditEvent = lazy(() => import('./components/EditEvent').then(m => ({ default: m.EditEvent })));
const MyEvents = lazy(() => import('./components/MyEvents').then(m => ({ default: m.MyEvents })));
const FormBuilder = lazy(() => import('./components/FormBuilder').then(m => ({ default: m.FormBuilder })));
const EventRegistrations = lazy(() => import('./components/EventRegistrations').then(m => ({ default: m.EventRegistrations })));
const RegistrationsOverview = lazy(() => import('./components/RegistrationsOverview').then(m => ({ default: m.RegistrationsOverview })));
const Settings = lazy(() => import('./components/Settings').then(m => ({ default: m.Settings })));

// Preload functions for commonly accessed components
const preloadMyEvents = () => import('./components/MyEvents');
const preloadCreateEvent = () => import('./components/CreateEvent');
const preloadEventDetail = () => import('./components/EventDetail');

// Fast loading component with progress bar
const PageLoader = () => (
  <>
    <LoadingBar />
    <div className="flex items-center justify-center min-h-[200px]">
      <div className="inline-block w-6 h-6 border-3 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
    </div>
  </>
);

function AppContent() {
  const { user, loading, serverAvailable, retryServerConnection, accessToken, refreshUser } = useAuth();
  const [inDashboard, setInDashboard] = useState(false); // Track if user is in full dashboard
  const [currentPage, setCurrentPage] = useState<'overview' | 'my-events' | 'registrations' | 'settings' | 'create-event' | 'edit-event' | 'form-builder' | 'registration-details'>('overview');
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [formBuilderEventId, setFormBuilderEventId] = useState<string | null>(null);
  const [viewRegistrationsEventId, setViewRegistrationsEventId] = useState<string | null>(null);
  const [showRoleSelection, setShowRoleSelection] = useState(false);

  // Check if user needs to select a role (OAuth users without role)
  React.useEffect(() => {
    if (user && user.role === null && accessToken) {
      setShowRoleSelection(true);
    } else {
      setShowRoleSelection(false);
    }
  }, [user, accessToken]);

  const handleRoleSelected = async () => {
    setShowRoleSelection(false);
    // Refresh user profile to get the updated role
    await refreshUser();
  };

  const handleNavigate = useCallback((page: string) => {
    setCurrentPage(page as any);
    setSelectedEvent(null);
    // When navigating from sidebar, ensure we're in dashboard mode
    if (!inDashboard) {
      setInDashboard(true);
    }
  }, [inDashboard]);

  const handleNavigateToDashboard = useCallback(() => {
    setInDashboard(true);
    setCurrentPage('my-events');
    setSelectedEvent(null);
  }, []);

  const handleNavigateToOverview = useCallback(() => {
    setInDashboard(false);
    setCurrentPage('overview');
    setSelectedEvent(null);
  }, []);

  const handleEventClick = useCallback((event: Event) => {
    setSelectedEvent(event);
  }, []);

  const handleBackFromDetail = useCallback(() => {
    setSelectedEvent(null);
  }, []);

  const handleEventCreated = useCallback((eventId: string) => {
    setFormBuilderEventId(eventId);
    setCurrentPage('form-builder');
    setSelectedEvent(null);
  }, []);

  const handleFormPublished = useCallback(() => {
    setFormBuilderEventId(null);
    setCurrentPage('my-events');
  }, []);

  const handleEditEvent = useCallback((event: Event) => {
    setEditingEvent(event);
    setCurrentPage('edit-event');
    setSelectedEvent(null);
  }, []);

  const handleEventUpdated = useCallback(() => {
    setEditingEvent(null);
    setCurrentPage('my-events');
  }, []);

  const handleViewRegistrations = useCallback((eventId: string) => {
    setViewRegistrationsEventId(eventId);
    setCurrentPage('registration-details');
  }, []);

  const handleBackFromRegistrations = useCallback(() => {
    setViewRegistrationsEventId(null);
    setCurrentPage('registrations');
  }, []);

  const handleViewRegistrationDetails = useCallback((eventId: string) => {
    setViewRegistrationsEventId(eventId);
    setCurrentPage('registration-details');
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md px-4">
          <div className="inline-block w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-gray-600">
            {serverAvailable === null ? 'Connecting to server...' : 
             serverAvailable === false ? 'Server unavailable' : 
             'Loading your profile...'}
          </p>
          {serverAvailable === false && (
            <p className="mt-2 text-sm text-red-600">
              Please deploy the Supabase Edge Function
            </p>
          )}
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        {serverAvailable === false && <ServerStatusBanner onRetry={retryServerConnection} />}
        <LandingPage />
      </>
    );
  }

  // Show modal if server is unavailable (only after initial check is done)
  if (serverAvailable === false) {
    return <ServerDownModal onRetry={retryServerConnection} />;
  }

  // Show simple overview page first (no sidebar)
  if (!inDashboard) {
    return (
      <SimpleLayout 
        onNavigateToDashboard={handleNavigateToDashboard}
        onLogoClick={handleNavigateToOverview}
      >
        <Suspense fallback={<PageLoader />}>
          {selectedEvent ? (
            <EventDetail event={selectedEvent} onBack={handleBackFromDetail} />
          ) : (
            <Overview onEventClick={handleEventClick} />
          )}
        </Suspense>
      </SimpleLayout>
    );
  }

  // Show full dashboard with sidebar
  return (
    <DashboardLayout 
      currentPage={currentPage} 
      onNavigate={handleNavigate}
      onLogoClick={handleNavigateToOverview}
    >
      <Suspense fallback={<PageLoader />}>
        {selectedEvent ? (
          <EventDetail event={selectedEvent} onBack={handleBackFromDetail} />
        ) : currentPage === 'overview' ? (
          <Overview onEventClick={handleEventClick} />
        ) : currentPage === 'my-events' ? (
          <div className="p-6">
            <MyEvents 
              onEventClick={handleEventClick} 
              onEditEvent={handleEditEvent}
              onSetupForm={(eventId) => {
                setFormBuilderEventId(eventId);
                setCurrentPage('form-builder');
              }}
              onViewRegistrations={handleViewRegistrations}
            />
          </div>
        ) : currentPage === 'registrations' ? (
          <RegistrationsOverview onViewDetails={handleViewRegistrationDetails} />
        ) : currentPage === 'settings' ? (
          <Settings />
        ) : currentPage === 'create-event' ? (
          <CreateEvent 
            onBack={() => handleNavigate('my-events')} 
            onSuccess={handleEventCreated}
          />
        ) : currentPage === 'form-builder' && formBuilderEventId ? (
          <FormBuilder 
            eventId={formBuilderEventId} 
            onBack={() => handleNavigate('my-events')} 
            onSuccess={handleFormPublished} 
          />
        ) : currentPage === 'edit-event' && editingEvent ? (
          <EditEvent event={editingEvent} onBack={() => handleNavigate('my-events')} onSuccess={handleEventUpdated} />
        ) : currentPage === 'registration-details' && viewRegistrationsEventId ? (
          <EventRegistrations eventId={viewRegistrationsEventId} onBack={handleBackFromRegistrations} />
        ) : null}
      </Suspense>
      {showRoleSelection && accessToken && (
        <RoleSelectionDialog 
          onClose={() => setShowRoleSelection(false)}
          accessToken={accessToken}
          onRoleSelected={handleRoleSelected} 
        />
      )}
    </DashboardLayout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <DialogProvider>
        <AppContent />
      </DialogProvider>
    </AuthProvider>
  );
}