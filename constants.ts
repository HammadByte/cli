
import { AppointmentStatus, UserRole } from './types';

export const CLINIC_OPEN_TIME = '10:00';
export const CLINIC_CLOSE_TIME = '20:00';
export const APPOINTMENT_DURATION_MINUTES = 30;
export const TOTAL_ROOMS = 4;

export const DOCTOR_SPECIALTIES = [
  'General Physician',
  'Orthopedic',
  'ENT',
  'Dentist',
  'Cardiologist',
];

export const STATUS_COLORS: { [key in AppointmentStatus]: string } = {
  [AppointmentStatus.Booked]: 'bg-blue-100 text-blue-800',
  [AppointmentStatus.CheckedIn]: 'bg-yellow-100 text-yellow-800',
  [AppointmentStatus.Completed]: 'bg-green-100 text-green-800',
  [AppointmentStatus.Cancelled]: 'bg-red-100 text-red-800',
};

export const ROLE_NAMES: { [key in UserRole]: string } = {
    [UserRole.Patient]: 'Patient',
    [UserRole.Doctor]: 'Doctor',
    [UserRole.Staff]: 'Clinic Staff',
};
