
import React from 'react';
import { Appointment, Doctor, Patient, UserRole } from '../types';
import { STATUS_COLORS } from '../constants';
import { ClockIcon, StethoscopeIcon, UserIcon, BuildingIcon } from './icons';

interface AppointmentCardProps {
  appointment: Appointment;
  doctor: Doctor;
  patient: Patient;
  role: UserRole;
  onCardClick?: () => void;
}

const AppointmentCard: React.FC<AppointmentCardProps> = ({ appointment, doctor, patient, role, onCardClick }) => {
  const isClickable = !!onCardClick;

  return (
    <div
      onClick={onCardClick}
      className={`bg-white rounded-lg shadow-md p-4 border-l-4 ${isClickable ? 'cursor-pointer hover:shadow-lg transition-shadow duration-200' : ''}`}
      style={{ borderLeftColor: `var(--color-primary-400)`}}
    >
      <div className="flex justify-between items-start">
        <div>
          <p className="font-bold text-lg text-gray-800">
            {role === UserRole.Patient ? doctor.name : patient.name}
          </p>
          {role !== UserRole.Patient && <p className="text-sm text-gray-500">DOB: {patient.dob}</p>}
          <p className="text-sm text-gray-600">{doctor.specialty}</p>
        </div>
        <span className={`px-3 py-1 text-xs font-semibold rounded-full ${STATUS_COLORS[appointment.status]}`}>
          {appointment.status}
        </span>
      </div>
      <div className="mt-4 pt-4 border-t border-gray-200 space-y-2 text-sm text-gray-700">
        <div className="flex items-center">
          <ClockIcon className="w-4 h-4 mr-2 text-gray-500" />
          <span>{new Date(appointment.date).toDateString()} at {appointment.time}</span>
        </div>
        {role === UserRole.Staff &&
         <div className="flex items-center">
            <StethoscopeIcon className="w-4 h-4 mr-2 text-gray-500" />
            <span>{doctor.name}</span>
         </div>
        }
        <div className="flex items-center">
            <BuildingIcon className="w-4 h-4 mr-2 text-gray-500" />
            <span>Room {appointment.roomId}</span>
        </div>
      </div>
    </div>
  );
};

export default AppointmentCard;
