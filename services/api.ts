
import { User } from '../types';

const API_BASE_URL = '/api'; // Using a relative URL for proxying in development

const getAuthHeaders = () => {
    const userString = localStorage.getItem('currentUser');
    if (userString) {
        const user: User = JSON.parse(userString);
        if (user && user.token) {
            return {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${user.token}`
            };
        }
    }
    return { 'Content-Type': 'application/json' };
};


const handleResponse = async (response: Response) => {
    if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Something went wrong');
    }
    return response.json();
};

export const api = {
    login: async (credentials: { email: string, password: string }) => {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(credentials),
        });
        return handleResponse(response);
    },

    signup: async (userData: Partial<User>) => {
        const response = await fetch(`${API_BASE_URL}/auth/signup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData),
        });
        return handleResponse(response);
    },

    fetchDashboardData: async () => {
        const response = await fetch(`${API_BASE_URL}/dashboard`, {
            headers: getAuthHeaders(),
        });
        return handleResponse(response);
    },

    bookAppointment: async (appointmentData: any) => {
        const response = await fetch(`${API_BASE_URL}/appointments`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(appointmentData),
        });
        return handleResponse(response);
    },

    updateAppointmentStatus: async (appointmentId: string, status: string) => {
        const response = await fetch(`${API_BASE_URL}/appointments/${appointmentId}/status`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify({ status }),
        });
        return handleResponse(response);
    },

    addCaseNote: async (noteData: any) => {
         const response = await fetch(`${API_BASE_URL}/casenotes`, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(noteData),
        });
        return handleResponse(response);
    },
};
