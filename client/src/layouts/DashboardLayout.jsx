import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { 
  LayoutDashboard, 
  FolderKanban, 
  LogOut, 
  Menu, 
  X, 
  User, 
  Bell 
} from 'lucide-react';

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Sidebar navigation links
  const navigation = [
    { name: 'Dashboard', to: '/', icon: LayoutDashboard },
    { name: 'Projects', to: '/projects', icon: FolderKanban },
  ];

  // Helper to format breadcrumbs based on pathname
  const getBreadcrumbs = () => {
    const path = location.pathname;
    if (path === '/') return 'Dashboard';
    if (path.startsWith('/projects')) {
      if (path.includes('/tasks')) return 'Project Task Board';
      return 'Projects';
    }
    return 'Ethara';
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <div className="h-screen bg-slate-50 flex overflow-hidden">
      {/* 1) Static Sidebar for Desktop */}
      <div className="hidden md:flex md:flex-shrink-0">
        <div className="flex flex-col w-64 bg-slate-900 border-r border-slate-800 shadow-xl">
          <div className="h-16 flex items-center px-6 space-x-2 border-b border-slate-800">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center">
              <span className="text-white font-extrabold text-md">E</span>
            </div>
            <span className="text-lg font-bold text-white font-sans">Ethara</span>
          </div>

          <div className="flex-1 flex flex-col justify-between pt-5 pb-4 overflow-y-auto">
            <nav className="flex-1 px-4 space-y-1.5 bg-slate-900">
              {navigation.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.to}
                  className={({ isActive }) =>
                    `group flex items-center px-4 py-2.5 text-sm font-medium rounded-xl transition-all duration-200 ${
                      isActive
                        ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/20'
                        : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                    }`
                  }
                >
                  <item.icon className="mr-3 h-5 w-5 flex-shrink-0" />
                  {item.name}
                </NavLink>
              ))}
            </nav>

            {/* Desktop User Info & Logout footer */}
            <div className="px-4 border-t border-slate-800 pt-4">
              <div className="flex items-center px-4 py-2 mb-2">
                <div className="w-9 h-9 rounded-full bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 font-bold text-sm">
                  {getInitials(user?.name)}
                </div>
                <div className="ml-3 overflow-hidden">
                  <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
                  <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="w-full flex items-center px-4 py-2.5 text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-xl transition-all duration-200"
              >
                <LogOut className="mr-3 h-5 w-5 flex-shrink-0" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2) Mobile Sidebar Overlay Overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 flex z-40 md:hidden bg-slate-900/50 backdrop-blur-sm transition-opacity duration-300">
          <div className="relative flex-1 flex flex-col max-w-xs w-full bg-slate-900 border-r border-slate-800 shadow-2xl animate-slide-in">
            <div className="absolute top-0 right-0 -mr-12 pt-2">
              <button
                type="button"
                className="ml-1 flex items-center justify-center h-10 w-10 rounded-full focus:outline-none focus:ring-2 focus:ring-white"
                onClick={() => setMobileMenuOpen(false)}
              >
                <X className="h-6 w-6 text-white" />
              </button>
            </div>

            <div className="h-16 flex items-center px-6 space-x-2 border-b border-slate-800">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center">
                <span className="text-white font-extrabold text-md">E</span>
              </div>
              <span className="text-lg font-bold text-white">Ethara</span>
            </div>

            <div className="flex-1 flex flex-col justify-between pt-5 pb-4 overflow-y-auto">
              <nav className="px-4 space-y-1.5">
                {navigation.map((item) => (
                  <NavLink
                    key={item.name}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `group flex items-center px-4 py-2.5 text-sm font-medium rounded-xl transition-all duration-200 ${
                        isActive
                          ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/20'
                          : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                      }`
                    }
                  >
                    <item.icon className="mr-3 h-5 w-5 flex-shrink-0" />
                    {item.name}
                  </NavLink>
                ))}
              </nav>

              <div className="px-4 border-t border-slate-800 pt-4">
                <div className="flex items-center px-4 py-2 mb-2">
                  <div className="w-9 h-9 rounded-full bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400 font-bold text-sm">
                    {getInitials(user?.name)}
                  </div>
                  <div className="ml-3 overflow-hidden">
                    <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
                    <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                  </div>
                </div>

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center px-4 py-2.5 text-sm font-medium text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-xl transition-all duration-200"
                >
                  <LogOut className="mr-3 h-5 w-5 flex-shrink-0" />
                  Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3) Main Content Panel */}
      <div className="flex flex-col w-0 flex-1 overflow-hidden">
        {/* Sticky Header Navbar */}
        <header className="relative z-10 flex-shrink-0 flex h-16 bg-white border-b border-slate-200 shadow-sm">
          <button
            type="button"
            className="px-4 border-r border-slate-200 text-slate-500 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-brand-500 md:hidden"
            onClick={() => setMobileMenuOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </button>

          <div className="flex-1 px-4 md:px-8 flex justify-between">
            <div className="flex-1 flex items-center">
              <h1 className="text-lg font-bold text-slate-800 font-sans tracking-wide">
                {getBreadcrumbs()}
              </h1>
            </div>

            <div className="ml-4 flex items-center md:ml-6 space-x-4">
              {/* Notification icon placeholder for high-fidelity look */}
              <button
                type="button"
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-500 hover:bg-slate-100 transition-all duration-200"
              >
                <Bell className="h-5 w-5" />
              </button>

              {/* Top Bar User Pill */}
              <div className="flex items-center space-x-2 border-l border-slate-200 pl-4">
                <div className="w-8 h-8 rounded-full bg-brand-500 flex items-center justify-center text-white font-bold text-xs shadow-sm">
                  {getInitials(user?.name)}
                </div>
                <span className="hidden sm:inline-block text-sm font-medium text-slate-700">
                  {user?.name?.split(' ')[0]}
                </span>
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Router Outlet Container */}
        <main className="flex-1 relative overflow-y-auto focus:outline-none bg-slate-50">
          <div className="py-6 md:py-8 px-4 sm:px-6 md:px-8 max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
