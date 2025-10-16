import React from 'react';
import type { Doctor } from '@/types';

interface Props {
  doctor?: Doctor;
  date: Date;
  view: 'day' | 'week';
}

export function ScheduleHeader({ doctor, date, view }: Props) {
  return (
    <div className="flex items-center justify-between mb-4">
      <div>
        <h2 className="text-xl font-bold">{doctor ? `Dr. ${doctor.name}` : 'No doctor selected'}</h2>
        {doctor && <div className="text-sm text-gray-600">{doctor.specialty}</div>}
      </div>

      <div className="text-right">
        <div className="text-sm text-gray-700">{date.toDateString()}</div>
        <div className="text-xs text-gray-500">{view === 'day' ? 'Day view' : 'Week view'}</div>
      </div>
    </div>
  );
}
