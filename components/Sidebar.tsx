
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, CheckSquare, Trophy, LogOut, Users, BarChart3, Code, ShieldCheck, UserCog, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Sidebar: React.FC<{ isOpen: boolean; toggle: () => void }> = ({ isOpen, toggle }) => {
  const { user, logout } = useAuth();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path 
    ? "bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400" 
    : "text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800";

  const memberLinks = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/tasks', icon: CheckSquare, label: 'My Tasks' },
    { path: '/codechef', icon: Code, label: 'CodeChef' },
    { path: '/profile', icon: User, label: 'My Profile' },
  ];

  const adminLinks = [
    { path: '/admin', icon: BarChart3, label: 'Admin Dashboard' },
    { path: '/admin/members', icon: Users, label: 'Members' },
    { path: '/admin/approvals', icon: ShieldCheck, label: 'Approvals' },
    { path: '/admin/profile', icon: UserCog, label: 'Profile Settings' },
  ];

  const links = user?.role === 'ADMIN' ? adminLinks : memberLinks;

  return (
    <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 transform transition-transform duration-200 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0`}>
      <div className="flex flex-col h-full">
        <div className="h-16 flex items-center px-6 border-b border-slate-200 dark:border-slate-800">
          <Trophy className="w-8 h-8 text-primary-600 mr-2" />
          <span className="text-xl font-bold text-slate-900 dark:text-white">SDC Club</span>
        </div>

        <div className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {links.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors ${isActive(link.path)}`}
            >
              <link.icon className="w-5 h-5 mr-3" />
              {link.label}
            </Link>
          ))}
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center mb-4 px-2">
            <img 
              src={user?.avatar || "https://picsum.photos/200"} 
              alt="User" 
              className="w-10 h-10 rounded-full mr-3 object-cover"
            />
            <div className="overflow-hidden">
              <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{user?.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{user?.role.toLowerCase()}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center w-full px-4 py-2 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
          >
            <LogOut className="w-5 h-5 mr-3" />
            Sign Out
          </button>
        </div>
      </div>
    </aside>
  );
};
