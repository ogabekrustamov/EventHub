import React, { useState, useEffect, useRef } from 'react';
import { Bell } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { projectId } from '../utils/supabase/info';

interface Notification {
  id: string;
  event_id: string;
  event_title: string;
  user_name: string;
  user_email: string;
  registered_at: string;
  read: boolean;
}

export function Navbar() {
  const { accessToken, user, loading: authLoading, refreshUser } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Only fetch notifications for event makers
    // Also wait for loading to complete to ensure we have a valid token
    if (user?.role === 'event_maker' && accessToken && projectId && !authLoading) {
      console.log('Setting up notifications for event maker');
      // Small delay to ensure server is ready
      const timeoutId = setTimeout(() => {
        fetchNotifications();
      }, 500);
      
      // Poll for new notifications every 30 seconds
      const interval = setInterval(fetchNotifications, 30000);
      
      return () => {
        clearTimeout(timeoutId);
        clearInterval(interval);
      };
    }
  }, [accessToken, user?.role, authLoading]);

  useEffect(() => {
    // Close dropdown when clicking outside
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    if (!accessToken || !projectId || accessToken === 'undefined' || accessToken === 'null') {
      console.log('Skipping notification fetch - missing or invalid accessToken or projectId');
      return;
    }

    // Validate token format (JWT has 3 parts separated by dots)
    const tokenParts = accessToken.split('.');
    if (tokenParts.length !== 3) {
      console.error('Invalid JWT token format - expected 3 parts, got:', tokenParts.length);
      console.log('Attempting to refresh session...');
      await refreshUser();
      return;
    }

    try {
      const url = `https://${projectId}.supabase.co/functions/v1/make-server-a3c77138/notifications`;
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        setNotifications(data.notifications || []);
      } else {
        const errorData = await response.json();
        console.error('Error fetching notifications: HTTP', response.status, errorData);
        
        // If unauthorized, try refreshing the token
        if (response.status === 401) {
          console.warn('Notifications fetch unauthorized - attempting to refresh token');
          
          // Check if it's a token expiry issue
          if (errorData.code === 'TOKEN_EXPIRED' || errorData.code === 'TOKEN_VALIDATION_FAILED') {
            console.log('Token has expired or is invalid, refreshing session...');
            try {
              await refreshUser();
              console.log('Session refreshed successfully, notifications will reload on next poll');
            } catch (refreshError) {
              console.error('Failed to refresh token:', refreshError);
              // If refresh failed, the user might need to sign in again
              // But we don't force sign out here since they might still have access to other parts of the app
            }
          } else {
            // Other auth error - try refresh anyway
            try {
              await refreshUser();
            } catch (refreshError) {
              console.error('Failed to refresh token:', refreshError);
            }
          }
        }
      }
    } catch (error) {
      console.error('Error fetching notifications (network error):', error);
    }
  };

  const markAsRead = async (notificationId: string) => {
    if (!accessToken) return;

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a3c77138/notifications/${notificationId}/read`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        setNotifications(prev =>
          prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
        );
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    if (!accessToken) return;

    setLoading(true);
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a3c77138/notifications/read-all`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
          },
        }
      );

      if (response.ok) {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      }
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
    } finally {
      setLoading(false);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  // Don't show notification button for participants
  if (user?.role !== 'event_maker') {
    return null;
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setShowDropdown(!showDropdown)}
        className="relative p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
        title="Notifications"
      >
        <Bell className="w-6 h-6" />
        {unreadCount > 0 && (
          <span className="absolute top-0 right-0 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {showDropdown && (
        <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-gray-900">Notifications</h3>
            {unreadCount > 0 && (
              <button
                onClick={markAllAsRead}
                disabled={loading}
                className="text-sm text-blue-600 hover:text-blue-700 disabled:opacity-50"
              >
                Mark all as read
              </button>
            )}
          </div>

          <div className="max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                <Bell className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                <p>No notifications yet</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    onClick={() => !notification.read && markAsRead(notification.id)}
                    className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors ${
                      !notification.read ? 'bg-blue-50' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <p className="text-sm text-gray-900">
                          <span className="font-medium">{notification.user_name}</span> registered for{' '}
                          <span className="font-medium">{notification.event_title}</span>
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {notification.user_email}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {new Date(notification.registered_at).toLocaleString()}
                        </p>
                      </div>
                      {!notification.read && (
                        <div className="w-2 h-2 bg-blue-600 rounded-full flex-shrink-0 mt-1" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {notifications.length > 0 && (
            <div className="p-3 border-t border-gray-200 text-center">
              <button
                onClick={() => setShowDropdown(false)}
                className="text-sm text-gray-600 hover:text-gray-900"
              >
                Close
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}