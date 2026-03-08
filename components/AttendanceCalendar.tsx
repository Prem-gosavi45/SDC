import React, { useMemo } from 'react';
import { Attendance } from '../types';
import { 
  format, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval, 
  isSameMonth, 
  isSameDay, 
  isToday,
  differenceInMinutes,
  parseISO
} from 'date-fns';

interface AttendanceCalendarProps {
  attendanceData: Attendance[];
  currentDate?: Date;
}

export const AttendanceCalendar: React.FC<AttendanceCalendarProps> = ({ attendanceData, currentDate = new Date() }) => {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  
  // Generate all days for the grid
  const days = useMemo(() => {
    return eachDayOfInterval({ start: monthStart, end: monthEnd });
  }, [monthStart, monthEnd]);

  const getRecordForDay = (day: Date) => {
    return attendanceData.find(a => isSameDay(new Date(a.date), day));
  };

  const formatDuration = (start: string, end: string) => {
    const minutes = differenceInMinutes(parseISO(end), parseISO(start));
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return `${h}h ${m}m`;
  };

  const getStatusStyles = (record: Attendance | undefined, isDayToday: boolean) => {
    const base = "min-h-[100px] w-full p-2 border border-slate-100 dark:border-slate-800 flex flex-col items-start justify-between transition-all duration-200 relative";
    // Blue border for today
    const border = isDayToday ? "ring-2 ring-inset ring-blue-500 z-10" : "";
    
    if (!record) {
        // Absent (if past) or Empty (if future)
        // Note: Simple logic: if no record and day is past, maybe red? 
        // But user requirement: "If no check-in -> Red (Absent)" implies mainly for past days.
        // For visual cleanliness, we'll keep empty days white/slate unless explicitly marked absent by admin, 
        // but here we simulate 'Absent' if it's in the past and not a weekend (simplified).
        // Let's stick to the color coding requested: Red for Absent.
        const isPast = new Date() > new Date(new Date().setHours(0,0,0,0)); // simplified past check
        // We won't mark future days as absent
        return `${base} ${border} bg-white dark:bg-slate-900`; 
    }

    if (record.isActive) {
        return `${base} ${border} bg-yellow-50 dark:bg-yellow-900/10 border-yellow-200 dark:border-yellow-900/50`;
    }

    if (record.status === 'PRESENT') {
        return `${base} ${border} bg-green-50 dark:bg-green-900/10 border-green-200 dark:border-green-900/50`;
    }
    
    return `${base} ${border} bg-white dark:bg-slate-900`;
  };

  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden">
      <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">Attendance Calendar</h3>
        <span className="text-sm font-medium text-slate-500 capitalize">{format(currentDate, 'MMMM yyyy')}</span>
      </div>

      <div className="grid grid-cols-7 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-800">
        {dayLabels.map(day => (
          <div key={day} className="py-2 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 bg-slate-100 dark:bg-slate-800 gap-px border-l border-slate-100 dark:border-slate-800">
        {/* Empty cells for offset */}
        {Array.from({ length: monthStart.getDay() }).map((_, i) => (
          <div key={`empty-${i}`} className="bg-white dark:bg-slate-900 min-h-[100px]" />
        ))}

        {days.map(day => {
          const record = getRecordForDay(day);
          const isDayToday = isToday(day);
          const isPast = day < new Date(new Date().setHours(0,0,0,0));
          
          // Determine status for text color
          let statusColor = "text-slate-900 dark:text-white";
          if (record?.status === 'PRESENT') statusColor = "text-green-700 dark:text-green-400";
          if (record?.isActive) statusColor = "text-yellow-700 dark:text-yellow-400";
          
          return (
            <div key={day.toString()} className={getStatusStyles(record, isDayToday)}>
              <div className="flex justify-between w-full">
                <span className={`text-sm font-semibold ${isDayToday ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500'}`}>
                  {format(day, 'd')}
                </span>
                {record && (
                  <div className={`h-2 w-2 rounded-full ${record.isActive ? 'bg-yellow-400 animate-pulse' : 'bg-green-500'}`}></div>
                )}
                {!record && isPast && !isSameDay(day, new Date()) && (
                  <div className="h-2 w-2 rounded-full bg-red-400"></div>
                )}
              </div>

              <div className="mt-1 w-full space-y-0.5">
                {record ? (
                   <>
                     {record.checkInTime && (
                       <div className="text-[10px] text-slate-500 flex justify-between">
                         <span>In:</span>
                         <span className="font-medium text-slate-700 dark:text-slate-300">
                           {format(parseISO(record.checkInTime), 'hh:mm a')}
                         </span>
                       </div>
                     )}
                     {record.checkOutTime ? (
                       <>
                         <div className="text-[10px] text-slate-500 flex justify-between">
                           <span>Out:</span>
                           <span className="font-medium text-slate-700 dark:text-slate-300">
                             {format(parseISO(record.checkOutTime), 'hh:mm a')}
                           </span>
                         </div>
                         <div className={`text-xs font-bold mt-1 text-right ${statusColor}`}>
                           {formatDuration(record.checkInTime!, record.checkOutTime)}
                         </div>
                       </>
                     ) : (
                       <div className="text-xs font-bold text-yellow-600 dark:text-yellow-400 mt-2 text-center bg-yellow-100 dark:bg-yellow-900/30 rounded py-0.5">
                         In Progress
                       </div>
                     )}
                   </>
                ) : (
                  isPast && (
                     <div className="flex h-full items-end justify-center">
                        <span className="text-[10px] font-medium text-red-400 bg-red-50 dark:bg-red-900/20 px-1.5 py-0.5 rounded">Absent</span>
                     </div>
                  )
                )}
              </div>
            </div>
          );
        })}
      </div>
      
      <div className="flex items-center justify-end space-x-4 p-4 text-xs bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center">
          <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
          <span className="text-slate-600 dark:text-slate-400">Present</span>
        </div>
        <div className="flex items-center">
          <div className="w-2 h-2 rounded-full bg-yellow-400 mr-2"></div>
          <span className="text-slate-600 dark:text-slate-400">Active</span>
        </div>
        <div className="flex items-center">
          <div className="w-2 h-2 rounded-full bg-red-400 mr-2"></div>
          <span className="text-slate-600 dark:text-slate-400">Absent</span>
        </div>
      </div>
    </div>
  );
};