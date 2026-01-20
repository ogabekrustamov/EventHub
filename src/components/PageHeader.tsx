import React from 'react';
import { LayoutDashboard } from 'lucide-react';

interface PageHeaderProps {
  onNavigateToDashboard: () => void;
}

export function PageHeader({ onNavigateToDashboard }: PageHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-200">
      <h1 className="text-2xl text-gray-900">EventHub</h1>
      <button
        onClick={onNavigateToDashboard}
        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
      >
        <LayoutDashboard className="w-5 h-5" />
        Dashboard
      </button>
    </div>
  );
}
