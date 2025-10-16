/**
 * Appointment Service
 *
 * This service provides an abstraction layer for accessing appointment data.
 * It's your data access layer - implement the methods to fetch and filter appointments.
 *
 * TODO for candidates:
 * 1. Implement getAppointmentsByDoctor
 * 2. Implement getAppointmentsByDoctorAndDate
 * 3. Implement getAppointmentsByDoctorAndDateRange (for week view)
 * 4. Consider adding helper methods for filtering, sorting, etc.
 * 5. Think about how to structure this for testability
 */

import type { Appointment, Doctor, Patient, PopulatedAppointment } from '@/types';
import {
  MOCK_APPOINTMENTS,
  MOCK_DOCTORS,
  MOCK_PATIENTS,
  getDoctorById,
  getPatientById,
  getAppointmentsByDoctorAndDate,
  getAppointmentsByDoctorAndDateRange,
} from '@/data/mockData';

/**
 * AppointmentService class
 *
 * Provides methods to access and manipulate appointment data.
 * This is where you abstract data access from your components.
 */
export class AppointmentService {
  /**
   * Get all appointments for a specific doctor
   *
   * TODO: Implement this method
   */
  getAppointmentsByDoctor(doctorId: string): Appointment[] {
    return MOCK_APPOINTMENTS.filter((apt) => apt.doctorId === doctorId);
  }

  /**
   * Get appointments for a specific doctor on a specific date
   *
   * TODO: Implement this method
   * @param doctorId - The doctor's ID
   * @param date - The date to filter by
   * @returns Array of appointments for that doctor on that date
   */
  getAppointmentsByDoctorAndDate(doctorId: string, date: Date): Appointment[] {
    return getAppointmentsByDoctorAndDate(doctorId, date);
  }

  /**
   * Get appointments for a specific doctor within a date range (for week view)
   *
   * TODO: Implement this method
   * @param doctorId - The doctor's ID
   * @param startDate - Start of the date range
   * @param endDate - End of the date range
   * @returns Array of appointments within the date range
   */
  getAppointmentsByDoctorAndDateRange(
    doctorId: string,
    startDate: Date,
    endDate: Date
  ): Appointment[] {
    return getAppointmentsByDoctorAndDateRange(doctorId, startDate, endDate);
  }

  /**
   * Get a populated appointment (with patient and doctor objects)
   *
   * This is useful for display purposes where you need patient/doctor details
   *
   * TODO: Implement this helper method
   */
  getPopulatedAppointment(appointment: Appointment): PopulatedAppointment | null {
    const patient = getPatientById(appointment.patientId);
    const doctor = getDoctorById(appointment.doctorId);

    if (!patient || !doctor) return null;

    return {
      ...appointment,
      patient,
      doctor,
    } as PopulatedAppointment;
  }

  /**
   * Get all doctors
   *
   * TODO: Implement this method
   */
  getAllDoctors(): Doctor[] {
    return MOCK_DOCTORS;
  }

  /**
   * Get doctor by ID
   *
   * TODO: Implement this method
   */
  getDoctorById(id: string): Doctor | undefined {
    return getDoctorById(id);
  }

  /**
   * Get all unique dates (as YYYY-MM-DD) that have any appointments
   */
  getDatesWithAppointments(): string[] {
    const set = new Set<string>();
    for (const apt of MOCK_APPOINTMENTS) {
      const d = new Date(apt.startTime);
      const iso = d.toISOString().slice(0, 10);
      set.add(iso);
    }
    return Array.from(set).sort();
  }

  /**
   * Get unique dates (YYYY-MM-DD) that have appointments for a particular doctor
   */
  getDatesWithAppointmentsForDoctor(doctorId: string): string[] {
    const set = new Set<string>();
    for (const apt of MOCK_APPOINTMENTS.filter((a) => a.doctorId === doctorId)) {
      const d = new Date(apt.startTime);
      const iso = d.toISOString().slice(0, 10);
      set.add(iso);
    }
    return Array.from(set).sort();
  }

  /**
   * BONUS: Add any other helper methods you think would be useful
   * Examples:
   * - Sort appointments by time
   * - Check for overlapping appointments
   * - Get appointments by type
   * - etc.
   */
}

/**
 * Singleton instance (optional pattern)
 *
 * You can either:
 * 1. Export a singleton instance: export const appointmentService = new AppointmentService();
 * 2. Or let consumers create their own instances: new AppointmentService()
 *
 * Consider which is better for your architecture and testing needs.
 */
export const appointmentService = new AppointmentService();
