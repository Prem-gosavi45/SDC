
import React, { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { api } from "../services/api";
import { LiveTimer } from '../components/LiveTimer';
import { AttendanceCalendar } from '../components/AttendanceCalendar';
import { Clock, Briefcase, TrendingUp } from 'lucide-react';
import { isSameMonth, parseISO, differenceInMinutes, format } from 'date-fns';

export const MemberDashboard: React.FC = () => {
  const { user } = useAuth();
  const { attendance: allAttendance, loading } = useData(); // Use centralized data
  const todayDate = new Date().toISOString().split('T')[0];

  // Memoized Selector
  const { userAttendance, currentRecord, isCheckedIn } = useMemo(() => {
    if (!user) return { userAttendance: [], currentRecord: undefined, isCheckedIn: false };

    const ua = allAttendance.filter(a => a.memberId === user.id);
    const cr = ua.find(a => a.date === todayDate);

    return {
      userAttendance: ua,
      currentRecord: cr,
      isCheckedIn: !!cr?.isActive
    };
  }, [allAttendance, user, todayDate]);

  const handleCheckIn = async () => {
    if (!user) return;

    const now = new Date();

    await api("checkIn", {
      uid: user.id,
      date: now.toISOString().split("T")[0],
      time: now.toISOString()
    });
  };

  const handleCheckOut = async () => {
    if (!user) return;

    const now = new Date();

    await api("checkOut", {
      uid: user.id,
      date: now.toISOString().split("T")[0],
      time: now.toISOString()
    });
  };

  const formatTime = (isoString: string | null) => {
    if (!isoString) return '--:--';
    return format(parseISO(isoString), 'hh:mm a');
  };

  // Monthly Statistics Calculation
  const monthlyStats = useMemo(() => {
    const now = new Date();
    const currentMonthRecords = userAttendance.filter(a =>
      isSameMonth(parseISO(a.date), now) && a.status === 'PRESENT'
    );

    const totalHours = currentMonthRecords.reduce((acc, curr) => acc + curr.totalHours, 0);
    const presentDays = currentMonthRecords.length;
    const avgHours = presentDays > 0 ? totalHours / presentDays : 0;

    // Calculate days passed in month (excluding today if active)
    const daysInMonthSoFar = now.getDate();
    const attendancePercentage = (presentDays / daysInMonthSoFar) * 100;

    return {
      totalHours: totalHours.toFixed(1),
      avgHours: avgHours.toFixed(1),
      presentDays,
      attendancePercentage: Math.min(attendancePercentage, 100).toFixed(0)
    };
  }, [userAttendance]);

  // Today's Work Summary Duration
  const getTodayDuration = () => {
    if (currentRecord?.checkInTime && currentRecord?.checkOutTime) {
      const mins = differenceInMinutes(parseISO(currentRecord.checkOutTime), parseISO(currentRecord.checkInTime));
      const h = Math.floor(mins / 60);
      const m = mins % 60;
      return `${h}h ${m}m`;
    }
    return '0h 0m';
  };

  if (loading) return <div>Loading dashboard...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
          <p className="text-slate-500 dark:text-slate-400">Welcome back, {user?.name}</p>
        </div>
        <div className="mt-4 md:mt-0 flex items-center space-x-3 bg-white dark:bg-slate-900 p-2 rounded-lg shadow-sm border border-slate-100 dark:border-slate-800">
          <span className="text-sm font-medium text-slate-600 dark:text-slate-300 px-2">
            {new Date().toLocaleDateString()}
          </span>

          {isCheckedIn && currentRecord?.checkInTime && (
            <LiveTimer startTime={currentRecord.checkInTime} />
          )}

          {!currentRecord?.checkInTime && (
            <button
              onClick={handleCheckIn}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-md transition-colors shadow-sm"
            >
              Check In
            </button>
          )}
          {isCheckedIn && (
            <button
              onClick={handleCheckOut}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-md transition-colors shadow-sm"
            >
              Check Out
            </button>
          )}
          {currentRecord?.status === 'PRESENT' && (
            <span className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-500 text-sm font-medium rounded-md flex items-center">
              <Briefcase className="w-4 h-4 mr-2" /> Day Complete
            </span>
          )}
        </div>
      </div>

      {/* Monthly Statistics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
          <p className="text-xs text-slate-500 uppercase font-semibold">This Month Hours</p>
          <div className="mt-2 flex items-baseline">
            <span className="text-2xl font-bold text-slate-900 dark:text-white">{monthlyStats.totalHours}</span>
            <span className="ml-1 text-xs text-slate-400">hrs</span>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
          <p className="text-xs text-slate-500 uppercase font-semibold">Daily Average</p>
          <div className="mt-2 flex items-baseline">
            <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{monthlyStats.avgHours}</span>
            <span className="ml-1 text-xs text-slate-400">hrs/day</span>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
          <p className="text-xs text-slate-500 uppercase font-semibold">Days Present</p>
          <div className="mt-2 flex items-baseline">
            <span className="text-2xl font-bold text-green-600 dark:text-green-400">{monthlyStats.presentDays}</span>
            <span className="ml-1 text-xs text-slate-400">days</span>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
          <p className="text-xs text-slate-500 uppercase font-semibold">Attendance %</p>
          <div className="mt-2 flex items-baseline">
            <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">{monthlyStats.attendancePercentage}%</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Today's Summary Card */}
          <div className="bg-gradient-to-r from-slate-900 to-slate-800 dark:from-slate-800 dark:to-slate-900 rounded-xl shadow-lg text-white overflow-hidden">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-lg font-bold flex items-center">
                    <Clock className="w-5 h-5 mr-2 text-blue-400" />
                    Today's Summary
                  </h3>
                  <p className="text-slate-400 text-sm mt-1">{format(new Date(), 'EEEE, MMMM do, yyyy')}</p>
                </div>
                <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${isCheckedIn ? 'bg-yellow-500 text-yellow-900' : currentRecord?.status === 'PRESENT' ? 'bg-green-500 text-white' : 'bg-slate-700 text-slate-300'}`}>
                  {isCheckedIn ? 'Active Now' : currentRecord?.status === 'PRESENT' ? 'Completed' : 'Not Started'}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-6 text-center divide-x divide-slate-700">
                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Check In</p>
                  <p className="text-xl font-mono font-medium">{formatTime(currentRecord?.checkInTime || null)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Check Out</p>
                  <p className="text-xl font-mono font-medium">{formatTime(currentRecord?.checkOutTime || null)}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Total Time</p>
                  <p className="text-xl font-mono font-bold text-blue-400">
                    {currentRecord?.totalHours ? getTodayDuration() : isCheckedIn ? <LiveTimer startTime={currentRecord?.checkInTime!} /> : '--'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Calendar Component */}
          <AttendanceCalendar attendanceData={userAttendance} />
        </div>

        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4 flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-primary-600" />
              Insights
            </h3>
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  You are in the top <span className="font-bold text-green-600">15%</span> of members based on attendance consistency this month.
                </p>
              </div>
              <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Your average check-in time is <span className="font-bold text-blue-600">09:15 AM</span>. Try to check in before 09:00 AM for bonus points!
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">Daily Agreement</h3>
            <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg border border-indigo-100 dark:border-indigo-900/30">
              <p className="text-sm text-indigo-900 dark:text-indigo-200 mb-4 font-medium">
                Honesty is the core value of our club.
              </p>
              <label className="flex items-start space-x-3 cursor-pointer">
                <input type="checkbox" className="mt-1 w-4 h-4 text-primary-600 border-gray-300 rounded focus:ring-primary-500" />
                <span className="text-xs text-indigo-800 dark:text-indigo-300 leading-tight">
                  I confirm that I have completed today's assigned work and CodeChef problems honestly.
                </span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
