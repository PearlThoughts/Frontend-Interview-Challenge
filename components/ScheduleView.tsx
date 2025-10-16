/**
 * ScheduleView Component
 *
 * Main component that orchestrates the schedule display.
 * This component should compose smaller components together.
 *
 * TODO for candidates:
 * 1. Create the component structure (header, controls, calendar)
 * 2. Compose DoctorSelector, DayView, WeekView together
 * 3. Handle view switching (day vs week)
 * 4. Manage state or use the useAppointments hook
 * 5. Think about component composition and reusability
 */

'use client';

import { useState } from 'react';
import type { CalendarView } from '@/types';
import { DoctorSelector } from './DoctorSelector';
import { DayView } from './DayView';
import { WeekView } from './WeekView';
import { useAppointmentScheduler } from '@/hooks/useAppointmentScheduler';
import { ScheduleHeader } from './ScheduleHeader';
import { TimelineGrid } from './TimelineGrid';
import { AppointmentList } from './AppointmentList';
import { ResponsiveCalendar } from './ResponsiveCalendar';
import { startOfWeek, addDays, subDays, addMonths, subMonths, format } from 'date-fns';
import { appointmentService } from '@/services/appointmentService';

interface ScheduleViewProps {
  selectedDoctorId: string;
  selectedDate: Date;
  view: CalendarView;
  onDoctorChange: (doctorId: string) => void;
  onDateChange: (date: Date) => void;
  onViewChange: (view: CalendarView) => void;
}

/**
 * ScheduleView Component
 *
 * This is the main container component for the schedule interface.
 *
 * TODO: Implement this component
 *
 * Consider:
 * - How to structure the layout (header, controls, calendar)
 * - How to compose smaller components
 * - How to pass data down to child components
 * - How to handle user interactions (view switching, date changes)
 */
