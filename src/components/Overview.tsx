import React, { memo } from 'react';
import { EventList } from './EventList';
import { Event } from '../types';

interface OverviewProps {
  onEventClick: (event: Event) => void;
  onNavigateToDashboard?: () => void;
}

export const Overview = memo(function Overview({ onEventClick }: OverviewProps) {
  return (
    <div className="p-6">
      <div className="mb-6">
        <h2 className="text-gray-900 mb-2">Overview</h2>
        <p className="text-gray-600">Discover and browse all upcoming events</p>
      </div>
      <EventList onEventClick={onEventClick} />
    </div>
  );
});
