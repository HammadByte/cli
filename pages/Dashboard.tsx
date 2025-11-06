
import React, { useState, useMemo, useEffect } from 'react';
import { useAppContext } from '../hooks/useAppContext';
import { UserRole, Doctor, AppointmentStatus, Patient, CaseNote, Appointment } from '../types';
import Header from '../components/Header';
import AppointmentCard from '../components/AppointmentCard';
import Modal from '../components/Modal';
import { DOCTOR_SPECIALTIES, APPOINTMENT_DURATION_MINUTES, STATUS_COLORS } from '../constants';
import { api } from '../services/api';

// --- Loading Spinner ---
const Spinner: React.FC = () => (
    <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-primary"></div>
    </div>
);

// Utility to generate time slots
const generateTimeSlots = (start: string, end: string, duration: number): string[] => {
    const slots = [];
    let currentTime = new Date(`1970-01-01T${start}:00`);
    const endTime = new Date(`1970-01-01T${end}:00`);

    while (currentTime < endTime) {
        slots.push(currentTime.toTimeString().substring(0, 5));
        currentTime = new Date(currentTime.getTime() + duration * 60000);
    }
    return slots;
};

// --- Patient View ---
const PatientView: React.FC = () => {
    const { state, dispatch } = useAppContext();
    const [isBookingModalOpen, setBookingModalOpen] = useState(false);
    const [isHistoryModalOpen, setHistoryModalOpen] = useState(false);
    const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
    
    const [selectedSpecialty, setSelectedSpecialty] = useState('');
    const [selectedDoctorId, setSelectedDoctorId] = useState('');
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedTime, setSelectedTime] = useState('');
    const [bookingError, setBookingError] = useState('');


    const patient = state.patients.find(p => p.id === state.currentUser?.id);

    const upcomingAppointments = state.appointments
        .filter(a => a.patientId === state.currentUser?.id && (a.status === AppointmentStatus.Booked || a.status === AppointmentStatus.CheckedIn))
        .sort((a, b) => new Date(`${a.date}T${a.time}`).getTime() - new Date(`${b.date}T${b.time}`).getTime());

    const pastAppointments = state.appointments
        .filter(a => a.patientId === state.currentUser?.id && (a.status === AppointmentStatus.Completed || a.status === AppointmentStatus.Cancelled))
        .sort((a, b) => new Date(`${b.date}T${b.time}`).getTime() - new Date(`${a.date}T${a.time}`).getTime());
    
    const handleViewDetails = (appointment: Appointment) => {
        setSelectedAppointment(appointment);
        setHistoryModalOpen(true);
    };

    const availableDoctors = useMemo(() => {
        return state.doctors.filter(d => d.specialty === selectedSpecialty);
    }, [selectedSpecialty, state.doctors]);

    const availableTimeSlots = useMemo(() => {
        if (!selectedDoctorId || !selectedDate) return [];
        const doctor = state.doctors.find(d => d.id === selectedDoctorId);
        const selectedDay = new Date(selectedDate).toLocaleString('en-us', { weekday: 'long' });

        const schedule = doctor?.availability.find(a => a.day === selectedDay);
        if (!schedule) return [];

        const allSlots = generateTimeSlots(schedule.startTime, schedule.endTime, APPOINTMENT_DURATION_MINUTES);

        const bookedSlots = state.appointments
            .filter(a => a.doctorId === selectedDoctorId && a.date === selectedDate)
            .map(a => a.time);
            
        return allSlots.filter(slot => !bookedSlots.includes(slot));
    }, [selectedDoctorId, selectedDate, state.doctors, state.appointments]);
    
    const handleBookAppointment = async () => {
        if(!patient || !selectedDoctorId || !selectedDate || !selectedTime) return;
        setBookingError('');
        
        const appointmentsOnSlot = state.appointments.filter(a => a.date === selectedDate && a.time === selectedTime);
        const usedRoomIds = appointmentsOnSlot.map(a => a.roomId);
        const availableRoom = state.rooms.find(r => !usedRoomIds.includes(r.id));

        if (!availableRoom) {
            setBookingError('Sorry, no rooms are available at this time. Please select another slot.');
            return;
        }

        const newAppointmentData = {
            patientId: patient.id,
            doctorId: selectedDoctorId,
            roomId: availableRoom.id,
            date: selectedDate,
            time: selectedTime,
            status: AppointmentStatus.Booked
        };
        
        try {
            const createdAppointment = await api.bookAppointment(newAppointmentData);
            dispatch({ type: 'BOOK_APPOINTMENT', payload: createdAppointment });
            setBookingModalOpen(false);
            setSelectedSpecialty('');
            setSelectedDoctorId('');
            setSelectedTime('');
        } catch (error: any) {
            setBookingError(error.message);
        }
    };

    if (!patient) return <div>Could not find patient details.</div>;

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-semibold text-gray-700">My Appointments</h2>
                <button onClick={() => setBookingModalOpen(true)} className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary-700 transition">
                    Book New Appointment
                </button>
            </div>
            {/* ... rest of PatientView JSX ... */}
            <div className="space-y-6">
                <div>
                    <h3 className="text-xl font-semibold mb-4 border-b pb-2">Upcoming</h3>
                    {upcomingAppointments.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {upcomingAppointments.map(appt => (
                            <AppointmentCard 
                                key={appt.id} 
                                appointment={appt} 
                                doctor={state.doctors.find(d => d.id === appt.doctorId)!}
                                patient={patient}
                                role={UserRole.Patient}
                            />
                        ))}
                        </div>
                    ) : <p className="text-gray-500">No upcoming appointments.</p>}
                </div>

                <div>
                    <h3 className="text-xl font-semibold mb-4 border-b pb-2">History</h3>
                    {pastAppointments.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {pastAppointments.map(appt => (
                            <AppointmentCard 
                                key={appt.id} 
                                appointment={appt} 
                                doctor={state.doctors.find(d => d.id === appt.doctorId)!}
                                patient={patient}
                                role={UserRole.Patient}
                                onCardClick={() => handleViewDetails(appt)}
                            />
                        ))}
                        </div>
                    ) : <p className="text-gray-500">No past appointments.</p>}
                </div>
            </div>

            <Modal isOpen={isBookingModalOpen} onClose={() => setBookingModalOpen(false)} title="Book an Appointment">
                <div className="space-y-4">
                    {/* ... form elements ... */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Specialty</label>
                        <select value={selectedSpecialty} onChange={e => {setSelectedSpecialty(e.target.value); setSelectedDoctorId(''); setSelectedTime('');}} className="mt-1 block w-full p-2 border border-gray-300 rounded-md">
                            <option value="">Select Specialty</option>
                            {DOCTOR_SPECIALTIES.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                    {selectedSpecialty && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Doctor</label>
                        <select value={selectedDoctorId} onChange={e => setSelectedDoctorId(e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md">
                            <option value="">Select Doctor</option>
                            {availableDoctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                        </select>
                    </div>
                    )}
                    {selectedDoctorId && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Date</label>
                        <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} min={new Date().toISOString().split('T')[0]} className="mt-1 block w-full p-2 border border-gray-300 rounded-md"/>
                    </div>
                    )}
                    {selectedDoctorId && selectedDate && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Time</label>
                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2 mt-2">
                        {availableTimeSlots.length > 0 ? availableTimeSlots.map(time => (
                            <button key={time} onClick={() => setSelectedTime(time)} className={`p-2 rounded-md text-sm ${selectedTime === time ? 'bg-primary text-white' : 'bg-gray-100 hover:bg-gray-200'}`}>
                                {time}
                            </button>
                        )) : <p className="col-span-full text-gray-500">No available slots for this day.</p>}
                        </div>
                    </div>
                    )}
                    {bookingError && <p className="text-red-500 text-sm mt-2">{bookingError}</p>}
                    <div className="pt-4 flex justify-end">
                        <button onClick={handleBookAppointment} disabled={!selectedTime} className="px-4 py-2 bg-primary text-white rounded-md disabled:bg-gray-300">
                            Confirm Booking
                        </button>
                    </div>
                </div>
            </Modal>
             <Modal isOpen={isHistoryModalOpen} onClose={() => setHistoryModalOpen(false)} title="Consultation Details">
                {selectedAppointment && (
                    <div>
                        <p><strong>Date:</strong> {new Date(selectedAppointment.date).toDateString()} at {selectedAppointment.time}</p>
                        <p><strong>Doctor:</strong> {state.doctors.find(d=>d.id === selectedAppointment.doctorId)?.name}</p>
                        <p><strong>Status:</strong> <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${STATUS_COLORS[selectedAppointment.status]}`}>{selectedAppointment.status}</span></p>
                        <div className="mt-4 pt-4 border-t">
                            <h4 className="font-semibold text-lg">Doctor's Notes</h4>
                            {selectedAppointment.caseNoteId ? (
                                <div className="mt-2 bg-gray-50 p-3 rounded-md">
                                    <p><strong>Diagnosis:</strong> {state.caseNotes.find(cn=>cn.id===selectedAppointment.caseNoteId)?.notes}</p>
                                    <p><strong>Prescription:</strong> {state.caseNotes.find(cn=>cn.id===selectedAppointment.caseNoteId)?.prescription || 'N/A'}</p>
                                </div>
                            ) : <p className="text-gray-500">Notes are not yet available.</p>}
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};

// --- Doctor View ---
interface DoctorViewProps {
  doctor: Doctor;
}
const DoctorView: React.FC<DoctorViewProps> = ({ doctor }) => {
    const { state, dispatch } = useAppContext();
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [isNoteModalOpen, setNoteModalOpen] = useState(false);
    const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
    const [diagnosis, setDiagnosis] = useState('');
    const [prescription, setPrescription] = useState('');

    const dailyAppointments = state.appointments
        .filter(a => a.doctorId === doctor.id && a.date === selectedDate)
        .sort((a, b) => a.time.localeCompare(b.time));

    const handleUpdateStatus = async (appointmentId: string, status: AppointmentStatus) => {
        try {
            await api.updateAppointmentStatus(appointmentId, status);
            dispatch({ type: 'UPDATE_APPOINTMENT_STATUS', payload: { appointmentId, status } });
        } catch (error) {
            alert(`Error updating status: ${error}`);
        }
    };

    const openNoteModal = (appointment: Appointment) => {
        if(appointment.status !== AppointmentStatus.CheckedIn) {
            alert("You can only add notes after a patient has checked in.");
            return;
        }
        setSelectedAppointment(appointment);
        const note = state.caseNotes.find(cn => cn.id === appointment.caseNoteId);
        setDiagnosis(note?.notes || '');
        setPrescription(note?.prescription || '');
        setNoteModalOpen(true);
    };

    const handleSaveNote = async () => {
        if (!selectedAppointment || !diagnosis) return;
        
        const noteData = {
            appointmentId: selectedAppointment.id,
            date: new Date().toISOString(),
            notes: diagnosis,
            prescription: prescription
        };

        try {
            const newNote = await api.addCaseNote(noteData);
            dispatch({ type: 'ADD_CASE_NOTE', payload: { appointmentId: selectedAppointment.id, note: newNote } });
            setNoteModalOpen(false);
        } catch (error) {
            alert(`Error saving note: ${error}`);
        }
    };
    
    const openPatientHistory = (patientId: string) => {
        const patientAppointments = state.appointments.filter(a => a.patientId === patientId && a.status === AppointmentStatus.Completed);
        const historyNotes = patientAppointments.map(a => {
            const note = state.caseNotes.find(cn => cn.id === a.caseNoteId);
            return note ? `Date: ${new Date(note.date).toLocaleDateString()}\nNotes: ${note.notes}\nPrescription: ${note.prescription || 'N/A'}` : `Date: ${new Date(a.date).toLocaleDateString()}\nNo notes found.`;
        }).join('\n\n---\n\n');
        
        alert(`Patient Case History:\n\n${historyNotes || 'No past case history found.'}`);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-semibold text-gray-700">My Schedule</h2>
                <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className="p-2 border border-gray-300 rounded-md"/>
            </div>
            {dailyAppointments.length > 0 ? (
                <div className="space-y-4">
                    {dailyAppointments.map(appt => {
                        const patient = state.patients.find(p => p.id === appt.patientId)!;
                        return (
                            <div key={appt.id} className="bg-white rounded-lg shadow-md p-4">
                               <AppointmentCard appointment={appt} doctor={doctor} patient={patient} role={UserRole.Doctor} />
                               <div className="mt-4 pt-4 border-t flex flex-wrap gap-2">
                                    <button onClick={() => openPatientHistory(patient.id)} className="px-3 py-1 text-sm bg-blue-500 text-white rounded-md hover:bg-blue-600">View History</button>
                                    {appt.status === AppointmentStatus.Booked && <button onClick={() => handleUpdateStatus(appt.id, AppointmentStatus.CheckedIn)} className="px-3 py-1 text-sm bg-yellow-500 text-white rounded-md hover:bg-yellow-600">Check-In</button>}
                                    {appt.status === AppointmentStatus.CheckedIn && <button onClick={() => openNoteModal(appt)} className="px-3 py-1 text-sm bg-green-500 text-white rounded-md hover:bg-green-600">Add Note</button>}
                                    {appt.status !== AppointmentStatus.Completed && appt.status !== AppointmentStatus.Cancelled && <button onClick={() => handleUpdateStatus(appt.id, AppointmentStatus.Cancelled)} className="px-3 py-1 text-sm bg-red-500 text-white rounded-md hover:bg-red-600">Cancel</button>}
                                </div>
                            </div>
                        )
                    })}
                </div>
            ) : <p className="text-gray-500">No appointments scheduled for this day.</p>}

            <Modal isOpen={isNoteModalOpen} onClose={() => setNoteModalOpen(false)} title="Add Consultation Note">
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Diagnosis / Notes</label>
                        <textarea value={diagnosis} onChange={e => setDiagnosis(e.target.value)} rows={4} className="mt-1 block w-full p-2 border border-gray-300 rounded-md"></textarea>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700">Prescription (Optional)</label>
                        <textarea value={prescription} onChange={e => setPrescription(e.target.value)} rows={2} className="mt-1 block w-full p-2 border border-gray-300 rounded-md"></textarea>
                    </div>
                    <div className="flex justify-end">
                        <button onClick={handleSaveNote} className="px-4 py-2 bg-primary text-white rounded-md">Save & Complete</button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

// --- Staff View ---
const StaffView: React.FC = () => {
    const { state } = useAppContext();
    const [view, setView] = useState<'appointments' | 'doctors'>('appointments');
    const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);

    const filteredAppointments = state.appointments
        .filter(a => a.date === filterDate)
        .sort((a,b) => a.roomId - b.roomId || a.time.localeCompare(b.time));

    return (
        <div>
            <div className="mb-6 border-b border-gray-200">
                <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                    <button onClick={() => setView('appointments')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${view === 'appointments' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>
                        Daily Appointments
                    </button>
                    <button onClick={() => setView('doctors')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm ${view === 'doctors' ? 'border-primary text-primary' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>
                        Doctor Schedules
                    </button>
                </nav>
            </div>

            {view === 'appointments' && (
            <div>
                 <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-semibold text-gray-700">All Appointments</h2>
                    <input type="date" value={filterDate} onChange={e => setFilterDate(e.target.value)} className="p-2 border border-gray-300 rounded-md"/>
                </div>
                {filteredAppointments.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {filteredAppointments.map(appt => (
                             <AppointmentCard 
                                key={appt.id} 
                                appointment={appt} 
                                doctor={state.doctors.find(d => d.id === appt.doctorId)!}
                                patient={state.patients.find(p => p.id === appt.patientId)!}
                                role={UserRole.Staff}
                            />
                        ))}
                    </div>
                ) : <p className="text-gray-500">No appointments scheduled for this day.</p>}
            </div>
            )}

            {view === 'doctors' && (
                <div>
                    <h2 className="text-2xl font-semibold text-gray-700 mb-6">Doctor Schedules</h2>
                    <div className="bg-white rounded-lg shadow overflow-hidden">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Doctor</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Specialty</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Availability</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {state.doctors.map(doctor => (
                                    <tr key={doctor.id}>
                                        <td className="px-6 py-4 whitespace-nowrap">{doctor.name}</td>
                                        <td className="px-6 py-4 whitespace-nowrap">{doctor.specialty}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {doctor.availability.map(a => `${a.day}: ${a.startTime} - ${a.endTime}`).join(', ')}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

// --- Main Dashboard Component ---
const Dashboard: React.FC = () => {
  const { state, dispatch } = useAppContext();

  useEffect(() => {
      const loadData = async () => {
          if (state.isAuthenticated) {
              dispatch({ type: 'FETCH_DATA_REQUEST' });
              try {
                  const data = await api.fetchDashboardData();
                  dispatch({ type: 'FETCH_DATA_SUCCESS', payload: data });
              } catch (error: any) {
                  dispatch({ type: 'FETCH_DATA_FAILURE', payload: error.message });
              }
          }
      };
      loadData();
  }, [state.isAuthenticated, dispatch]);

  const renderDashboard = () => {
    if (state.loading && state.appointments.length === 0) {
        return <Spinner />;
    }

    if (state.error) {
        return <p className="text-red-500 text-center">{state.error}</p>;
    }

    switch (state.currentUser?.role) {
      case UserRole.Patient:
        return <PatientView />;
      case UserRole.Doctor:
        const doctor = state.doctors.find(d => d.id === state.currentUser?.id);
        return doctor ? <DoctorView doctor={doctor}/> : <div>Error: Doctor profile not found.</div>;
      case UserRole.Staff:
        return <StaffView />;
      default:
        return <div>Invalid user role.</div>;
    }
  };

  return (
    <>
      <Header />
      <main className="container mx-auto p-4 sm:p-6 lg:p-8">
        <div className="bg-white p-6 rounded-lg shadow-lg">
          {renderDashboard()}
        </div>
      </main>
    </>
  );
};

export default Dashboard;
