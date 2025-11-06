
export enum UserRole {
  Patient = 'Patient',
  Doctor = 'Doctor',
  Staff = 'Staff',
}

export enum AppointmentStatus {
  Booked = 'Booked',
  CheckedIn = 'Checked-In',
  Completed = 'Completed',
  Cancelled = 'Cancelled',
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  token?: string;
}

export interface Doctor extends User {
  specialty: string;
  availability: {
    day: string;
    startTime: string; // "HH:mm"
    endTime: string; // "HH:mm"
  }[];
}

export interface Patient extends User {
  dob: string; // YYYY-MM-DD
}

export interface Room {
  id: number;
  name: string;
}

export interface CaseNote {
  id: string;
  appointmentId: string;
  date: string; // ISO string
  notes: string;
  prescription?: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  roomId: number;
  date: string; // YYYY-MM-DD
  time: string; // "HH:mm"
  status: AppointmentStatus;
  caseNoteId?: string;
}
