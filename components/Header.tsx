
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../hooks/useAppContext';
import { ROLE_NAMES } from '../constants';
import { StethoscopeIcon, UserIcon } from './icons';

const Header: React.FC = () => {
  const { state, dispatch } = useAppContext();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch({ type: 'LOGOUT' });
    navigate('/');
  };

  return (
    <header className="bg-white shadow-md">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <StethoscopeIcon className="h-8 w-8 text-primary" />
            <h1 className="ml-2 text-2xl font-bold text-gray-800">ClinicSys</h1>
          </div>
          {state.currentUser && (
            <div className="flex items-center space-x-4">
              <div className="flex items-center">
                <UserIcon className="h-5 w-5 text-gray-500 mr-2"/>
                <div>
                  <div className="font-semibold">{state.currentUser.name}</div>
                  <div className="text-sm text-gray-500">{ROLE_NAMES[state.currentUser.role]}</div>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-sm font-medium text-white bg-red-500 rounded-md hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition duration-150"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
