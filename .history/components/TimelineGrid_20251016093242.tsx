import React from 'react';
import type { TimeSlot as TimeSlotType } from '@/types';

interface Props {
  timeSlots: TimeSlotType[];
  children?: React.ReactNode;
}

export function TimelineGrid({ timeSlots, children }: Props) {
  return (
    <div className="timeline-grid">
      <div className="divide-y divide-gray-100">
        {timeSlots.map((slot, idx) => (
          <div key={idx} className="flex items-start min-h-[48px]">
            <div className="w-24 p-2 text-sm text-gray-600">{slot.label}</div>
            <div className="flex-1 p-2 min-h-[48px] relative">{children}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
