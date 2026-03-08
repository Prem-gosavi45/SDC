export type Role = 'ADMIN' | 'MEMBER';
export type AuthProvider = 'LOCAL' | 'GOOGLE' | 'MICROSOFT';

export interface User {
  id: string;
  name: string;
  email: string;
  password?: string; // Hashed password
  role: Role;
  avatar?: string;
  totalScore: number;
  phone?: string;
  joinDate: string; // ISO String (createdAt)
  status: 'ACTIVE' | 'INACTIVE' | 'pending' | 'REJECTED';
  attendancePercentage: number;
  provider: AuthProvider;
  providerId?: string;
  position?: string; // e.g. Developer, Designer
}

export type AttendanceStatus = 'PRESENT' | 'ACTIVE' | 'ABSENT';

export interface Attendance {
  id: string;
  memberId: string;
  date: string; // YYYY-MM-DD
  checkInTime: string | null; // ISO String
  checkOutTime: string | null; // ISO String
  totalHours: number;
  status: AttendanceStatus;
  isActive: boolean;
}

export type TaskStatus = 'pending' | 'SUBMITTED' | 'APPROVED' | 'REJECTED';
export type TaskPriority = 'HIGH' | 'MEDIUM' | 'LOW';

export interface Task {
  id: string;
  title: string;
  description: string;
  assignedTo: string; // memberId
  status: TaskStatus;
  points: number;
  assignedBy: string; // adminId
  dueDate: string; // YYYY-MM-DD
  priority: TaskPriority;
  proofImage?: string;
}

export interface CodeChefProblem {
  id: string;
  title: string;
  description: string;
  link?: string;
  screenshot: string;
  status: 'pending' | 'APPROVED' | 'REJECTED';
  remarks?: string;
  submissionTime?: string;
}

export interface CodeChefSubmission {
  id: string;
  memberId: string;
  date: string; // YYYY-MM-DD
  problems: CodeChefProblem[];
  status: 'pending' | 'APPROVED' | 'REJECTED' | 'PARTIAL';
  totalPoints: number;
  submissionTime: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  token: string | null;
}