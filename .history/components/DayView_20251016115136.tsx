/**
 * DayView Component
 *
 * Displays appointments for a single day in a timeline format.
 *
 * TODO for candidates:
 * 1. Generate time slots (8 AM - 6 PM, 30-minute intervals)
 * 2. Position appointments in their correct time slots
 * 3. Handle appointments that span multiple slots
 * 4. Display appointment details (patient, type, duration)
 * 5. Color-code appointments by type
 * 6. Handle overlapping appointments gracefully
 */

'use client';

import type { Appointment, Doctor, TimeSlot } from '@/types';
import { APPOINTMENT_TYPE_CONFIG } from '@/types';

import { appointmentService } from '@/services/appointmentService';
import AppointmentModal from './AppointmentModal';
import type { PopulatedAppointment } from '@/types';
import { useState } from 'react';

interface DayViewProps {
  appointments: Appointment[];
  doctor: Doctor | undefined;
  date: Date;
}

/**
 * DayView Component
 *
 * Renders a daily timeline view with appointments.
 *
 * TODO: Implement this component
 *
 * Architecture suggestions:
 * 1. Create a helper function to generate time slots
 * 2. Create a TimeSlotRow component for each time slot
 * 3. Create an AppointmentCard component for each appointment
 * 4. Calculate appointment positioning based on start/end times
 *
 * Consider:
 * - How to handle appointments that span multiple 30-min slots?
 * - How to show overlapping appointments?
 * - How to make the timeline scrollable if needed?
 * - How to highlight the current time?
 */
