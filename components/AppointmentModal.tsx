"use client";

import React from 'react';
import type { PopulatedAppointment } from '@/types';

interface Props {
  appointment: PopulatedAppointment | null;
  onClose: () => void;
}

export default function AppointmentModal({ appointment, onClose }: Props) {
  if (!appointment) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black opacity-30" onClick={onClose} />

      <div className="relative bg-white rounded-lg shadow-lg max-w-md w-full p-6 z-10">
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-lg font-semibold">{appointment.patient.name}</h3>
            <div className="text-sm text-gray-600">{appointment.doctor.name} • {appointment.doctor.specialty}</div>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">Close</button>
        </div>

        <div className="mt-4 space-y-2">
          <div><strong>Type:</strong> {appointment.type}</div>
          <div>
            <strong>When:</strong>{' '}
            {new Date(appointment.startTime).toLocaleString()} - {new Date(appointment.endTime).toLocaleTimeString()}
          </div>
          <div><strong>Duration:</strong> {Math.round((new Date(appointment.endTime).getTime() - new Date(appointment.startTime).getTime())/60000)} minutes</div>
          <div><strong>Patient Notes:</strong> {appointment.notes ?? '—'}</div>
        </div>
      </div>
    </div>
  );
}
