import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  Users, 
  TrendingUp, 
  Calendar,
  Layers,
  ArrowRight
} from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await api.get('/dashboard');
        setStats(res.data.data);
      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
        setError('Could not load dashboard statistics. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex flex-col justify-center items-center">
        <div className="w-10 h-10 rounded-full border-4 border-slate-200 border-t-brand-500 animate-spin"></div>
        <p className="mt-4 text-sm font-semibold text-slate-500">Aggregating workspace metrics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center max-w-xl mx-auto my-12">
        <AlertTriangle className="h-10 w-10 text-red-500 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-red-800">Connection Error</h3>
        <p className="text-sm text-red-600 mt-1">{error}</p>
        <button 
          onClick={() => window.location.reload()} 
          className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-sm transition-all cursor-pointer"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const { totalTasks, statusCounts, overdueCount, overdueTasks, workload } = stats;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-brand-900 to-indigo-900 text-white p-6 md:p-8 shadow-xl">
        <div className="absolute -top-24 -right-24 w-80 h-80 bg-brand-500/10 rounded-full blur-3xl"></div>
        <div className="relative z-10 max-w-2xl">
          <h2 className="text-xl md:text-2xl font-bold font-sans">Workspace Overview</h2>
          <p className="mt-2 text-slate-300 text-sm md:text-base leading-relaxed">
            Welcome back! Here is a summary of active projects and workload distributions. Assign tasks, track progress columns, and hit your milestones together.
          </p>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Total Tasks */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center justify-between hover:shadow-md transition-all duration-200 group">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Tasks</p>
            <h3 className="text-3xl font-extrabold text-slate-800 mt-2 font-sans">{totalTasks}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-brand-500 group-hover:text-white transition-colors duration-200">
            <Layers className="h-6 w-6" />
          </div>
        </div>

        {/* Card 2: To Do */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center justify-between hover:shadow-md transition-all duration-200 group">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">To Do</p>
            <h3 className="text-3xl font-extrabold text-slate-800 mt-2 font-sans">{statusCounts['to-do']}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-slate-800 group-hover:text-white transition-colors duration-200">
            <Clock className="h-6 w-6" />
          </div>
        </div>

        {/* Card 3: In Progress */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center justify-between hover:shadow-md transition-all duration-200 group">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">In Progress</p>
            <h3 className="text-3xl font-extrabold text-slate-800 mt-2 font-sans">{statusCounts['in-progress']}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-amber-500 group-hover:text-white transition-colors duration-200">
            <TrendingUp className="h-6 w-6" />
          </div>
        </div>

        {/* Card 4: Completed */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center justify-between hover:shadow-md transition-all duration-200 group">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Done</p>
            <h3 className="text-3xl font-extrabold text-slate-800 mt-2 font-sans">{statusCounts['done']}</h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-500 group-hover:bg-emerald-500 group-hover:text-white transition-colors duration-200">
            <CheckCircle className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Main dashboard contents section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Columns: Overdue Tasks Alert Tracker */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="px-6 py-5 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <AlertTriangle className={`h-5 w-5 ${overdueCount > 0 ? 'text-red-500 animate-pulse' : 'text-slate-400'}`} />
              <h3 className="font-bold text-slate-800 font-sans">Critical Overdue Tasks</h3>
            </div>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${overdueCount > 0 ? 'bg-red-100 text-red-800' : 'bg-slate-100 text-slate-600'}`}>
              {overdueCount} Pending
            </span>
          </div>

          <div className="p-6 flex-1">
            {overdueTasks.length === 0 ? (
              <div className="h-full flex flex-col justify-center items-center text-center py-8">
                <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-500 mb-3">
                  <CheckCircle className="h-6 w-6" />
                </div>
                <h4 className="font-bold text-slate-800">Everything on track!</h4>
                <p className="text-slate-400 text-sm mt-1 max-w-xs">There are no overdue tasks in your projects. Keep up the high efficiency!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {overdueTasks.map((task) => (
                  <div 
                    key={task._id}
                    className="p-4 rounded-xl border border-red-100 bg-red-50/30 flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-3 sm:space-y-0"
                  >
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm sm:text-base leading-tight">{task.title}</h4>
                      <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-1.5 text-xs text-slate-500">
                        <span className="flex items-center font-medium text-indigo-600">
                          <Layers className="h-3.5 w-3.5 mr-1" />
                          Project: {task.project?.title}
                        </span>
                        <span className="flex items-center font-medium text-red-600">
                          <Calendar className="h-3.5 w-3.5 mr-1" />
                          Due: {formatDate(task.dueDate)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end space-x-3">
                      {task.assignedTo ? (
                        <div className="flex items-center space-x-1.5 bg-white border border-slate-200 rounded-full px-2.5 py-1 text-xs font-semibold text-slate-600 shadow-sm">
                          <div className="w-4 h-4 rounded-full bg-brand-500 text-white text-[10px] font-bold flex items-center justify-center">
                            {task.assignedTo.name[0].toUpperCase()}
                          </div>
                          <span className="truncate max-w-[80px]">{task.assignedTo.name}</span>
                        </div>
                      ) : (
                        <span className="text-xs bg-slate-100 text-slate-500 font-medium px-2 py-0.5 rounded-full">Unassigned</span>
                      )}
                      
                      <Link 
                        to={`/projects/${task.project?._id}/tasks`}
                        className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center hover:translate-x-0.5 transition-all"
                      >
                        Board <ArrowRight className="h-3.5 w-3.5 ml-0.5" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Column: Team Workload Analysis */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="px-6 py-5 border-b border-slate-100 bg-slate-50 flex items-center space-x-2">
            <Users className="h-5 w-5 text-slate-400" />
            <h3 className="font-bold text-slate-800 font-sans">Active Team Workload</h3>
          </div>

          <div className="p-6 flex-1">
            {workload.length === 0 ? (
              <div className="h-full flex flex-col justify-center items-center text-center py-8">
                <Users className="h-8 w-8 text-slate-300 mb-2" />
                <h4 className="font-bold text-slate-700">No member tasks</h4>
                <p className="text-slate-400 text-sm mt-1 max-w-xs">There are no tasks assigned to project members currently.</p>
              </div>
            ) : (
              <div className="space-y-5">
                {workload.map((member) => {
                  // Calculate percentage relative to totalTasks (cap or represent nicely)
                  const percentage = totalTasks > 0 ? Math.min(100, Math.round((member.count / totalTasks) * 100)) : 0;
                  
                  return (
                    <div key={member._id} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs sm:text-sm font-semibold">
                        <span className="text-slate-700 truncate pr-2">{member.name}</span>
                        <span className="text-slate-500 flex-shrink-0">{member.count} Tasks ({percentage}%)</span>
                      </div>
                      
                      {/* Premium Custom Progress Bar Track */}
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-100 shadow-inner">
                        <div 
                          className="h-full bg-gradient-to-r from-brand-500 to-indigo-500 rounded-full transition-all duration-500" 
                          style={{ width: `${percentage}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
