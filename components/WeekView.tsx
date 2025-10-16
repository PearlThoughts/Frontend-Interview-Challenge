/**
 * WeekView Component
 *
 * Displays appointments for a week (Monday - Sunday) in a grid format.
 *
 * TODO for candidates:
 * 1. Generate a 7-day grid (Monday through Sunday)
 * 2. Generate time slots for each day
 * 3. Position appointments in the correct day and time
 * 4. Make it responsive (may need horizontal scroll on mobile)
 * 5. Color-code appointments by type
 * 6. Handle overlapping appointments
 */

 'use client';

import type { Appointment, Doctor, PopulatedAppointment } from '@/types';
import { APPOINTMENT_TYPE_CONFIG } from '@/types';
import { appointmentService } from '@/services/appointmentService';
import { DEFAULT_CALENDAR_CONFIG } from '@/types';
import AppointmentModal from './AppointmentModal';
import { useState } from 'react';

interface WeekViewProps {
  appointments: Appointment[];
  doctor: Doctor | undefined;
  weekStartDate: Date; // Should be a Monday
}

/**
 * WeekView Component
 *
 * Renders a weekly calendar grid with appointments.
 *
 * TODO: Implement this component
 *
 * Architecture suggestions:
 * 1. Generate an array of 7 dates (Mon-Sun) from weekStartDate
 * 2. Generate time slots (same as DayView: 8 AM - 6 PM)
 * 3. Create a grid: rows = time slots, columns = days
 * 4. Position appointments in the correct cell (day + time)
 *
 * Consider:
 * - How to make the grid scrollable horizontally on mobile?
 * - How to show day names and dates in headers?
 * - How to handle appointments that span multiple hours?
 * - Should you reuse logic from DayView?
 */
