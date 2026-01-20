import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { LayoutDashboard, Calendar as CalendarIcon, ClipboardList, Settings, LogOut, Plus, Menu, X } from 'lucide-react';
import { Navbar } from './Navbar';

interface DashboardLayoutProps {
  children: React.ReactNode;
  currentPage: string;
  onNavigate: (page: string) => void;
  onLogoClick?: () => void;
}

export function DashboardLayout({ children, currentPage, onNavigate, onLogoClick }: DashboardLayoutProps) {
  const { user, signOut } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const menuItems = [
    { id: 'my-events', label: 'My Events', icon: CalendarIcon },
    ...(user?.role === 'event_maker' ? [{ id: 'registrations', label: 'Registrations', icon: ClipboardList }] : []),
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleNavigate = (page: string) => {
    onNavigate(page);
    setSidebarOpen(false);
  };

  return (
    <div className="h-screen bg-gray-50 flex overflow-hidden">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-50 px-4 py-3 flex items-center justify-between">
        <h1 
          className="text-xl text-gray-900 cursor-pointer hover:opacity-80 transition-opacity"
          onClick={onLogoClick}
        >
          EventHub
        </h1>
        <div className="flex items-center gap-2">
          {user?.role === 'event_maker' && (
            <button
              onClick={() => handleNavigate('create-event')}
              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              title="Create Event"
            >
              <Plus className="w-6 h-6" />
            </button>
          )}
          <Navbar />
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"
          >
            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        w-64 bg-white border-r border-gray-200 flex flex-col overflow-y-auto
        fixed lg:static inset-y-0 left-0 z-50
        transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Logo - Desktop only */}
        <div 
          className="hidden lg:flex items-center gap-2 p-6 border-b border-gray-200 cursor-pointer hover:opacity-80 transition-opacity"
          onClick={onLogoClick}
        >
          <CalendarIcon className="w-6 h-6 text-blue-600" />
          <span className="text-xl text-gray-900">EventHub</span>
        </div>

        {/* User Profile Section */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            {user?.profile_image_url ? (
              <img
                src={user.profile_image_url}
                alt={user.name}
                className="w-12 h-12 rounded-full object-cover"
              />
            ) : (
              <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                <span className="text-white text-lg">
                  {user?.name?.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
            <div className="flex-1 min-w-0">
              <h3 className="text-gray-900 truncate">{user?.name}</h3>
              <p className="text-sm text-gray-500 truncate">
                {user?.role === 'event_maker' ? 'Event Maker' : 'Participant'}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.id}>
                  <button
                    onClick={() => handleNavigate(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      currentPage === item.id
                        ? 'bg-blue-50 text-blue-600'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Sign Out Button */}
        <div className="p-4 border-t border-gray-200">
          <button
            onClick={signOut}
            className="w-full flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col pt-16 lg:pt-0 overflow-hidden">
        {/* Desktop Top Navbar */}
        <div className="hidden lg:block bg-white border-b border-gray-200 z-40 flex-shrink-0">
          <div className="px-6 py-4 flex items-center justify-end gap-3">
            {user?.role === 'event_maker' && (
              <button
                onClick={() => handleNavigate('create-event')}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-5 h-5" />
                Create Event
              </button>
            )}
            <Navbar />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