export function ScheduleView({
  selectedDoctorId,
  selectedDate,
  view,
  onDoctorChange,
  onDateChange,
  onViewChange,
}: ScheduleViewProps) {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterType, setFilterType] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [compareMode, setCompareMode] = useState<boolean>(false);
  const [compareDoctorIds, setCompareDoctorIds] = useState<string[]>([]);
  // Compute week range when in week view
  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 });
  const weekEnd = addDays(weekStart, 6);
  // Make weekEnd inclusive (end of day) so date range queries include appointments through the last day
  const weekEndInclusive = new Date(weekEnd);
  weekEndInclusive.setHours(23, 59, 59, 999);

  const { appointments, populatedAppointments, timeSlots, loading, error } = useAppointmentScheduler(
    selectedDoctorId,
    selectedDate,
    {
      query: searchQuery || undefined,
      type: (filterType as any) || undefined,
      status: (filterStatus as any) || undefined,
    }
  );

  const [showFullWeek, setShowFullWeek] = useState(false);

  return (
    <div className="bg-white rounded-lg shadow-lg">
      {/* TODO: Implement the component structure */}

      {/* Header with doctor info and controls */}
      <div className="border-b border-gray-200 p-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Doctor Schedule</h2>
            <p className="text-sm text-gray-600 mt-1">
              {appointmentService.getDoctorById(selectedDoctorId)
                ? `${appointmentService.getDoctorById(selectedDoctorId)?.name} • ${appointmentService.getDoctorById(selectedDoctorId)?.specialty}`
                : 'Select a doctor to view their schedule'}
            </p>
          </div>

          <div className="flex gap-4 items-center">
            <div className="w-64">
              <DoctorSelector selectedDoctorId={selectedDoctorId} onDoctorChange={onDoctorChange} />
              {/* show working hours for selected doctor */}
              <div className="text-xs text-gray-500 mt-1">
                {appointmentService.getDoctorById(selectedDoctorId) ? (
                  <div>
                    <div>{appointmentService.getDoctorById(selectedDoctorId)?.name} • {appointmentService.getDoctorById(selectedDoctorId)?.specialty}</div>
                    <div className="text-[11px]">
                      {/* simple display of working hours (show Monday-Friday if present) */}
                      {Object.entries(appointmentService.getDoctorById(selectedDoctorId)?.workingHours || {}).map(([day, hours]) => (
                        <div key={day}>{day}: {hours?.start} - {hours?.end}</div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div>Select a doctor</div>
                )}
              </div>
            </div>

            {/* Date picker: day and month selection */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="px-2 py-1 border rounded"
                onClick={() => onDateChange(subDays(selectedDate, 1))}
                aria-label="Previous day"
              >
                ◀
              </button>

              <input
                type="date"
                value={format(selectedDate, 'yyyy-MM-dd')}
                onChange={(e) => {
                  const v = e.target.value; // YYYY-MM-DD
                  if (v) onDateChange(new Date(v + 'T00:00:00'));
                }}
                className="px-2 py-1 border rounded"
                aria-label="Select day"
              />

              <button
                type="button"
                className="px-2 py-1 border rounded"
                onClick={() => onDateChange(addDays(selectedDate, 1))}
                aria-label="Next day"
              >
                ▶
              </button>

              <div className="mx-2">|</div>

              <button
                type="button"
                className="px-2 py-1 border rounded"
                onClick={() => onDateChange(subMonths(selectedDate, 1))}
                aria-label="Previous month"
              >
                ◀
              </button>

              <input
                type="month"
                value={format(selectedDate, 'yyyy-MM')}
                onChange={(e) => {
                  const v = e.target.value; // YYYY-MM
                  if (v) {
                    const [y, m] = v.split('-').map(Number);
                    onDateChange(new Date(y, m - 1, 1));
                  }
                }}
                className="px-2 py-1 border rounded"
                aria-label="Select month"
              />

              <button
                type="button"
                className="px-2 py-1 border rounded"
                onClick={() => onDateChange(addMonths(selectedDate, 1))}
                aria-label="Next month"
              >
                ▶
              </button>
            </div>

            {/* TODO: Add view toggle buttons (Day/Week) */}
              <div className="flex gap-2">
              <button
                className="px-4 py-2 text-sm bg-blue-600 text-white rounded"
                onClick={() => onViewChange('day')}
              >
                Day
              </button>
              <button
                className="px-4 py-2 text-sm bg-gray-200 text-gray-700 rounded"
                onClick={() => onViewChange('week')}
              >
                Week
              </button>
                <button
                  className="px-4 py-2 text-sm bg-gray-200 text-gray-700 rounded"
                  onClick={() => setShowFullWeek(true)}
                >
                  Full week
                </button>
            </div>
          </div>
        </div>
      </div>

      {/* Calendar View */}
      <div className="p-6">
        {loading && (
          <div className="text-sm text-gray-500">Loading appointments...</div>
        )}

        {error && (
          <div className="text-sm text-red-600">Error loading appointments: {error.message}</div>
        )}

        {!loading && !error && (
          <div>
            <div className="mb-4">
              <ScheduleHeader doctor={appointmentService.getDoctorById(selectedDoctorId)} date={selectedDate} view={view} />

              <div className="flex gap-3 mt-2">
                <input
                  type="search"
                  placeholder="Search patient or notes"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="px-3 py-2 border rounded w-64"
                />

                <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="px-3 py-2 border rounded">
                  <option value="">All types</option>
                  <option value="checkup">Checkup</option>
                  <option value="consultation">Consultation</option>
                  <option value="follow-up">Follow-up</option>
                  <option value="procedure">Procedure</option>
                </select>

                <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-3 py-2 border rounded">
                  <option value="">All statuses</option>
                  <option value="scheduled">Scheduled</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="no-show">No-show</option>
                </select>
                <button
                  type="button"
                  onClick={() => setCompareMode(!compareMode)}
                  className={`px-3 py-2 border rounded ${compareMode ? 'bg-blue-600 text-white' : ''}`}
                >
                  {compareMode ? 'Exit Compare' : 'Compare Doctors'}
                </button>
              </div>
            </div>


            {compareMode ? (
              <div className="mt-6">
                <div className="mb-2 text-sm text-gray-600">Select doctors to compare:</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                  {appointmentService.getAllDoctors().map((doc) => (
                    <label key={doc.id} className="inline-flex items-center gap-2 p-2 border rounded">
                      <input
                        type="checkbox"
                        checked={compareDoctorIds.includes(doc.id)}
                        onChange={(e) => {
                          if (e.target.checked) setCompareDoctorIds((s) => [...s, doc.id]);
                          else setCompareDoctorIds((s) => s.filter((id) => id !== doc.id));
                        }}
                      />
                      <div className="text-sm">
                        <div className="font-medium">Dr. {doc.name}</div>
                        <div className="text-xs text-gray-500">{doc.specialty}</div>
                      </div>
                    </label>
                  ))}
                </div>

                <div className="mt-6">
                  {compareDoctorIds.length === 0 ? (
                    <div className="text-sm text-gray-500">No doctors selected for comparison.</div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-" style={{ gridTemplateColumns: `repeat(${compareDoctorIds.length}, minmax(280px, 1fr))` }}>
                      {compareDoctorIds.map((docId) => {
                        const doc = appointmentService.getDoctorById(docId);
                        const docApts = view === 'day'
                          ? appointmentService.getAppointmentsByDoctorAndDate(docId, selectedDate)
                          : appointmentService.getAppointmentsByDoctorAndDateRange(docId, weekStart, weekEndInclusive);

                        return (
                          <div key={docId} className="p-3 border rounded bg-white">
                            <div className="mb-2">
                              <div className="font-semibold">Dr. {doc?.name}</div>
                              <div className="text-xs text-gray-500">{doc?.specialty}</div>
                            </div>
                            {view === 'day' ? (
                              <DayView appointments={docApts} doctor={doc} date={selectedDate} />
                            ) : (
                              <WeekView appointments={docApts} doctor={doc} weekStartDate={weekStart} />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div>
                {view === 'day' ? (
                  <div>
                    <TimelineGrid timeSlots={timeSlots}>
                      <DayView
                        appointments={appointments}
                        doctor={appointmentService.getDoctorById(selectedDoctorId)}
                        date={selectedDate}
                      />
                    </TimelineGrid>
                    <div className="mt-4">
                      <AppointmentList
                        appointments={populatedAppointments as any}
                      />
                    </div>
                  </div>
                ) : (
                  <ResponsiveCalendar
                    appointments={populatedAppointments as any}
                    selectedDate={selectedDate}
                    onSelectDate={(d) => onDateChange(d)}
                  />
                )}
              </div>
            )}
          </div>
        )}
      </div>
      {/* Full week overlay */}
      {showFullWeek && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-start justify-center p-8">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-6xl h-[90vh] overflow-auto">
            <div className="p-4 border-b flex justify-between items-center">
              <div>
                <div className="font-semibold">Full Week View</div>
                <div className="text-xs text-gray-600">Dr. {appointmentService.getDoctorById(selectedDoctorId)?.name}</div>
              </div>
              <div>
                <button className="px-3 py-1 border rounded" onClick={() => setShowFullWeek(false)}>Close</button>
              </div>
            </div>
            <div className="p-4">
              <WeekView
                appointments={appointmentService.getAppointmentsByDoctorAndDateRange(selectedDoctorId, weekStart, weekEndInclusive)}
                doctor={appointmentService.getDoctorById(selectedDoctorId)}
                weekStartDate={weekStart}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
