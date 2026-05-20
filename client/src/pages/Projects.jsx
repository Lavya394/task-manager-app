import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';
import { 
  Folder, 
  Plus, 
  Users, 
  Trash2, 
  UserPlus, 
  X, 
  ShieldAlert,
  ArrowRight,
  ClipboardList
} from 'lucide-react';

const Projects = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Modals / Actions states
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [createLoading, setCreateLoading] = useState(false);

  const [membersModalOpen, setMembersModalOpen] = useState(false);
  const [activeProject, setActiveProject] = useState(null);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteLoading, setInviteLoading] = useState(false);
  const [membersError, setMembersError] = useState('');

  // Fetch projects list
  const fetchProjects = async () => {
    try {
      const res = await api.get('/projects');
      setProjects(res.data.data.projects);
    } catch (err) {
      console.error('Error fetching projects:', err);
      setError('Could not load projects. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  // Create Project handler
  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    setCreateLoading(true);
    try {
      const res = await api.post('/projects', {
        title: newTitle,
        description: newDesc
      });
      
      // Update list
      setProjects([res.data.data.project, ...projects]);
      
      // Reset & close
      setNewTitle('');
      setNewDesc('');
      setCreateModalOpen(false);
    } catch (err) {
      console.error('Error creating project:', err);
      alert(err.response?.data?.message || 'Could not create project');
    } finally {
      setCreateLoading(false);
    }
  };

  // Open Manage Members modal
  const openMembersModal = (project) => {
    setActiveProject(project);
    setInviteEmail('');
    setMembersError('');
    setMembersModalOpen(true);
  };

  // Invite member handler
  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!inviteEmail.trim() || !activeProject) return;

    setInviteLoading(true);
    setMembersError('');
    try {
      const res = await api.post(`/projects/${activeProject._id}/members`, {
        email: inviteEmail
      });

      // Update active project state with new members
      const updatedProject = res.data.data.project;
      setActiveProject(updatedProject);

      // Also update inside the main projects list
      setProjects(projects.map(p => p._id === updatedProject._id ? updatedProject : p));

      setInviteEmail('');
    } catch (err) {
      console.error('Error adding member:', err);
      setMembersError(err.response?.data?.message || 'Could not find or add user');
    } finally {
      setInviteLoading(false);
    }
  };

  // Evict member handler
  const handleRemoveMember = async (memberId) => {
    if (!activeProject) return;
    if (!confirm('Are you sure you want to remove this member from the project?')) return;

    try {
      const res = await api.delete(`/projects/${activeProject._id}/members/${memberId}`);
      
      const updatedProject = res.data.data.project;
      setActiveProject(updatedProject);

      setProjects(projects.map(p => p._id === updatedProject._id ? updatedProject : p));
    } catch (err) {
      console.error('Error removing member:', err);
      alert(err.response?.data?.message || 'Could not remove member');
    }
  };

  if (loading) {
    return (
      <div className="h-[60vh] flex flex-col justify-center items-center">
        <div className="w-10 h-10 rounded-full border-4 border-slate-200 border-t-brand-500 animate-spin"></div>
        <p className="mt-4 text-sm font-semibold text-slate-500">Loading your project list...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Upper header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-2xl font-bold text-slate-800 font-sans tracking-wide">Project Workspace</h2>
          <p className="text-slate-500 text-sm mt-1">Create projects, manage team members, and access Kanban boards.</p>
        </div>

        <button
          onClick={() => setCreateModalOpen(true)}
          className="flex items-center justify-center px-4.5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-sm transition-all shadow-md shadow-brand-500/10 hover:shadow-brand-500/20 group cursor-pointer"
        >
          <Plus className="h-4.5 w-4.5 mr-2 group-hover:rotate-90 transition-transform duration-200" />
          New Project
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm font-medium">
          {error}
        </div>
      )}

      {/* Projects Grid */}
      {projects.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-12 text-center max-w-xl mx-auto mt-8">
          <Folder className="h-14 w-14 text-slate-300 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-700">No active projects</h3>
          <p className="text-slate-400 text-sm mt-1">Get started by creating your first project workspace. Once created, you can invite team members by email.</p>
          <button
            onClick={() => setCreateModalOpen(true)}
            className="mt-5 px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-sm cursor-pointer transition-all shadow-md"
          >
            Create First Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => {
            const isAdmin = project.admin?._id?.toString() === user?.id?.toString() || project.admin === user?.id;
            
            return (
              <div 
                key={project._id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between hover:shadow-md hover:border-slate-300 transition-all duration-200 overflow-hidden relative group"
              >
                {/* Visual side accent border */}
                <div className={`absolute left-0 top-0 bottom-0 w-1 ${isAdmin ? 'bg-brand-600' : 'bg-slate-400'}`}></div>
                
                <div className="p-6">
                  {/* Top tags */}
                  <div className="flex items-center justify-between mb-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase ${
                      isAdmin ? 'bg-brand-100 text-brand-800' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {isAdmin ? 'Project Admin' : 'Member'}
                    </span>
                    <span className="text-xs text-slate-400 font-medium flex items-center">
                      <Users className="w-3.5 h-3.5 mr-1" />
                      {project.members?.length || 1} members
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-800 leading-tight group-hover:text-brand-600 transition-colors">{project.title}</h3>
                  <p className="text-slate-500 text-sm mt-2 line-clamp-3 leading-relaxed min-h-[60px]">
                    {project.description || 'No description provided for this project.'}
                  </p>
                </div>

                {/* Actions footer */}
                <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                  <button
                    onClick={() => openMembersModal(project)}
                    className="flex items-center text-xs font-bold text-slate-600 hover:text-slate-800 transition-colors cursor-pointer"
                  >
                    <Users className="w-4 h-4 mr-1.5 text-slate-400" />
                    Manage Team
                  </button>

                  <Link
                    to={`/projects/${project._id}/tasks`}
                    className="flex items-center text-xs font-bold text-brand-600 hover:text-brand-700 transition-colors"
                  >
                    <ClipboardList className="w-4 h-4 mr-1.5 text-brand-500" />
                    Task Board
                    <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* A) NEW PROJECT CREATION MODAL */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm transition-opacity">
          <div className="relative w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 overflow-hidden animate-slide-in">
            <button
              onClick={() => setCreateModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            <h3 className="text-lg font-bold text-slate-800 mb-4 font-sans">Create a new Project Workspace</h3>
            
            <form onSubmit={handleCreateProject} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700">Project Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Website Redesign Q3"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="mt-1.5 block w-full rounded-xl border-slate-300 py-2.5 px-3.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700">Description</label>
                <textarea
                  rows="3"
                  placeholder="Summarize objectives, requirements, or core targets."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="mt-1.5 block w-full rounded-xl border-slate-300 py-2.5 px-3.5 text-sm resize-none"
                />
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
                  {createLoading ? 'Creating...' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* B) MANAGE MEMBERS MODAL */}
      {membersModalOpen && activeProject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm transition-opacity">
          <div className="relative w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-slide-in">
            {/* Header */}
            <div className="px-6 py-5 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-800 truncate font-sans pr-4">{activeProject.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">Manage users and invite members by email</p>
              </div>
              <button
                onClick={() => setMembersModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              
              {/* If Creator/Admin: Invite Member Form */}
              {activeProject.admin?._id?.toString() === user?.id?.toString() || activeProject.admin === user?.id ? (
                <div className="space-y-3 bg-slate-50/50 border border-slate-100 rounded-xl p-4">
                  <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider flex items-center">
                    <UserPlus className="w-3.5 h-3.5 mr-1 text-slate-400" />
                    Invite Team Member
                  </h4>
                  
                  <form onSubmit={handleAddMember} className="flex gap-2">
                    <input
                      type="email"
                      required
                      placeholder="e.g. member@company.com"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      className="flex-1 block rounded-xl border-slate-300 py-2 px-3 text-sm bg-white"
                    />
                    <button
                      type="submit"
                      disabled={inviteLoading || !inviteEmail.trim()}
                      className="px-4 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-sm transition-all shadow-md shadow-brand-500/10 cursor-pointer flex items-center disabled:opacity-50"
                    >
                      {inviteLoading ? 'Inviting...' : 'Add'}
                    </button>
                  </form>

                  {membersError && (
                    <p className="text-xs font-semibold text-red-500 flex items-center bg-red-50 border border-red-100 rounded-lg p-2 mt-2">
                      <ShieldAlert className="w-3.5 h-3.5 mr-1" />
                      {membersError}
                    </p>
                  )}
                </div>
              ) : (
                <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex items-start space-x-2 text-slate-500 text-xs">
                  <ShieldAlert className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
                  <span className="leading-normal font-semibold">Only the designated Project Admin can add or remove members. You can view the team roster below.</span>
                </div>
              )}

              {/* Members roster */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">Project Roster</h4>
                
                <div className="divide-y divide-slate-100 max-h-[250px] overflow-y-auto pr-1">
                  {activeProject.members?.map((member) => {
                    const isMemberAdmin = activeProject.admin?._id === member._id || activeProject.admin === member._id;
                    const canDelete = (activeProject.admin?._id === user?.id || activeProject.admin === user?.id) && !isMemberAdmin;
                    
                    return (
                      <div key={member._id} className="py-2.5 flex items-center justify-between">
                        <div className="flex items-center min-w-0 pr-2">
                          <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 text-slate-600 font-bold text-xs flex items-center justify-center flex-shrink-0">
                            {member.name[0].toUpperCase()}
                          </div>
                          <div className="ml-3 min-w-0">
                            <p className="text-sm font-semibold text-slate-700 truncate">{member.name}</p>
                            <p className="text-xs text-slate-400 truncate">{member.email}</p>
                          </div>
                        </div>

                        {isMemberAdmin ? (
                          <span className="px-2 py-0.5 bg-brand-50 border border-brand-100 text-[10px] font-bold text-brand-600 rounded-full uppercase">Owner</span>
                        ) : canDelete ? (
                          <button
                            onClick={() => handleRemoveMember(member._id)}
                            className="p-1 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-all cursor-pointer"
                            title="Remove from project"
                          >
                            <Trash2 className="w-4.5 h-4.5" />
                          </button>
                        ) : (
                          <span className="px-2 py-0.5 bg-slate-50 border border-slate-200 text-[10px] font-bold text-slate-500 rounded-full uppercase">Member</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setMembersModalOpen(false)}
                className="px-4.5 py-2 text-sm font-bold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-all cursor-pointer"
              >
                Close Portal
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default Projects;
