import { compressImage } from '../services/db.ts';
import { api } from "../services/api";
import React, { useState, useRef, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { CodeChefSubmission, CodeChefProblem } from '../types';
import { Code, Upload, CheckCircle, AlertCircle, Clock, Link as LinkIcon, FileImage, ExternalLink, Loader2 } from 'lucide-react';
import { format } from 'date-fns';
import { Toast } from '../components/Toast';

// Helper to safely extract hostname
const getHostname = (url: string) => {
  try {
    return new URL(url).hostname;
  } catch (e) {
    return url; // Return original string if parsing fails
  }
};

export const CodeChef: React.FC = () => {
  const { user } = useAuth();
  const { codeChef, loading } = useData();
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Form State - Initialize 5 empty problems
  const initialProblems = [
    { id: '1', title: '', link: '', screenshot: '' },
    { id: '2', title: '', link: '', screenshot: '' },
    { id: '3', title: '', link: '', screenshot: '' },
    { id: '4', title: '', link: '', screenshot: '' },
    { id: '5', title: '', link: '', screenshot: '' },
  ];
  const [problems, setProblems] = useState<Partial<CodeChefProblem>[]>(initialProblems);

  // Upload State
  const [uploading, setUploading] = useState<{ [key: number]: number }>({});
  const fileInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const todayDate = new Date().toISOString().split('T')[0];

  // Memoized Selector for current submission
  const submission = useMemo(() => {
    if (!user) return undefined;
    return codeChef.find(s => s.memberId === user.id && s.date === todayDate);
  }, [codeChef, user, todayDate]);

  const handleInputChange = (index: number, field: keyof CodeChefProblem, value: string) => {
    const newProblems = [...problems];
    newProblems[index] = { ...newProblems[index], [field]: value };
    setProblems(newProblems);
  };

  const triggerFileSelect = (index: number) => {
    fileInputRefs.current[index]?.click();
  };

  const handleFileChange = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validation
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      setToast({ message: 'Invalid file type. Only JPG, PNG, WEBP allowed.', type: 'error' });
      return;
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB
      setToast({ message: 'File size exceeds 5MB limit.', type: 'error' });
      return;
    }

    // Simulate Upload Process
    setUploading(prev => ({ ...prev, [index]: 10 }));

    const interval = setInterval(() => {
      setUploading(prev => {
        const current = prev[index] || 0;
        if (current >= 90) return prev;
        return { ...prev, [index]: current + 15 };
      });
    }, 300);

    try {
      // Compress Image to avoid LocalStorage Quota Exceeded
      const base64 = await compressImage(file);

      clearInterval(interval);
      setUploading(prev => {
        const newState = { ...prev };
        delete newState[index];
        return newState;
      });

      handleInputChange(index, 'screenshot', base64);
      setToast({ message: `Screenshot for Problem ${index + 1} uploaded`, type: 'success' });
    } catch (error) {
      clearInterval(interval);
      setUploading(prev => {
        const newState = { ...prev };
        delete newState[index];
        return newState;
      });
      setToast({ message: 'Upload failed. Please try again.', type: 'error' });
    }

    // Reset input
    if (fileInputRefs.current[index]) {
      fileInputRefs.current[index]!.value = '';
    }
  };

  const removeImage = (index: number) => {
    handleInputChange(index, 'screenshot', '');
  };

  const validateForm = () => {
    // Ensure all 5 problems have title, link, and screenshot
    const isValid = problems.every(p =>
      p.title?.trim().length! > 0 &&
      p.link?.trim().length! > 0 &&
      p.screenshot?.length! > 0
    );
    return isValid;
  };

  const handleSubmit = async () => {
    if (!user) return;

    if (!validateForm()) {
      setToast({ message: "Please complete all fields and upload screenshots for all 5 problems.", type: 'error' });
      return;
    }

    const newSubmission: CodeChefSubmission = {
      id: Date.now().toString(),
      memberId: user.id,
      date: todayDate,
      problems: problems.map((p, idx) => ({
        id: `prob_${Date.now()}_${idx}`,
        title: p.title || '',
        description: '', // Not used in UI but kept for type compat
        link: p.link || '',
        screenshot: p.screenshot || '',
        status: 'PENDING',
        submissionTime: new Date().toISOString()
      })),
      status: 'PENDING',
      totalPoints: 0,
      submissionTime: new Date().toISOString()
    };

    try {
      await api("createCodeChef", {
        id: newSubmission.id,
        uid: newSubmission.memberId,
        problem: JSON.stringify(newSubmission.problems),
        photoURL: "",
        status: "pending",
        points: 0
      });
      setProblems(initialProblems); // Reset form
      setToast({ message: "Daily challenge submitted successfully!", type: 'success' });
    } catch (error: any) {
      console.error(error);
      setToast({ message: error.message || "Failed to submit. Storage might be full.", type: 'error' });
    }
  };

  const completedCount = problems.filter(p => p.title && p.link && p.screenshot).length;
  const progress = (completedCount / 5) * 100;

  if (loading) return (
    <div className="flex items-center justify-center min-h-[400px]">
      <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center">
            <Code className="mr-3 text-primary-600" />
            CodeChef Daily Practice
          </h1>
          <p className="mt-2 text-slate-500">Solve 5 problems daily. Upload proofs to earn 20 points.</p>
        </div>

        {submission && (
          <div className="mt-4 md:mt-0 px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center shadow-sm">
            <div className="text-right mr-3">
              <p className="text-xs text-slate-500 uppercase font-bold">Total Points</p>
              <p className="text-lg font-bold text-primary-600">{submission.totalPoints} / 20</p>
            </div>
            <div className="h-8 w-px bg-slate-300 dark:bg-slate-700 mx-2"></div>
            <div>
              <span className={`px-2 py-1 text-xs font-bold rounded uppercase ${submission.status === 'APPROVED' ? 'bg-green-100 text-green-700' :
                  submission.status === 'REJECTED' ? 'bg-red-100 text-red-700' :
                    'bg-yellow-100 text-yellow-700'
                }`}>
                {submission.status}
              </span>
            </div>
          </div>
        )}
      </div>

      {!submission ? (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm border border-slate-100 dark:border-slate-800">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Daily Progress</span>
              <span className="text-sm font-bold text-primary-600">{completedCount} / 5 Completed</span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden">
              <div className="bg-primary-600 h-2.5 rounded-full transition-all duration-500 ease-out" style={{ width: `${progress}%` }}></div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {problems.map((prob, idx) => (
              <div key={idx} className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800 p-6 transition-all hover:shadow-md hover:border-primary-100 dark:hover:border-primary-900/50">
                <div className="flex items-center mb-4">
                  <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary-100 text-primary-600 font-bold text-sm mr-3">
                    {idx + 1}
                  </span>
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Problem {idx + 1}</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Problem Title <span className="text-red-500">*</span></label>
                      <input
                        type="text"
                        value={prob.title}
                        onChange={(e) => handleInputChange(idx, 'title', e.target.value)}
                        placeholder="e.g. Reverse The Number"
                        className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none transition-colors"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Problem Link <span className="text-red-500">*</span></label>
                      <div className="relative">
                        <LinkIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                        <input
                          type="url"
                          value={prob.link}
                          onChange={(e) => handleInputChange(idx, 'link', e.target.value)}
                          placeholder="https://www.codechef.com/problems/..."
                          className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none transition-colors"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Screenshot Evidence <span className="text-red-500">*</span></label>
                    <input
                      type="file"
                      accept="image/png, image/jpeg, image/jpg, image/webp"
                      className="hidden"
                      ref={(el) => { fileInputRefs.current[idx] = el; }}
                      onChange={(e) => handleFileChange(idx, e)}
                    />

                    {!prob.screenshot ? (
                      <div
                        onClick={() => !uploading[idx] && triggerFileSelect(idx)}
                        className={`border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg p-6 flex flex-col items-center justify-center text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer transition-colors h-[132px] relative overflow-hidden ${uploading[idx] ? 'pointer-events-none' : ''}`}
                      >
                        {uploading[idx] ? (
                          <div className="w-full px-4">
                            <div className="flex justify-between text-xs mb-1 text-slate-500">
                              <span>Uploading...</span>
                              <span>{uploading[idx]}%</span>
                            </div>
                            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2">
                              <div className="bg-primary-500 h-2 rounded-full transition-all duration-300" style={{ width: `${uploading[idx]}%` }}></div>
                            </div>
                          </div>
                        ) : (
                          <>
                            <Upload className="w-8 h-8 mb-2" />
                            <span className="text-xs font-medium">Click to upload screenshot</span>
                            <span className="text-[10px] mt-1 text-slate-400">JPG, PNG (Max 5MB)</span>
                          </>
                        )}
                      </div>
                    ) : (
                      <div className="relative group rounded-lg overflow-hidden h-[132px] border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                        <img src={prob.screenshot} alt="Proof" className="w-full h-full object-cover" />

                        <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity p-4">
                          <div className="flex items-center space-x-2 text-white text-xs mb-3">
                            <FileImage className="w-4 h-4" />
                            <span className="truncate max-w-[150px]">screenshot_{idx + 1}.png</span>
                          </div>
                          <div className="flex space-x-2">
                            <button
                              onClick={() => triggerFileSelect(idx)}
                              className="px-3 py-1 bg-white/20 hover:bg-white/30 text-white text-xs font-medium rounded transition-colors"
                            >
                              Change
                            </button>
                            <button
                              onClick={() => removeImage(idx)}
                              className="px-3 py-1 bg-red-500/80 hover:bg-red-500 text-white text-xs font-medium rounded transition-colors"
                            >
                              Remove
                            </button>
                          </div>
                        </div>

                        <div className="absolute top-2 right-2 bg-green-500 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm flex items-center">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Uploaded
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end pt-4">
            <button
              onClick={handleSubmit}
              disabled={completedCount < 5}
              className={`px-8 py-3 rounded-xl font-bold text-white shadow-lg transition-all transform hover:-translate-y-1 ${completedCount < 5
                  ? 'bg-slate-300 dark:bg-slate-700 cursor-not-allowed shadow-none'
                  : 'bg-primary-600 hover:bg-primary-700 shadow-primary-500/30'
                }`}
            >
              Submit Daily Challenge
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 flex items-center space-x-4">
            <div className="p-3 bg-green-100 text-green-600 rounded-full">
              <CheckCircle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Submission Received</h3>
              <p className="text-slate-500 text-sm">Submitted on {format(new Date(submission.submissionTime), 'PP p')}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {submission.problems.map((prob, idx) => (
              <div key={idx} className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden group">
                <div className="h-48 bg-slate-100 dark:bg-slate-800 relative overflow-hidden">
                  <img src={prob.screenshot} alt={prob.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-60"></div>

                  <div className="absolute top-2 right-2">
                    {prob.status === 'APPROVED' && <span className="px-2 py-1 bg-green-500 text-white text-xs font-bold rounded shadow-sm">Approved</span>}
                    {prob.status === 'REJECTED' && <span className="px-2 py-1 bg-red-500 text-white text-xs font-bold rounded shadow-sm">Rejected</span>}
                    {prob.status === 'PENDING' && <span className="px-2 py-1 bg-yellow-500 text-white text-xs font-bold rounded shadow-sm">Pending</span>}
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <h4 className="font-bold text-lg">{prob.title}</h4>
                    <div className="flex items-center text-xs text-slate-200 mt-1">
                      <Clock className="w-3 h-3 mr-1" />
                      {prob.submissionTime ? format(new Date(prob.submissionTime), 'h:mm a') : 'N/A'}
                    </div>
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-sm text-slate-500 dark:text-slate-400 truncate pr-2">
                        {prob.link ? getHostname(prob.link) : 'No Link'}
                      </p>
                      {prob.link && (
                        <a href={prob.link} target="_blank" rel="noreferrer" className="text-primary-600 hover:text-primary-700 text-sm flex items-center mt-1">
                          Visit Problem <ExternalLink className="w-3 h-3 ml-1" />
                        </a>
                      )}
                    </div>
                  </div>

                  {prob.remarks && (
                    <div className="mt-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900/50 rounded-lg text-sm text-red-700 dark:text-red-300 animate-in slide-in-from-left-2">
                      <span className="font-bold block mb-1 flex items-center"><AlertCircle className="w-3 h-3 mr-1" /> Admin Remarks:</span>
                      {prob.remarks}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
