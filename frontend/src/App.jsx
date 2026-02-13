import { Routes, Route, Navigate } from 'react-router-dom'
import useAuthStore from './store/authStore'

import MainLayout from './components/layout/MainLayout'

import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'

import StudentDashboard from './pages/student/StudentDashboard'
import AvailableCourses from './pages/student/AvailableCourses'
import MyCourses from './pages/student/MyCourses'
import CourseView from './pages/student/CourseView'
import LessonView from './pages/student/LessonView'
import FlashcardPractice from './pages/student/FlashcardPractice'
import TestTake from './pages/student/TestTake'

import TeacherDashboard from './pages/teacher/TeacherDashboard'
import TeacherCourses from './pages/teacher/TeacherCourses'
import CourseEditor from './pages/teacher/CourseEditor'
import LessonEditor from './pages/teacher/LessonEditor'
import FlashcardSetEditor from './pages/teacher/FlashcardSetEditor'
import TestEditor from './pages/teacher/TestEditor'

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user } = useAuthStore()
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }
  
  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/" replace />
  }
  
  return children
}

function App() {
  const { isAuthenticated, user } = useAuthStore()

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={
        isAuthenticated ? <Navigate to={user?.role === 'teacher' ? '/teacher' : '/student'} replace /> : <LoginPage />
      } />
      <Route path="/register" element={
        isAuthenticated ? <Navigate to={user?.role === 'teacher' ? '/teacher' : '/student'} replace /> : <RegisterPage />
      } />

      {/* Student Routes */}
      <Route path="/student" element={
        <ProtectedRoute allowedRoles={['student']}>
          <MainLayout />
        </ProtectedRoute>
      }>
        <Route index element={<StudentDashboard />} />
        <Route path="courses" element={<AvailableCourses />} />
        <Route path="my-courses" element={<MyCourses />} />
        <Route path="course/:courseId" element={<CourseView />} />
        <Route path="course/:courseId/lesson/:lessonId" element={<LessonView />} />
        <Route path="course/:courseId/flashcards/:setId" element={<FlashcardPractice />} />
        <Route path="course/:courseId/test/:testId" element={<TestTake />} />
      </Route>

      {/* Teacher Routes */}
      <Route path="/teacher" element={
        <ProtectedRoute allowedRoles={['teacher']}>
          <MainLayout />
        </ProtectedRoute>
      }>
        <Route index element={<TeacherDashboard />} />
        <Route path="courses" element={<TeacherCourses />} />
        <Route path="course/new" element={<CourseEditor />} />
        <Route path="course/:courseId" element={<CourseEditor />} />
        <Route path="course/:courseId/lesson/new" element={<LessonEditor />} />
        <Route path="course/:courseId/lesson/:lessonId" element={<LessonEditor />} />
        <Route path="course/:courseId/flashcard-set/new" element={<FlashcardSetEditor />} />
        <Route path="course/:courseId/flashcard-set/:setId" element={<FlashcardSetEditor />} />
        <Route path="course/:courseId/test/new" element={<TestEditor />} />
        <Route path="course/:courseId/test/:testId" element={<TestEditor />} />
      </Route>

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
