import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

// Protected Route Guard
export const ProtectedRoute = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center">
        <div className="relative">
          <div className="w-12 h-12 rounded-full border-4 border-slate-200 border-t-brand-500 animate-spin"></div>
          <div className="absolute inset-0 m-auto w-3 h-3 bg-brand-500 rounded-full animate-ping"></div>
        </div>
        <p className="mt-4 text-sm font-medium text-slate-500">Validating credentials...</p>
      </div>
    );
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />;
};

// Public Route Guard (Redirects away from Login/Register if already authenticated)
export const PublicRoute = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center">
        <div className="relative">
          <div className="w-12 h-12 rounded-full border-4 border-slate-200 border-t-brand-500 animate-spin"></div>
        </div>
      </div>
    );
  }

  return !user ? <Outlet /> : <Navigate to="/" replace />;
};
