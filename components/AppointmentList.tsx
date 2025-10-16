import React from 'react';
import type { PopulatedAppointment } from '@/types';

interface Props {
  appointments: PopulatedAppointment[];
}

export function AppointmentList({ appointments }: Props) {
  return (
    <div className="space-y-2">
      {appointments.map((apt) => (
        <div key={apt.id} className="p-3 bg-white border rounded shadow-sm">
          <div className="font-semibold">{apt.patient.name}</div>
          <div className="text-sm text-gray-600">{apt.type} • {Math.round((new Date(apt.endTime).getTime() - new Date(apt.startTime).getTime())/60000)}m</div>
        </div>
      ))}
    </div>
  );
}
