import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import { 
  Calendar, 
  Trash2, 
  Plus, 
  X, 
  ChevronRight, 
  ArrowLeft,
  AlertTriangle,
  User,
  Clock,
  Inbox,
  CheckCircle,
  HelpCircle
} from 'lucide-react';

const TaskBoard = () => {
  const { projectId } = useParams();
  const { user } = useAuth();
  
  // States
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // New task modal states
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPriority, setNewPriority] = useState('medium');
  const [newStatus, setNewStatus] = useState('to-do');
  const [newDueDate, setNewDueDate] = useState('');
  const [newAssignedTo, setNewAssignedTo] = useState('');
  const [createLoading, setCreateLoading] = useState(false);

  // Fetch project details and tasks
  const fetchData = async () => {
    try {
      const [projectRes, tasksRes] = await Promise.all([
        api.get(`/projects/${projectId}`),
        api.get(`/tasks/project/${projectId}`)
      ]);

      setProject(projectRes.data.data.project);
      setTasks(tasksRes.data.data.tasks);
    } catch (err) {
      console.error('Error fetching task board data:', err);
      setError('Could not load task board. You may not have access.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [projectId]);

  // Create Task handler (Admin only)
  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    setCreateLoading(true);
    try {
      const res = await api.post(`/tasks/project/${projectId}`, {
        title: newTitle,
        description: newDesc,
        priority: newPriority,
        status: newStatus,
        dueDate: newDueDate || undefined,
        assignedTo: newAssignedTo || undefined
      });

      // Append to list
      setTasks([...tasks, res.data.data.task]);

      // Reset & close
      setNewTitle('');
      setNewDesc('');
      setNewPriority('medium');
      setNewStatus('to-do');
      setNewDueDate('');
      setNewAssignedTo('');
      setCreateModalOpen(false);
    } catch (err) {
      console.error('Error creating task:', err);
      alert(err.response?.data?.message || 'Could not create task');
    } finally {
      setCreateLoading(false);
    }
  };

  // Change task status (Supports Admin, and assigned members)
  const handleStatusChange = async (taskId, nextStatus) => {
    try {
      const res = await api.patch(`/tasks/${taskId}`, {
        status: nextStatus
      });

      // Update state
      setTasks(tasks.map(task => task._id === taskId ? res.data.data.task : task));
    } catch (err) {
      console.error('Error updating status:', err);
      alert(err.response?.data?.message || 'You do not have permission to update this task status');
    }
  };

  // Delete Task handler (Admin only)
  const handleDeleteTask = async (taskId) => {
    if (!confirm('Are you sure you want to delete this task? This action is permanent.')) return;

    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks(tasks.filter(task => task._id !== taskId));
    } catch (err) {
      console.error('Error deleting task:', err);
      alert(err.response?.data?.message || 'Could not delete task');
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  // Check if a task is overdue
  const isOverdue = (task) => {
    if (!task.dueDate || task.status === 'done') return false;
    return new Date(task.dueDate) < new Date();
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex flex-col justify-center items-center">
        <div className="w-10 h-10 rounded-full border-4 border-slate-200 border-t-brand-500 animate-spin"></div>
        <p className="mt-4 text-sm font-semibold text-slate-500">Loading your board...</p>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center max-w-xl mx-auto my-12">
        <AlertTriangle className="h-10 w-10 text-red-500 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-red-800">Access Denied</h3>
        <p className="text-sm text-red-600 mt-1">{error || 'Project not found.'}</p>
        <Link 
          to="/projects" 
          className="mt-4 inline-flex items-center px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-sm transition-all"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Projects
        </Link>
      </div>
    );
  }

  const isAdmin = project.admin?._id === user?.id || project.admin === user?.id;

  // Filter tasks into their respective columns
  const columns = [
    { id: 'to-do', name: 'To Do', color: 'bg-slate-500', icon: Inbox },
    { id: 'in-progress', name: 'In Progress', color: 'bg-amber-500', icon: Clock },
    { id: 'done', name: 'Done', color: 'bg-emerald-500', icon: CheckCircle }
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Upper header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0 pb-4 border-b border-slate-200">
        <div>
          <Link to="/projects" className="inline-flex items-center text-xs font-bold text-slate-500 hover:text-slate-700 mb-2 transition-all">
            <ArrowLeft className="w-3.5 h-3.5 mr-1" /> All Projects
          </Link>
          <h2 className="text-2xl font-bold text-slate-800 font-sans tracking-wide">{project.title}</h2>
          <p className="text-slate-500 text-sm mt-1">{project.description || 'No description provided.'}</p>
        </div>

        {isAdmin && (
          <button
            onClick={() => setCreateModalOpen(true)}
            className="flex items-center justify-center px-4.5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-sm transition-all shadow-md shadow-brand-500/10 hover:shadow-brand-500/20 group cursor-pointer"
          >
            <Plus className="h-4.5 w-4.5 mr-2 group-hover:rotate-90 transition-transform duration-200" />
            Add Task
          </button>
        )}
      </div>

      {/* Kanban Board Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {columns.map((col) => {
          const colTasks = tasks.filter(task => task.status === col.id);
          
          return (
            <div key={col.id} className="bg-slate-100 rounded-2xl p-4 flex flex-col min-h-[500px]">
              
              {/* Column Header */}
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-200/60">
                <div className="flex items-center space-x-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${col.color}`}></span>
                  <span className="font-bold text-slate-700 text-sm font-sans tracking-wide">{col.name}</span>
                </div>
                <span className="bg-slate-200/80 text-slate-600 text-xs font-bold px-2 py-0.5 rounded-full">
                  {colTasks.length}
                </span>
              </div>

              {/* Tasks List */}
              <div className="space-y-3.5 flex-1 overflow-y-auto max-h-[70vh]">
                {colTasks.length === 0 ? (
                  <div className="h-40 border-2 border-dashed border-slate-200 rounded-xl flex flex-col justify-center items-center text-center p-4">
                    <col.icon className="h-6 w-6 text-slate-300 mb-1" />
                    <p className="text-slate-400 text-xs font-semibold">Column is empty</p>
                  </div>
                ) : (
                  colTasks.map((task) => {
                    const isTaskAssignedToMe = task.assignedTo?._id === user?.id || task.assignedTo === user?.id;
                    const canEditStatus = isAdmin || isTaskAssignedToMe;
                    
                    return (
                      <div 
                        key={task._id}
                        className="bg-white rounded-xl p-4.5 border border-slate-200 shadow-sm hover:shadow-md hover:border-slate-300 transition-all duration-200 flex flex-col justify-between group"
                      >
                        <div>
                          {/* Tags row */}
                          <div className="flex items-center justify-between mb-2.5">
                            {/* Priority Tag */}
                            <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider ${
                              task.priority === 'high' 
                                ? 'bg-red-50 text-red-600 border border-red-100' 
                                : task.priority === 'medium'
                                ? 'bg-indigo-50 text-indigo-600 border border-indigo-100'
                                : 'bg-slate-100 text-slate-600'
                            }`}>
                              {task.priority}
                            </span>
                            
                            {/* Delete Option for Admin */}
                            {isAdmin && (
                              <button
                                onClick={() => handleDeleteTask(task._id)}
                                className="p-1 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                                title="Delete task"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>

                          <h4 className="font-bold text-slate-800 leading-tight text-sm sm:text-base">{task.title}</h4>
                          <p className="text-slate-500 text-xs leading-normal mt-2 line-clamp-3">
                            {task.description || 'No description provided.'}
                          </p>
                        </div>

                        {/* Roster & Info details */}
                        <div className="mt-4.5 pt-3 border-t border-slate-100 flex items-center justify-between">
                          
                          {/* Due Date Indicator */}
                          {task.dueDate ? (
                            <div className={`flex items-center text-[10px] font-bold ${
                              isOverdue(task) ? 'text-red-600 animate-pulse' : 'text-slate-500'
                            }`}>
                              <Calendar className="w-3.5 h-3.5 mr-1" />
                              {formatDate(task.dueDate)}
                            </div>
                          ) : (
                            <div className="w-4 h-4"></div>
                          )}

                          {/* Assignee and Status dropdown */}
                          <div className="flex items-center space-x-2">
                            {/* Dropdown status switcher */}
                            {canEditStatus ? (
                              <select
                                value={task.status}
                                onChange={(e) => handleStatusChange(task._id, e.target.value)}
                                className="text-[10px] font-bold text-slate-500 border border-slate-200 rounded-lg px-1.5 py-0.5 bg-slate-50 cursor-pointer hover:bg-slate-100 transition-all"
                              >
                                <option value="to-do">To Do</option>
                                <option value="in-progress">In Dev</option>
                                <option value="done">Done</option>
                              </select>
                            ) : (
                              <span className="text-[9px] font-bold text-slate-400 border border-slate-100 rounded-lg px-2 py-0.5 uppercase bg-slate-50 flex items-center">
                                Locked
                              </span>
                            )}

                            {/* Avatar */}
                            {task.assignedTo ? (
                              <div 
                                className="w-6 h-6 rounded-full bg-brand-500 text-white font-bold text-[10px] flex items-center justify-center shadow-inner"
                                title={`Assigned to ${task.assignedTo.name}`}
                              >
                                {task.assignedTo.name[0].toUpperCase()}
                              </div>
                            ) : (
                              <div 
                                className="w-6 h-6 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center border border-slate-200"
                                title="Unassigned task"
                              >
                                <User className="w-3.5 h-3.5" />
                              </div>
                            )}
                          </div>

                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* C) ADD TASK MODAL (ADMIN ONLY) */}
      {createModalOpen && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm transition-opacity">
          <div className="relative w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 overflow-hidden animate-slide-in">
            <button
              onClick={() => setCreateModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-800 mb-4 font-sans">Create a new Task</h3>

            <form onSubmit={handleCreateTask} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700">Task Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Wireframe User Profiles"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="mt-1.5 block w-full rounded-xl border-slate-300 py-2 px-3 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700">Description</label>
                <textarea
                  rows="3"
                  placeholder="State the task goal, outline files to edit, etc."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="mt-1.5 block w-full rounded-xl border-slate-300 py-2 px-3 text-sm resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl border-slate-300 py-2 px-3 text-sm cursor-pointer"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700">Due Date</label>
                  <input
                    type="date"
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl border-slate-300 py-2 px-3 text-sm cursor-pointer"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700">Assign To</label>
                  <select
                    value={newAssignedTo}
                    onChange={(e) => setNewAssignedTo(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl border-slate-300 py-2 px-3 text-sm cursor-pointer"
                  >
                    <option value="">Unassigned</option>
                    {project.members?.map(member => (
                      <option key={member._id} value={member._id}>{member.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700">Initial Status</label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="mt-1.5 block w-full rounded-xl border-slate-300 py-2 px-3 text-sm cursor-pointer"
                  >
                    <option value="to-do">To Do</option>
                    <option value="in-progress">In Progress</option>
                    <option value="done">Done</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-4 py-2 text-sm font-bold text-slate-600 hover:bg-slate-50 border border-slate-200 rounded-xl transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={createLoading || !newTitle.trim()}
                  className="px-4.5 py-2 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-sm transition-all shadow-md shadow-brand-500/10 cursor-pointer disabled:opacity-50"
                >
                  {createLoading ? 'Adding...' : 'Add Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default TaskBoard;
