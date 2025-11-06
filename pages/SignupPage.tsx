
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppContext } from '../hooks/useAppContext';
import { StethoscopeIcon } from '../components/icons';
import { UserRole } from '../types';
import { DOCTOR_SPECIALTIES } from '../constants';
import { api } from '../services/api';

const SignupPage: React.FC = () => {
    const { dispatch } = useAppContext();
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: UserRole.Patient,
        dob: '',
        specialty: ''
    });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        if (!formData.email || !formData.password || !formData.name) {
            setError('Please fill in all required fields.');
            return;
        }
        if (formData.role === UserRole.Patient && !formData.dob) {
            setError('Please provide your date of birth.');
            return;
        }
        if (formData.role === UserRole.Doctor && !formData.specialty) {
            setError('Please select a specialty.');
            return;
        }
        setLoading(true);
        try {
            const userData = { ...formData };
            if(userData.role !== UserRole.Doctor) delete userData.specialty;
            if(userData.role !== UserRole.Patient) delete userData.dob;

            const data = await api.signup(userData);
            dispatch({ type: 'LOGIN_SUCCESS', payload: data });
            navigate('/dashboard');
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="max-w-md w-full bg-white p-8 rounded-xl shadow-lg">
                <div className="flex flex-col items-center mb-6">
                    <StethoscopeIcon className="h-12 w-12 text-primary mb-2" />
                    <h2 className="text-3xl font-bold text-gray-800">Create Account</h2>
                    <p className="text-gray-500 mt-1">Join ClinicSys today</p>
                </div>
                <form onSubmit={handleSignup} className="space-y-4">
                    <input type="text" name="name" placeholder="Full Name" onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary focus:border-primary"/>
                    <input type="email" name="email" placeholder="Email Address" onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary focus:border-primary"/>
                    <input type="password" name="password" placeholder="Password" onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary focus:border-primary"/>
                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">I am a...</label>
                        <select name="role" value={formData.role} onChange={handleChange} className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary focus:border-primary">
                            <option value={UserRole.Patient}>Patient</option>
                            <option value={UserRole.Doctor}>Doctor</option>
                            <option value={UserRole.Staff}>Clinic Staff</option>
                        </select>
                    </div>

                    {formData.role === UserRole.Patient && (
                        <input type="date" name="dob" placeholder="Date of Birth" onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary focus:border-primary"/>
                    )}

                    {formData.role === UserRole.Doctor && (
                         <select name="specialty" value={formData.specialty} onChange={handleChange} required className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-primary focus:border-primary">
                            <option value="">-- Select Specialty --</option>
                            {DOCTOR_SPECIALTIES.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    )}
                    
                    {error && <p className="text-red-500 text-sm">{error}</p>}

                    <button type="submit" disabled={loading} className="w-full bg-primary text-white py-2 px-4 rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 disabled:bg-gray-400 transition duration-150">
                        {loading ? 'Signing up...' : 'Sign Up'}
                    </button>
                    <p className="text-center text-sm text-gray-600">
                        Already have an account? <Link to="/" className="font-medium text-primary hover:underline">Log in</Link>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default SignupPage;
