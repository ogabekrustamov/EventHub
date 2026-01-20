import React from 'react';
import { Calendar } from 'lucide-react';
import { LayoutDashboard } from 'lucide-react';

interface SimpleLayoutProps {
  children: React.ReactNode;
  onNavigateToDashboard: () => void;
  onLogoClick?: () => void;
}

export function SimpleLayout({ children, onNavigateToDashboard, onLogoClick }: SimpleLayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header with logo and dashboard button */}
      <header className="fixed top-0 left-0 right-0 bg-white border-b border-gray-200 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-4">
            {/* Platform Logo */}
            <div 
              className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
              onClick={onLogoClick}
            >
              <Calendar className="w-6 h-6 text-blue-600" />
              <span className="text-2xl text-gray-900">EventHub</span>
            </div>

            {/* Dashboard Button */}
            <button
              onClick={onNavigateToDashboard}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <LayoutDashboard className="w-5 h-5" />
              Dashboard
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto pt-20">
        {children}
      </main>
    </div>
  );
}
