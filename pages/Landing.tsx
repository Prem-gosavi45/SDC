import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Users, ArrowRight, Trophy } from 'lucide-react';

export const Landing: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
           <div className="inline-flex items-center justify-center p-4 bg-primary-100 dark:bg-primary-900/30 rounded-full mb-6">
             <Trophy className="w-10 h-10 text-primary-600 dark:text-primary-400" />
           </div>
           <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4">
             Solution Developer's Club
           </h1>
           <p className="text-xl text-slate-500 dark:text-slate-400">
             Member Activity & Performance Management System
           </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto">
          {/* Admin Card */}
          <button 
            onClick={() => navigate('/login/admin')}
            className="group relative bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 hover:shadow-xl hover:border-primary-500 dark:hover:border-primary-500 transition-all duration-300 text-left"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-indigo-600 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 rounded-t-2xl"></div>
            <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <ShieldCheck className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
              Login as Admin
            </h3>
            <p className="text-slate-500 dark:text-slate-400 mb-6 text-sm">
              Manage members, approve tasks, and view club analytics.
            </p>
            <div className="flex items-center text-blue-600 dark:text-blue-400 font-medium text-sm">
              Access Dashboard <ArrowRight className="w-4 h-4 ml-2 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </button>

          {/* Member Card */}
          <button 
            onClick={() => navigate('/login/member')}
            className="group relative bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 hover:shadow-xl hover:border-emerald-500 dark:hover:border-emerald-500 transition-all duration-300 text-left"
          >
             <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-teal-600 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 rounded-t-2xl"></div>
            <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <Users className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
              Login as Member
            </h3>
            <p className="text-slate-500 dark:text-slate-400 mb-6 text-sm">
              Track attendance, submit daily tasks, and check your progress.
            </p>
            <div className="flex items-center text-emerald-600 dark:text-emerald-400 font-medium text-sm">
              Access Portal <ArrowRight className="w-4 h-4 ml-2 transform group-hover:translate-x-1 transition-transform" />
            </div>
          </button>
        </div>
        
        <div className="mt-12 text-center">
          <p className="text-xs text-slate-400">
            © {new Date().getFullYear()} Solution Developer's Club. Internal System.
          </p>
        </div>
      </div>
    </div>
  );
};
