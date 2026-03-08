
import React, { useState, useRef, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { compressImage } from '../services/db.ts';
import { api } from "../services/api";
import { Task, TaskPriority } from '../types';
import { Upload, CheckCircle, Clock, AlertCircle, Calendar, Flag, Loader2, FileImage, X } from 'lucide-react';
import { format, isPast, parseISO, isToday } from 'date-fns';
import { Toast } from '../components/Toast';

export const Tasks: React.FC = () => {
  const { user } = useAuth();
  const { tasks: allTasks, loading } = useData(); // Use centralized data

  // Submission State
  const [submittingIds, setSubmittingIds] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Modal State for Image Preview
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  // Refs for hidden file inputs
  const fileInputRefs = useRef<{ [key: string]: HTMLInputElement | null }>({});

  // Memoized Filter Logic
  const tasks = useMemo(() => {
    if (!user) return [];
    if (user.role === 'ADMIN') {
      return [...allTasks].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
    }
    return allTasks.filter(t => t.assignedTo === user.id);
  }, [allTasks, user]);

  const handleFileClick = (taskId: string) => {
    if (fileInputRefs.current[taskId]) {
      fileInputRefs.current[taskId]?.click();
    }
  };

  const handleFileChange = async (taskId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validation
    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setToast({ message: "Invalid file type. Please upload JPG, PNG, or WEBP.", type: 'error' });
      return;
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB
      setToast({ message: "File is too large. Max size is 5MB.", type: 'error' });
      return;
    }

    // Start Submission
    setSubmittingIds(prev => new Set(prev).add(taskId));

    try {
      // Compress to avoid LocalStorage Quota
      const base64Url = await compressImage(file);

      // Simulate Network Delay
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Submit to Mock DB
      await api("updateTaskStatus", {
        taskId: taskId,
        status: "SUBMITTED",
        photoURL: base64Url
      });

      setToast({ message: "Proof uploaded successfully!", type: 'success' });

    } catch (error: any) {
      setToast({ message: error.message || "Upload failed. Please try again.", type: 'error' });
    } finally {
      setSubmittingIds(prev => {
        const next = new Set(prev);
        next.delete(taskId);
        return next;
      });
      // Clear input to allow re-uploading same file if needed
      if (e.target) e.target.value = '';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'APPROVED': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      case 'REJECTED': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'SUBMITTED': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
      default: return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
    }
  };

  const getPriorityColor = (priority: TaskPriority) => {
    switch (priority) {
      case 'HIGH': return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/10';
      case 'MEDIUM': return 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/10';
      default: return 'text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/10';
    }
  };

  const isOverdue = (task: Task) => {
    if (task.status === 'APPROVED' || task.status === 'SUBMITTED') return false;
    return task.dueDate && isPast(parseISO(task.dueDate)) && !isToday(parseISO(task.dueDate));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Assigned Tasks</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {tasks.map(task => {
          const overdue = isOverdue(task);
          const isSubmitting = submittingIds.has(task.id);

          return (
            <div key={task.id} className={`bg-white dark:bg-slate-900 rounded-xl shadow-sm border p-6 flex flex-col relative overflow-hidden transition-all ${overdue ? 'border-red-300 dark:border-red-800 ring-1 ring-red-100 dark:ring-red-900/20' : 'border-slate-100 dark:border-slate-800'}`}>

              {overdue && (
                <div className="absolute top-0 left-0 right-0 h-1 bg-red-500"></div>
              )}

              <div className="flex justify-between items-start mb-4">
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                  {task.status}
                </span>
                {task.priority && (
                  <span className={`flex items-center px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider ${getPriorityColor(task.priority)}`}>
                    <Flag className="w-3 h-3 mr-1" />
                    {task.priority}
                  </span>
                )}
              </div>

              <div className="flex-1">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{task.title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{task.description}</p>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-4 bg-slate-50 dark:bg-slate-800/50 p-2 rounded-lg">
                <div className="flex items-center">
                  <Calendar className={`w-3.5 h-3.5 mr-1.5 ${overdue ? 'text-red-500' : ''}`} />
                  <span className={overdue ? 'text-red-600 font-bold' : ''}>
                    {task.dueDate ? format(parseISO(task.dueDate), 'MMM do, yyyy') : 'No Date'}
                  </span>
                </div>
                <div className="font-bold text-primary-600 dark:text-primary-400">
                  {task.points} pts
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                {task.status === 'PENDING' || task.status === 'REJECTED' ? (
                  <div className="space-y-3">
                    {overdue && (
                      <p className="text-xs text-red-500 font-bold flex items-center">
                        <AlertCircle className="w-3 h-3 mr-1" /> Task is Overdue!
                      </p>
                    )}

                    {/* Hidden File Input */}
                    <input
                      type="file"
                      ref={(el) => { fileInputRefs.current[task.id] = el; }}
                      onChange={(e) => handleFileChange(task.id, e)}
                      className="hidden"
                      accept="image/png, image/jpeg, image/webp"
                      disabled={isSubmitting}
                    />

                    <button
                      onClick={() => handleFileClick(task.id)}
                      disabled={isSubmitting}
                      className="w-full flex items-center justify-center px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Uploading...
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 mr-2" />
                          {task.status === 'REJECTED' ? 'Re-upload Proof' : 'Upload Screenshot'}
                        </>
                      )}
                    </button>
                  </div>
                ) : task.status === 'SUBMITTED' ? (
                  <div className="space-y-3">
                    <div className="flex items-center text-blue-600 dark:text-blue-400 text-sm font-medium bg-blue-50 dark:bg-blue-900/10 p-2 rounded-lg justify-center">
                      <Clock className="w-4 h-4 mr-2" />
                      Awaiting Approval
                    </div>
                    {task.proofImage && (
                      <button
                        onClick={() => setPreviewImage(task.proofImage!)}
                        className="flex items-center justify-center w-full text-xs text-slate-500 hover:text-primary-600 transition-colors py-1"
                      >
                        <FileImage className="w-3 h-3 mr-1" /> View Submission
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center text-green-600 dark:text-green-400 text-sm font-medium bg-green-50 dark:bg-green-900/10 p-2 rounded-lg justify-center">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Completed
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {tasks.length === 0 && (
          <div className="col-span-full text-center py-12 text-slate-500 bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800">
            <p>No tasks found.</p>
            {user?.role === 'MEMBER' && <p className="text-sm mt-2">Wait for your admin to assign tasks.</p>}
          </div>
        )}
      </div>

      {/* Image Preview Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="relative max-w-4xl max-h-[90vh] w-full bg-white dark:bg-slate-900 rounded-xl overflow-hidden shadow-2xl flex flex-col"
            onClick={e => e.stopPropagation()}
          >
            <div className="absolute top-2 right-2 z-10">
              <button
                onClick={() => setPreviewImage(null)}
                className="p-2 bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-1 bg-slate-100 dark:bg-slate-950 h-full flex items-center justify-center overflow-auto">
              {previewImage.startsWith('data:image') || previewImage.startsWith('http') ? (
                <img
                  src={previewImage}
                  alt="Submission Proof"
                  className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-sm"
                />
              ) : (
                <div className="p-12 text-center text-slate-400">
                  <AlertCircle className="w-12 h-12 mx-auto mb-2" />
                  <p>Invalid image data</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
