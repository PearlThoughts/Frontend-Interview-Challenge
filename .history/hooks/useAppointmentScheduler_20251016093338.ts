import { useMemo } from 'react';
import { appointmentService } from '@/services/appointmentService';
import type { Appointment } from '@/types';
import { TimeSlot } from '@/domain/TimeSlot';
import type { TimeSlot as UITimeSlot } from '@/types';

interface UseAppointmentSchedulerReturn {
  appointments: Appointment[];
  timeSlots: UITimeSlot[];
  loading: boolean;
  error: Error | null;
}

export function useAppointmentScheduler(doctorId: string, date: Date): UseAppointmentSchedulerReturn {
  // Headless hook that composes service + domain logic
  // For simplicity this is synchronous (using mock data). In a real app you'd handle async network calls.
  try {
    const appointments = appointmentService.getAppointmentsByDoctorAndDate(doctorId, date);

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

    return {
      appointments,
  timeSlots: slots,
      loading: false,
      error: null,
    };
  } catch (err: any) {
    return {
      appointments: [],
      timeSlots: [],
      loading: false,
      error: err instanceof Error ? err : new Error(String(err)),
    };
  }
}
