import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';
import { API_URL } from "../constants";
import { User, Task, Attendance, CodeChefSubmission } from '../types';

interface DataContextType {
  users: User[];
  tasks: Task[];
  attendance: Attendance[];
  codeChef: CodeChefSubmission[];
  loading: boolean;
  refreshData: () => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [codeChef, setCodeChef] = useState<CodeChefSubmission[]>([]);
  const [loading, setLoading] = useState(true);

  // ---------- UNIVERSAL API CALL ----------
  const callAPI = async (payload: any) => {
    const res = await fetch(API_URL, {
      method: "POST",
      body: JSON.stringify(payload),
    });
    return await res.json();
  };

  // ---------- FETCH USERS ----------
  const loadUsers = async () => {
    const res = await callAPI({ action: "listUsers" });
    if (res.success) {
      setUsers(
        res.users.map((u: any) => ({
          id: u.uid,
          name: u.name,
          email: u.email,
          password: u.password,
          role: u.role || "member",
          status: u.status || "pending",
          active: u.active === true || u.active === "true",
          avatar: u.avatar || "",
          phone: u.phone || "",
          position: u.position || "",
          provider: u.provider || "LOCAL",
          totalScore: Number(u.totalScore || 0),
        }))
      );
    }
  };

  // ---------- FETCH TASKS ----------
  const loadTasks = async () => {
    const res = await callAPI({ action: "getAllTasks" });
    if (res.success) {
      setTasks(
        res.tasks.map((t: any) => ({
          id: t.taskId,
          assignedTo: t.uid,
          title: t.task,
          status: t.status,
          photoURL: t.photoURL,
          points: Number(t.points || 0),
          dueDate: t.dueDate,
          description: t.description,
        }))
      );
    }
  };

  // ---------- FETCH ATTENDANCE ----------
  const loadAttendance = async () => {
    const res = await callAPI({ action: "getAttendance" });
    if (res.success) {
      setAttendance(
        res.records.map((r: any) => ({
          id: r.id,
          uid: r.uid,
          date: r.date,
          checkIn: r.checkIn,
          checkOut: r.checkOut,
          isActive: !r.checkOut,
          status: r.checkOut ? "PRESENT" : "ACTIVE",
        }))
      );
    }
  };

  // ---------- FETCH CODECHEF ----------
  const loadCodeChef = async () => {
    const res = await callAPI({ action: "getCodeChef" });
    if (res.success) {
      setCodeChef(
        res.submissions.map((s: any) => ({
          id: s.id,
          uid: s.uid,
          problem: s.problem,
          photoURL: s.photoURL,
          status: s.status,
          points: Number(s.points || 0),
        }))
      );
    }
  };

  // ---------- Refresh All ----------
  const refreshData = async () => {
    setLoading(true);
    await loadUsers();
    await loadTasks();
    await loadAttendance();
    await loadCodeChef();
    setLoading(false);
  };

  useEffect(() => {
    refreshData();
  }, []);

  const value = useMemo(
    () => ({
      users,
      tasks,
      attendance,
      codeChef,
      loading,
      refreshData,
    }),
    [users, tasks, attendance, codeChef, loading]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error("useData must be used within DataProvider");
  return context;
};