export function WeekView({ appointments, doctor, weekStartDate }: WeekViewProps) {
  /**
   * TODO: Generate array of 7 dates (Monday through Sunday)
   *
   * Starting from weekStartDate, create an array of the next 7 days
   */
  function getWeekDays(): Date[] {
    const days: Date[] = [];
    const start = new Date(weekStartDate);
    start.setHours(0, 0, 0, 0);

    for (let i = 0; i < 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      days.push(d);
    }

    return days;
  }

  /**
   * TODO: Generate time slots (same as DayView)
   */
  function generateTimeSlots() {
    const slots = [];
    const startHour = DEFAULT_CALENDAR_CONFIG.startHour;
    const endHour = DEFAULT_CALENDAR_CONFIG.endHour;
    const slotMinutes = DEFAULT_CALENDAR_CONFIG.slotDuration;

    const base = new Date();
    base.setHours(startHour, 0, 0, 0);

    for (let t = new Date(base); t.getHours() < endHour; t.setMinutes(t.getMinutes() + slotMinutes)) {
      const s = new Date(t);
      const e = new Date(t);
      e.setMinutes(e.getMinutes() + slotMinutes);
      slots.push({ start: new Date(s), end: new Date(e), label: s.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) });
    }

    return slots;
  }

  /**
   * TODO: Get appointments for a specific day
   */
  function getAppointmentsForDay(date: Date): Appointment[] {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return appointments.filter((apt) => {
      const aptStart = new Date(apt.startTime);
      return aptStart >= startOfDay && aptStart <= endOfDay;
    });
  }

  /**
   * TODO: Get appointments for a specific day and time slot
   */
  function getAppointmentsForDayAndSlot(date: Date, slotStart: Date): Appointment[] {
    // Create a slot start/time that uses the provided date (day) but the time (hours/minutes)
    const slotStartForDay = new Date(date);
    slotStartForDay.setHours(slotStart.getHours(), slotStart.getMinutes(), 0, 0);

    const slotEndForDay = new Date(slotStartForDay);
    slotEndForDay.setMinutes(slotEndForDay.getMinutes() + DEFAULT_CALENDAR_CONFIG.slotDuration);

    return getAppointmentsForDay(date).filter((apt) => {
      const aptStart = new Date(apt.startTime);
      const aptEnd = new Date(apt.endTime);
      return aptStart < slotEndForDay && aptEnd > slotStartForDay;
    });
  }

  const weekDays = getWeekDays();
  const timeSlots = generateTimeSlots();

  const populated = appointments
    .map((a) => appointmentService.getPopulatedAppointment(a))
    .filter((p): p is NonNullable<typeof p> => !!p);

  const [selected, setSelected] = useState<PopulatedAppointment | null>(null);

  return (
    <div className="week-view">
      {/* Week header */}
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-gray-900">
          {/* TODO: Format week range (e.g., "Oct 14 - Oct 20, 2024") */}
          Week View
        </h3>
        {doctor && (
          <p className="text-sm text-gray-600">
            Dr. {doctor.name} - {doctor.specialty}
          </p>
        )}
      </div>

      {/* Week grid - may need horizontal scroll on mobile */}
      <div className="border border-gray-200 rounded-lg overflow-x-auto">
        <div className="min-w-[700px] sm:min-w-[900px] min-h-[40px]">
          {/* Header: times + days */}
            <div className="grid grid-cols-[74px_repeat(7,1fr)] md:grid-cols-[80px_repeat(7,1fr)] items-center h-auto bg-gray-50 border-b">
            <div className="p-2 text-xs text-gray-600">Time</div>
              {weekDays.map((d, i) => (
              <div key={i} className="p-2 text-sm font-semibold text-gray-800 border-l">
                <div className="truncate">{d.toLocaleDateString(undefined, { weekday: 'short' })}</div>
                <div className="text-xs text-gray-600 truncate">{d.toLocaleDateString()}</div>
              </div>
            ))}
          </div>

          {/* Body: time rows */}
          <div>
            {timeSlots.map((slot, slotIndex) => (
              <div key={slotIndex} className="grid grid-cols-[80px_repeat(7,1fr)] items-start border-t min-h-[48px]">
                <div className="p-2 text-xs text-gray-600">{slot.label}</div>

                {weekDays.map((day, dayIndex) => {
                  const cellApts = getAppointmentsForDayAndSlot(day, new Date(slot.start));

                  return (
                    <div key={dayIndex} className="p-1 border-l relative min-h-[48px]">
                      {cellApts.map((apt) => {
                        const pop = populated.find((p) => p.id === apt.id);
                        const typeInfo = APPOINTMENT_TYPE_CONFIG[apt.type];

                        // compute top/height relative to slot
                        // Align the slot start/end to this day so overlap math uses correct dates
                        const slotStartForDay = new Date(day);
                        slotStartForDay.setHours(new Date(slot.start).getHours(), new Date(slot.start).getMinutes(), 0, 0);
                        const slotEndForDay = new Date(slotStartForDay);
                        slotEndForDay.setMinutes(slotEndForDay.getMinutes() + DEFAULT_CALENDAR_CONFIG.slotDuration);

                        const slotStart = slotStartForDay.getTime();
                        const slotEnd = slotEndForDay.getTime();
                        const overlapStart = Math.max(slotStart, new Date(apt.startTime).getTime());
                        const overlapEnd = Math.min(slotEnd, new Date(apt.endTime).getTime());
                        const durationMinutes = (overlapEnd - overlapStart) / 60000;
                        const totalSlotMinutes = (slotEnd - slotStart) / 60000;
                        const topPercent = ((overlapStart - slotStart) / (slotEnd - slotStart)) * 100;
                        const heightPercent = (durationMinutes / totalSlotMinutes) * 100;

                        const startLabel = new Date(apt.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                        const endLabel = new Date(apt.endTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

                        return (
                          <div
                            key={apt.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => setSelected(pop ?? null)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') setSelected(pop ?? null);
                            }}
                            className="absolute left-1 right-1 cursor-pointer overflow-hidden"
                            style={{
                              top: `${topPercent}%`,
                              height: `${Math.max(heightPercent, 8)}%`,
                              background: typeInfo.color,
                              color: '#fff',
                              borderRadius: 6,
                              padding: '6px 6px',
                              boxSizing: 'border-box',
                              minHeight: 40,
                            }}
                          >
                            <div className="flex flex-col h-full justify-between overflow-hidden">
                              <div className="text-[11px] font-semibold leading-tight break-words">{pop?.patient.name ?? 'Unknown'}</div>
                              <div className="text-[10px] opacity-90 leading-snug break-words">{startLabel} - {endLabel} • {typeInfo.label}</div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Empty state */}
      {appointments.length === 0 && (
        <div className="mt-4 text-center text-gray-500 text-sm">
          No appointments scheduled for this week
        </div>
      )}
    </div>
  );
}

/**
 * TODO: Consider reusing the AppointmentCard component from DayView
 *
 * You might want to add a "compact" prop to make it smaller for week view
 */
