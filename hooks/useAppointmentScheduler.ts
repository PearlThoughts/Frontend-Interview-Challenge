import { useMemo } from 'react';
import { appointmentService } from '@/services/appointmentService';
import type { Appointment, TimeSlot as UITimeSlot } from '@/types';

import type { PopulatedAppointment, AppointmentType, AppointmentStatus } from '@/types';

interface UseAppointmentSchedulerFilters {
  query?: string;
  type?: AppointmentType;
  status?: AppointmentStatus;
}

interface UseAppointmentSchedulerReturn {
  appointments: Appointment[];
  populatedAppointments: PopulatedAppointment[];
  timeSlots: UITimeSlot[];
  loading: boolean;
  error: Error | null;
}

export function useAppointmentScheduler(
  doctorId: string,
  date: Date,
  filters?: UseAppointmentSchedulerFilters
): UseAppointmentSchedulerReturn {
  // Headless hook that composes service + domain logic
  // For simplicity this is synchronous (using mock data). In a real app you'd handle async network calls.
  try {
    let appointments = appointmentService.getAppointmentsByDoctorAndDate(doctorId, date);

    // apply filters
    if (filters) {
      const { query, type, status } = filters;
      if (type) appointments = appointments.filter((a) => a.type === type);
      if (status) appointments = appointments.filter((a) => a.status === status);
      if (query) {
        const q = query.toLowerCase();
        appointments = appointments.filter((a) => {
          const pop = appointmentService.getPopulatedAppointment(a);
          if (!pop) return false;
          return (
            pop.patient.name.toLowerCase().includes(q) ||
            pop.doctor.name.toLowerCase().includes(q) ||
            (pop.notes || '').toLowerCase().includes(q)
          );
        });
      }
    }

    // generate slots (8 AM - 6 PM, 30 min)
    const slots: UITimeSlot[] = [];
    const start = new Date(date);
    start.setHours(8, 0, 0, 0);
    const end = new Date(date);
    end.setHours(18, 0, 0, 0);

    for (let t = new Date(start); t < end; t.setMinutes(t.getMinutes() + 30)) {
      const s = new Date(t);
      const e = new Date(t);
      e.setMinutes(e.getMinutes() + 30);
      const label = s.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
      slots.push({ start: new Date(s), end: new Date(e), label });
    }

    const populatedAppointments = appointments
      .map((a) => appointmentService.getPopulatedAppointment(a))
      .filter((p): p is PopulatedAppointment => !!p);

    return {
      appointments,
      populatedAppointments,
      timeSlots: slots,
      loading: false,
      error: null,
    };
  } catch (err: any) {
    return {
      appointments: [],
      populatedAppointments: [],
      timeSlots: [],
      loading: false,
      error: err instanceof Error ? err : new Error(String(err)),
    };
  }
}
