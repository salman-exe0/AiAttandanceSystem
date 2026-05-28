import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'

// Placeholder imports for pages
import Landing from './pages/Landing'
import Login from './pages/Login'
import Dashboard from './pages/teacher/Dashboard'
import TakeAttendance from './pages/teacher/TakeAttendance';
import ManualAttendance from './pages/teacher/ManualAttendance';
import AttendanceRecords from './pages/teacher/AttendanceRecords'
import RegisterStudent from './pages/teacher/RegisterStudent'
import ExportAttendance from './pages/teacher/ExportAttendance'
import ManageClasses from './pages/teacher/ManageClasses';
import StudentDashboard from './pages/student/StudentDashboard'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { SettingsProvider } from './context/SettingsContext'

import SuperAdminDashboard from './pages/admin/SuperAdminDashboard'
import ManageSettings from './pages/admin/ManageSettings'
import ManageTeachers from './pages/admin/ManageTeachers'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5, // 5 minutes
    },
  },
})

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <SettingsProvider>
            <Toaster position="top-right" />
            <Routes>
              <Route path="/" element={<Landing />} />
              <Route path="/login" element={<Login />} />

              {/* Admin Routes */}
              <Route path="/admin" element={<ProtectedRoute role="admin" />}>
                <Route path="dashboard" element={<SuperAdminDashboard />} />
                <Route path="settings" element={<ManageSettings />} />
                <Route path="teachers" element={<ManageTeachers />} />
              </Route>

              {/* Teacher Routes */}
              <Route path="/teacher" element={<ProtectedRoute role="teacher" />}>
                <Route path="dashboard" element={<Dashboard />} />
                <Route path="classes" element={<ManageClasses />} />
                <Route path="take-attendance" element={<TakeAttendance />} />
                <Route path="manual-attendance" element={<ManualAttendance />} />
                <Route path="records" element={<AttendanceRecords />} />
                <Route path="register-student" element={<RegisterStudent />} />
                <Route path="export" element={<ExportAttendance />} />
              </Route>

              {/* Student Routes */}
              <Route path="/student" element={<ProtectedRoute role="student" />}>
                <Route path="dashboard" element={<StudentDashboard />} />
              </Route>
            </Routes>
          </SettingsProvider>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  )
}

export default App
