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

import type { Appointment, Doctor } from '@/types';
import { APPOINTMENT_TYPE_CONFIG } from '@/types';
import { appointmentService } from '@/services/appointmentService';
import { DEFAULT_CALENDAR_CONFIG } from '@/types';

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
    const slotEnd = new Date(slotStart);
    slotEnd.setMinutes(slotEnd.getMinutes() + DEFAULT_CALENDAR_CONFIG.slotDuration);

    return getAppointmentsForDay(date).filter((apt) => {
      const aptStart = new Date(apt.startTime);
      const aptEnd = new Date(apt.endTime);
      return aptStart < slotEnd && aptEnd > slotStart;
    });
  }

  const weekDays = getWeekDays();
  const timeSlots = generateTimeSlots();

  const populated = appointments
    .map((a) => appointmentService.getPopulatedAppointment(a))
    .filter((p): p is NonNullable<typeof p> => !!p);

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
        {/* TODO: Implement the week grid */}
        <div className="text-center text-gray-500 py-12">
          <p>Week View Grid Goes Here</p>
          <p className="text-sm mt-2">
            Implement 7-day grid (Mon-Sun) with time slots
          </p>

          {/* Placeholder to show appointments exist */}
          {appointments.length > 0 && (
            <div className="mt-4">
              <p className="text-sm font-medium">
                {appointments.length} appointment(s) for this week
              </p>
            </div>
          )}
        </div>

        {/* TODO: Replace above with actual grid implementation */}
        {/* Example structure:
        <table className="min-w-full">
          <thead>
            <tr>
              <th className="w-20 p-2 text-xs bg-gray-50">Time</th>
              {weekDays.map((day, index) => (
                <th key={index} className="p-2 text-xs bg-gray-50 border-l">
                  <div className="font-semibold">{format(day, 'EEE')}</div>
                  <div className="text-gray-600">{format(day, 'MMM d')}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {timeSlots.map((slot, slotIndex) => (
              <tr key={slotIndex} className="border-t">
                <td className="p-2 text-xs text-gray-600">{slot.label}</td>
                {weekDays.map((day, dayIndex) => (
                  <td key={dayIndex} className="p-1 border-l align-top min-h-[60px]">
                    {getAppointmentsForDayAndSlot(day, slot.start).map(apt => (
                      <AppointmentCard key={apt.id} appointment={apt} compact />
                    ))}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        */}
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