export function DayView({ appointments, doctor, date }: DayViewProps) {
  /**
   * TODO: Generate time slots
   *
   * Create an array of TimeSlot objects from 8 AM to 6 PM
   * with 30-minute intervals
   *
   * Hint: You can use a loop or date-fns utilities
   */
  function generateTimeSlots(): TimeSlot[] {
    const slots: TimeSlot[] = [];
    const startHour = 8;
    const endHour = 18;
    const slotMinutes = 30;

    const start = new Date(date);
    start.setHours(startHour, 0, 0, 0);

    const end = new Date(date);
    end.setHours(endHour, 0, 0, 0);

    for (let t = new Date(start); t < end; t.setMinutes(t.getMinutes() + slotMinutes)) {
      const slotStart = new Date(t);
      const slotEnd = new Date(t);
      slotEnd.setMinutes(slotEnd.getMinutes() + slotMinutes);

      const label = slotStart.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

      slots.push({ start: new Date(slotStart), end: new Date(slotEnd), label });
    }

    return slots;
  }

  /**
   * TODO: Find appointments for a specific time slot
   *
   * Given a time slot, find all appointments that overlap with it
   */
  function getAppointmentsForSlot(slot: TimeSlot): Appointment[] {
    return appointments.filter((apt) => {
      const aptStart = new Date(apt.startTime);
      const aptEnd = new Date(apt.endTime);

      // overlap if appointment start < slot.end && appointment end > slot.start
      return aptStart < slot.end && aptEnd > slot.start;
    });
  }

  const timeSlots = generateTimeSlots();

  // Prepare populated appointments for display
  const populated = appointments
    .map((a) => appointmentService.getPopulatedAppointment(a))
    .filter((p): p is NonNullable<typeof p> => !!p);

  const [selected, setSelected] = useState<PopulatedAppointment | null>(null);

  // Helper: compute columns for overlapping appointments
  function computeColumns(appts: Appointment[]) {
    // Very small interval packing algorithm: sort by start, assign first available column
    const columns: Appointment[][] = [];

    const sorted = [...appts].sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());

    for (const apt of sorted) {
      let placed = false;
      for (const col of columns) {
        const last = col[col.length - 1];
        if (new Date(last.endTime) <= new Date(apt.startTime)) {
          col.push(apt);
          placed = true;
          break;
        }
      }
      if (!placed) columns.push([apt]);
    }

    return columns;
  }

  // If there are no appointments, show a compact, user-friendly empty state
  if (!appointments || appointments.length === 0) {
    const formatted = date.toLocaleDateString(undefined, {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    return (
      <div className="day-view p-6 flex items-center justify-center">
        <div className="text-center text-gray-600">
          <div className="text-sm mb-1">{formatted}</div>
          <div className="text-base font-medium text-gray-800">No appointments scheduled for this day.</div>
        </div>
      </div>
    );
  }

  return (
    <div className="day-view">
      {/* Day header */}
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">{date.toDateString()}</h3>
        {doctor && (
          <p className="text-sm text-gray-600">
            Dr. {doctor.name} - {doctor.specialty}
          </p>
        )}
      </div>

      {/* Timeline grid rendered as one continuous day with absolute appointment blocks */}
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        <div className="flex">
          {/* Left: time labels */}
          <div className="w-16 md:w-24 p-2">
            {timeSlots.map((slot, i) => (
              <div key={i} className="text-sm text-gray-600" style={{ height: 48 }}>
                {slot.label}
              </div>
            ))}
          </div>

          {/* Right: timeline area */}
          <div className="flex-1 p-2 relative" style={{ minHeight: timeSlots.length * 48 }}>
            {/* background lines */}
            {timeSlots.map((_, i) => (
              <div
                key={i}
                className="absolute left-0 right-0 border-t border-gray-100"
                style={{ top: i * 48 }}
              />
            ))}

            {/* Compute layout for full-day appointments */}
            {(() => {
              const dayStart = new Date(date);
              dayStart.setHours(8, 0, 0, 0);
              const dayEnd = new Date(date);
              dayEnd.setHours(18, 0, 0, 0);
              const dayDurationMs = dayEnd.getTime() - dayStart.getTime();

              // Build columns for overlapping appointments (global across the day)
              const columns = computeColumns(appointments);
              const totalCols = Math.max(columns.length, 1);

              // Flatten appointments to render with positional data
              const flat = appointments.map((apt) => {
                const aptStart = new Date(apt.startTime).getTime();
                const aptEnd = new Date(apt.endTime).getTime();

                // clamp to day bounds
                const startClamped = Math.max(aptStart, dayStart.getTime());
                const endClamped = Math.min(aptEnd, dayEnd.getTime());

                const topPx = ((startClamped - dayStart.getTime()) / dayDurationMs) * (timeSlots.length * 48);
                const heightPx = ((endClamped - startClamped) / dayDurationMs) * (timeSlots.length * 48);

                // find column index
                let colIndex = 0;
                for (let ci = 0; ci < columns.length; ci++) {
                  if (columns[ci].some((a) => a.id === apt.id)) {
                    colIndex = ci;
                    break;
                  }
                }

                return { apt, topPx, heightPx, colIndex };
              });

              return flat.map(({ apt, topPx, heightPx, colIndex }) => {
                const pop = populated.find((p) => p.id === apt.id);
                const typeInfo = APPOINTMENT_TYPE_CONFIG[apt.type];

                const gap = 6; // px gap between columns
                const colWidth = (100 / totalCols);
                const leftPercent = (colIndex * colWidth) + ( (gap/ (timeSlots.length * 48)) * 100 * colIndex );
                const widthPercent = colWidth - ( (gap/ (timeSlots.length * 48)) * 100 );

                return (
                  <div
                    key={apt.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelected(pop ?? null)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') setSelected(pop ?? null);
                    }}
                    <div className="absolute p-2 text-white cursor-pointer overflow-hidden"
                    style={{
                      top: Math.max(0, topPx),
                      height: Math.max(24, heightPx),
                      left: `${leftPercent}%`,
                      width: `calc(${widthPercent}% - ${gap}px)`,
                      background: typeInfo.color,
                      borderRadius: 6,
                      boxSizing: 'border-box',
                    }}
                    title={`${pop?.patient.name ?? 'Unknown'} • ${typeInfo.label}`}
                  >
                      <div className="flex flex-col h-full justify-between overflow-hidden">
                        <div className="text-sm font-semibold leading-tight break-words">{pop ? pop.patient.name : 'Unknown Patient'}</div>
                        <div className="text-xs opacity-90 leading-snug break-words">
                          {new Date(apt.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} - {new Date(apt.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • {typeInfo.label}
                        </div>
                      </div>
                  </div>
                );
              });
            })()}
          </div>
        </div>
      </div>
      <AppointmentModal appointment={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

/**
 * TODO: Create an AppointmentCard component
 *
 * This should be a small, reusable component that displays
 * a single appointment with appropriate styling.
 *
 * Consider:
 * - Show patient name
 * - Show appointment type
 * - Show duration
 * - Color-code by appointment type (use APPOINTMENT_TYPE_CONFIG from types)
 * - Make it visually clear when appointments span multiple slots
 */
