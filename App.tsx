
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import Dashboard from './pages/Dashboard';
import { useAppContext } from './hooks/useAppContext';

const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { state } = useAppContext();
  return state.isAuthenticated ? <>{children}</> : <Navigate to="/" />;
};

const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { state } = useAppContext();
    return !state.isAuthenticated ? <>{children}</> : <Navigate to="/dashboard" />;
};


const AppRoutes: React.FC = () => {
    return (
        <Routes>
            <Route path="/" element={<PublicRoute><LoginPage /></PublicRoute>} />
            <Route path="/signup" element={<PublicRoute><SignupPage /></PublicRoute>} />
            <Route 
                path="/dashboard" 
                element={
                    <PrivateRoute>
                        <Dashboard />
                    </PrivateRoute>
                } 
            />
            <Route path="*" element={<Navigate to="/" />} />
        </Routes>
    );
};

function App() {
  return (
    <AppProvider>
        <HashRouter>
            <div className="min-h-screen bg-gray-100 text-gray-800">
                <AppRoutes />
            </div>
        </HashRouter>
    </AppProvider>
  );
}

export default App;
