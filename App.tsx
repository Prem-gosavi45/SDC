
import React, { useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Landing } from './pages/Landing';
import { MemberDashboard } from './pages/MemberDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminMembers } from './pages/AdminMembers';
import { AdminProfile } from './pages/AdminProfile';
import { Profile } from './pages/Profile';
import { Tasks } from './pages/Tasks';
import { CodeChef } from './pages/CodeChef';
import { SplashScreen } from './components/SplashScreen';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Layout>{children}</Layout> : <Navigate to="/" />;
};

const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  return user?.role === 'ADMIN' ? <>{children}</> : <Navigate to="/" />;
};

const AppRoutes = () => {
  const { user, isAuthenticated } = useAuth();
  
  return (
    <Routes>
      <Route path="/" element={isAuthenticated ? <Navigate to={user?.role === 'ADMIN' ? "/admin" : "/dashboard"} /> : <Landing />} />
      
      <Route path="/login/admin" element={isAuthenticated ? <Navigate to="/admin" /> : <Login loginType="ADMIN" />} />
      <Route path="/login/member" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Login loginType="MEMBER" />} />
      
      <Route path="/register" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Register />} />

      {/* Redirect old /login to root */}
      <Route path="/login" element={<Navigate to="/" />} />
      
      <Route path="/dashboard" element={
        <ProtectedRoute>
          {user?.role === 'ADMIN' ? <Navigate to="/admin" /> : <MemberDashboard />}
        </ProtectedRoute>
      } />
      
      <Route path="/tasks" element={
        <ProtectedRoute>
          <Tasks />
        </ProtectedRoute>
      } />

      <Route path="/codechef" element={
        <ProtectedRoute>
          <CodeChef />
        </ProtectedRoute>
      } />

      <Route path="/profile" element={
        <ProtectedRoute>
          <Profile />
        </ProtectedRoute>
      } />

      <Route path="/admin" element={
        <ProtectedRoute>
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        </ProtectedRoute>
      } />

      <Route path="/admin/members" element={
        <ProtectedRoute>
          <AdminRoute>
            <AdminMembers />
          </AdminRoute>
        </ProtectedRoute>
      } />
      
      <Route path="/admin/profile" element={
        <ProtectedRoute>
          <AdminRoute>
            <AdminProfile />
          </AdminRoute>
        </ProtectedRoute>
      } />

       <Route path="/admin/*" element={
        <ProtectedRoute>
          <AdminRoute>
            <AdminDashboard />
          </AdminRoute>
        </ProtectedRoute>
      } />

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />;
  }

  return (
    <Router>
      <AuthProvider>
        <DataProvider>
          <AppRoutes />
        </DataProvider>
      </AuthProvider>
    </Router>
  );
}
