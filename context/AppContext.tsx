
import React, { createContext, useReducer, Dispatch, useEffect } from 'react';
import { User, Doctor, Patient, Room, Appointment, CaseNote, AppointmentStatus } from '../types';
import { TOTAL_ROOMS } from '../constants';

interface AppState {
  currentUser: User | null;
  isAuthenticated: boolean;
  doctors: Doctor[];
  patients: Patient[];
  rooms: Room[];
  appointments: Appointment[];
  caseNotes: CaseNote[];
  loading: boolean;
  error: string | null;
}

export type Action =
  | { type: 'LOGIN_REQUEST' }
  | { type: 'LOGIN_SUCCESS'; payload: { user: User, token: string } }
  | { type: 'LOGIN_FAILURE'; payload: string }
  | { type: 'LOGOUT' }
  | { type: 'FETCH_DATA_REQUEST' }
  | { type: 'FETCH_DATA_SUCCESS'; payload: { appointments: Appointment[], doctors: Doctor[], patients: Patient[], caseNotes: CaseNote[] } }
  | { type: 'FETCH_DATA_FAILURE'; payload: string }
  | { type: 'BOOK_APPOINTMENT'; payload: Appointment }
  | { type: 'UPDATE_APPOINTMENT_STATUS'; payload: { appointmentId: string; status: AppointmentStatus } }
  | { type: 'ADD_CASE_NOTE'; payload: { appointmentId: string; note: CaseNote } };


const initialState: AppState = {
  currentUser: null,
  isAuthenticated: false,
  doctors: [],
  patients: [],
  rooms: Array.from({ length: TOTAL_ROOMS }, (_, i) => ({ id: i + 1, name: `Room ${i + 1}` })),
  appointments: [],
  caseNotes: [],
  loading: false,
  error: null,
};

const appReducer = (state: AppState, action: Action): AppState => {
  switch (action.type) {
    case 'LOGIN_REQUEST':
    case 'FETCH_DATA_REQUEST':
      return { ...state, loading: true, error: null };
    
    case 'LOGIN_SUCCESS':
      const userWithToken = { ...action.payload.user, token: action.payload.token };
      localStorage.setItem('currentUser', JSON.stringify(userWithToken));
      return { ...state, loading: false, isAuthenticated: true, currentUser: userWithToken };

    case 'LOGIN_FAILURE':
    case 'FETCH_DATA_FAILURE':
      return { ...state, loading: false, error: action.payload };

    case 'LOGOUT':
      localStorage.removeItem('currentUser');
      return { ...initialState, rooms: state.rooms };

    case 'FETCH_DATA_SUCCESS':
        return {
            ...state,
            loading: false,
            appointments: action.payload.appointments,
            doctors: action.payload.doctors,
            patients: action.payload.patients,
            caseNotes: action.payload.caseNotes,
        };
    
    case 'BOOK_APPOINTMENT':
      return {
        ...state,
        appointments: [...state.appointments, action.payload],
      };

    case 'UPDATE_APPOINTMENT_STATUS': {
      const { appointmentId, status } = action.payload;
      return {
        ...state,
        appointments: state.appointments.map(appt =>
          appt.id === appointmentId ? { ...appt, status } : appt
        ),
      };
    }
    
    case 'ADD_CASE_NOTE': {
      const { appointmentId, note } = action.payload;
      return {
          ...state,
          caseNotes: [...state.caseNotes, note],
          appointments: state.appointments.map(appt =>
              appt.id === appointmentId ? { ...appt, caseNoteId: note.id, status: AppointmentStatus.Completed } : appt
          )
      };
    }
    default:
      return state;
  }
};

export const AppContext = createContext<{
  state: AppState;
  dispatch: Dispatch<Action>;
}>({
  state: initialState,
  dispatch: () => null,
});

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      const user: User = JSON.parse(storedUser);
      dispatch({ type: 'LOGIN_SUCCESS', payload: { user, token: user.token! } });
    }
  }, []);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};
