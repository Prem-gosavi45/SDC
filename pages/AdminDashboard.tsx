
import React, { useEffect, useState, useMemo } from 'react';
import { api } from "../services/api";
import { useData } from '../context/DataContext';
import { CodeChefSubmission } from '../types';
import { StatCard } from '../components/StatCard';
import { Users, Award, AlertTriangle, Eye, Check, X, Maximize2, Code, ExternalLink, Calendar, FileImage } from 'lucide-react';
import { format } from 'date-fns';

export const AdminDashboard: React.FC = () => {
  const { users, tasks, codeChef } = useData();
  const [selectedSubmission, setSelectedSubmission] = useState<CodeChefSubmission | null>(null);

  // State for Task Proof Modal
  const [viewTaskProof, setViewTaskProof] = useState<string | null>(null);

  const pendingTasks = useMemo(() => tasks.filter(t => t.status === 'SUBMITTED'), [tasks]);

  const pendingCodeChef = useMemo(() =>
    codeChef.filter(s => s.status === 'PENDING' || s.status === 'PARTIAL').sort((a, b) => new Date(b.submissionTime).getTime() - new Date(a.submissionTime).getTime())
    , [codeChef]);

  // Real-time Update Logic for Modal
  useEffect(() => {
    if (selectedSubmission) {
      const updated = codeChef.find(s => s.id === selectedSubmission.id);
      if (updated) {
        setSelectedSubmission(updated);
      }
    }
  }, [codeChef, selectedSubmission?.id]);

  const handleTaskAction = async (id: string, action: 'APPROVED' | 'REJECTED') => {

    const res = await api("updateTaskStatus", {
      taskId: id,
      status: action
    });

    if (res.success) {
      window.location.reload(); // refresh dashboard
    }
  };

  const handleProblemAction = async (problemId: string, approved: boolean) => {

    if (!selectedSubmission) return;

    const res = await api("updateCodeChef", {
      id: selectedSubmission.id,
      status: approved ? "APPROVED" : "REJECTED",
      points: approved ? 4 : 0
    });

    if (res.success) {
      window.location.reload();
    }
  };

  const handleBulkApprove = async () => {

    if (!selectedSubmission) return;

    const res = await api("updateCodeChef", {
      id: selectedSubmission.id,
      status: "APPROVED",
      points: 20
    });

    if (res.success) {
      window.location.reload();
    }
  };

  const closeReviewModal = () => {
    setSelectedSubmission(null);
  };

  return (
    <div className="space-y-8 relative pb-10">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Admin Overview</h1>
        <p className="text-slate-500">Manage members, approvals, and performance.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Total Members" value={users.length} icon={Users} color="bg-indigo-500" />
        <StatCard title="Pending Items" value={pendingTasks.length + pendingCodeChef.length} icon={AlertTriangle} color="bg-amber-500" />
        <StatCard title="Total Score" value={users.reduce((acc, u) => acc + u.totalScore, 0)} icon={Award} color="bg-emerald-500" subtext="Club Cumulative" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* TASK APPROVALS SECTION */}
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden flex flex-col h-[500px]">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center">
              <Check className="w-5 h-5 mr-2 text-blue-500" />
              Task Approvals
            </h3>
            <span className="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-1 rounded-full">{pendingTasks.length}</span>
          </div>
          <div className="flex-1 overflow-y-auto p-0">
            {pendingTasks.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400">
                <Check className="w-12 h-12 mb-2 opacity-20" />
                <p>No pending tasks</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {pendingTasks.map(task => {
                  const assignee = users.find(u => u.id === task.assignedTo);
                  return (
                    <div key={task.id} className="p-6 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="font-medium text-slate-900 dark:text-white">{task.title}</h4>
                          <p className="text-sm text-slate-500">Assignee: <span className="font-semibold text-slate-700 dark:text-slate-300">{assignee?.name}</span></p>
                        </div>
                        <span className="text-xs text-slate-400">{format(new Date(task.dueDate), 'MMM d')}</span>
                      </div>

                      {task.proofImage && (
                        <div className="mb-4">
                          <button
                            onClick={() => setViewTaskProof(task.proofImage!)}
                            className="text-xs flex items-center text-primary-600 hover:text-primary-700 font-medium hover:underline"
                          >
                            <Eye className="w-3 h-3 mr-1" /> View Proof Evidence
                          </button>
                        </div>
                      )}

                      <div className="flex space-x-3">
                        <button onClick={() => handleTaskAction(task.id, 'APPROVED')} className="flex-1 py-1.5 bg-green-50 text-green-700 hover:bg-green-100 rounded text-sm font-medium border border-green-200 transition-colors">Approve</button>
                        <button onClick={() => handleTaskAction(task.id, 'REJECTED')} className="flex-1 py-1.5 bg-red-50 text-red-700 hover:bg-red-100 rounded text-sm font-medium border border-red-200 transition-colors">Reject</button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* CODECHEF APPROVALS SECTION */}
        <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden flex flex-col h-[500px]">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center">
              <Code className="w-5 h-5 mr-2 text-purple-500" />
              CodeChef Approvals
            </h3>
            <span className="bg-purple-100 text-purple-800 text-xs font-bold px-2 py-1 rounded-full">{pendingCodeChef.length}</span>
          </div>
          <div className="flex-1 overflow-y-auto p-0">
            {pendingCodeChef.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-400">
                <Code className="w-12 h-12 mb-2 opacity-20" />
                <p>No pending submissions</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {pendingCodeChef.map(sub => {
                  const member = users.find(u => u.id === sub.memberId);
                  const approvedCount = sub.problems.filter(p => p.status === 'APPROVED').length;
                  const rejectedCount = sub.problems.filter(p => p.status === 'REJECTED').length;

                  return (
                    <div key={sub.id} className="p-6 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <div className="flex items-center space-x-2">
                            <h4 className="font-medium text-slate-900 dark:text-white">Daily Practice</h4>
                            <span className="text-xs bg-slate-100 dark:bg-slate-700 px-1.5 py-0.5 rounded text-slate-500">{sub.date}</span>
                          </div>
                          <p className="text-sm text-slate-500 mt-1">Member: <span className="font-semibold text-slate-700 dark:text-slate-300">{member?.name}</span></p>
                        </div>
                        <div className="text-right">
                          <span className={`text-xs font-bold px-2 py-1 rounded uppercase ${sub.status === 'PARTIAL' ? 'bg-yellow-100 text-yellow-700' : 'bg-slate-100 text-slate-600'}`}>
                            {sub.status}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-4 text-xs text-slate-500 mt-3 mb-4">
                        <span className="flex items-center text-green-600"><Check className="w-3 h-3 mr-1" /> {approvedCount} Approved</span>
                        <span className="flex items-center text-red-500"><X className="w-3 h-3 mr-1" /> {rejectedCount} Rejected</span>
                        <span className="flex items-center"><Code className="w-3 h-3 mr-1" /> {5 - approvedCount - rejectedCount} Pending</span>
                      </div>

                      <button
                        onClick={() => setSelectedSubmission(sub)}
                        className="w-full py-2 bg-purple-50 hover:bg-purple-100 text-purple-700 rounded-lg text-sm font-medium border border-purple-200 transition-colors flex items-center justify-center"
                      >
                        <Eye className="w-4 h-4 mr-2" /> Review Submission
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden mt-8">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Leaderboard</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-6 py-3 text-xs font-medium uppercase tracking-wider">Rank</th>
                <th className="px-6 py-3 text-xs font-medium uppercase tracking-wider">Member</th>
                <th className="px-6 py-3 text-xs font-medium uppercase tracking-wider text-right">Total Score</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {[...users]
                .sort((a, b) => b.totalScore - a.totalScore)
                .slice(0, 10)
                .map((user, index) => (
                  <tr key={user.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">#{index + 1}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <img className="h-8 w-8 rounded-full" src={user.avatar} alt="" />
                        <div className="ml-4">
                          <div className="text-sm font-medium text-slate-900 dark:text-white">{user.name}</div>
                          <div className="text-sm text-slate-500">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-bold text-primary-600">
                      {user.totalScore}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* CodeChef Review Modal */}
      {selectedSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white dark:bg-slate-900 w-full max-w-5xl max-h-[90vh] rounded-2xl shadow-2xl overflow-hidden flex flex-col transform transition-all scale-100">

            <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center">
                  <Code className="w-6 h-6 mr-2 text-purple-600" />
                  Review Submission
                </h2>
                <p className="text-sm text-slate-500 mt-1 flex items-center">
                  <Calendar className="w-3.5 h-3.5 mr-1" /> {selectedSubmission.date}
                  <span className="mx-2">•</span>
                  {users.find(u => u.id === selectedSubmission.memberId)?.name}
                </p>
              </div>
              <div className="flex space-x-3">
                <button
                  onClick={handleBulkApprove}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium flex items-center shadow-sm transition-colors"
                >
                  <Check className="w-4 h-4 mr-2" /> Approve All Remaining
                </button>
                <button onClick={closeReviewModal} className="p-2 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-full transition-colors">
                  <X className="w-6 h-6 text-slate-500" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 bg-slate-50 dark:bg-slate-950">
              <div className="space-y-6">
                {selectedSubmission.problems.map((prob, idx) => (
                  <div key={prob.id} className={`bg-white dark:bg-slate-900 rounded-xl shadow-sm border p-5 transition-all ${prob.status === 'APPROVED' ? 'border-green-200 ring-1 ring-green-100 dark:border-green-900/50 dark:ring-green-900/20' :
                    prob.status === 'REJECTED' ? 'border-red-200 ring-1 ring-red-100 dark:border-red-900/50 dark:ring-red-900/20' :
                      'border-slate-200 dark:border-slate-800'
                    }`}>
                    <div className="flex flex-col lg:flex-row gap-6">

                      <div className="w-full lg:w-2/5 h-64 bg-slate-100 rounded-lg overflow-hidden group relative border border-slate-100 dark:border-slate-800">
                        {prob.screenshot ? (
                          <>
                            <img src={prob.screenshot} alt="Proof" className="w-full h-full object-contain bg-slate-900" />
                            <a
                              href={prob.screenshot}
                              target="_blank"
                              rel="noreferrer"
                              className="absolute top-3 right-3 p-2 bg-black/60 text-white rounded-lg hover:bg-black/80 transition-colors opacity-0 group-hover:opacity-100 backdrop-blur-sm"
                              title="Open Full Image"
                            >
                              <Maximize2 className="w-5 h-5" />
                            </a>
                          </>
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-400">
                            <span className="text-sm">No Screenshot</span>
                          </div>
                        )}
                      </div>

                      <div className="flex-1 flex flex-col">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <div className="flex items-center">
                              <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-bold mr-2 text-slate-600 dark:text-slate-400">{idx + 1}</span>
                              <h4 className="font-bold text-slate-900 dark:text-white text-lg">{prob.title}</h4>
                            </div>
                            {prob.link && (
                              <a
                                href={prob.link}
                                target="_blank"
                                rel="noreferrer"
                                className="text-primary-600 hover:text-primary-700 text-sm flex items-center mt-1 ml-8"
                              >
                                {prob.link} <ExternalLink className="w-3 h-3 ml-1" />
                              </a>
                            )}
                          </div>
                          <span className={`px-3 py-1 text-xs font-bold rounded-full uppercase tracking-wider ${prob.status === 'APPROVED' ? 'bg-green-100 text-green-700' :
                            prob.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                              'bg-yellow-100 text-yellow-700'
                            }`}>
                            {prob.status}
                          </span>
                        </div>

                        <div className="mt-auto pt-6 flex space-x-3">
                          <button
                            onClick={() => handleProblemAction(prob.id, true)}
                            disabled={prob.status === 'APPROVED'}
                            className={`flex-1 py-3 rounded-lg text-sm font-bold flex items-center justify-center transition-all ${prob.status === 'APPROVED'
                              ? 'bg-green-100 text-green-800 cursor-default shadow-inner'
                              : 'bg-white border border-slate-200 text-slate-700 hover:bg-green-50 hover:text-green-700 hover:border-green-200 shadow-sm'
                              }`}
                          >
                            {prob.status === 'APPROVED' ? <Check className="w-5 h-5 mr-2" /> : null}
                            {prob.status === 'APPROVED' ? 'Approved' : 'Approve (+4 pts)'}
                          </button>

                          <button
                            onClick={() => handleProblemAction(prob.id, false)}
                            disabled={prob.status === 'REJECTED'}
                            className={`flex-1 py-3 rounded-lg text-sm font-bold flex items-center justify-center transition-all ${prob.status === 'REJECTED'
                              ? 'bg-red-100 text-red-800 cursor-default shadow-inner'
                              : 'bg-white border border-slate-200 text-slate-700 hover:bg-red-50 hover:text-red-700 hover:border-red-200 shadow-sm'
                              }`}
                          >
                            {prob.status === 'REJECTED' ? <X className="w-5 h-5 mr-2" /> : null}
                            {prob.status === 'REJECTED' ? 'Rejected' : 'Reject'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Admin Task Proof Modal */}
      {viewTaskProof && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setViewTaskProof(null)}
        >
          <div
            className="relative max-w-4xl max-h-[90vh] w-full bg-white dark:bg-slate-900 rounded-xl overflow-hidden shadow-2xl flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            <div className="absolute top-2 right-2 z-10">
              <button
                onClick={() => setViewTaskProof(null)}
                className="p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-1 bg-slate-100 dark:bg-slate-950 h-full flex items-center justify-center overflow-auto">
              <img
                src={viewTaskProof}
                alt="Task Proof"
                className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-sm"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
