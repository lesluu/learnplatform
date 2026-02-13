import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Trophy, Clock, CheckCircle, ChevronRight, Play } from 'lucide-react'
import { getStudentDashboard } from '../../api/courses'

export default function StudentDashboard() {
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboard()
  }, [])

  const loadDashboard = async () => {
    try {
      const response = await getStudentDashboard()
      setDashboard(response.data)
    } catch (error) {
      console.error('Error loading dashboard:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Мое обучение</h1>
        <p className="text-gray-500 mt-1">Продолжайте изучение английского языка</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{dashboard?.total_courses || 0}</div>
              <div className="text-sm text-gray-500">Курсов</div>
            </div>
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{dashboard?.in_progress_courses || 0}</div>
              <div className="text-sm text-gray-500">В процессе</div>
            </div>
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{dashboard?.completed_courses || 0}</div>
              <div className="text-sm text-gray-500">Завершено</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Continue Learning */}
        <div className="card">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Продолжить обучение</h2>
            <Link to="/student/my-courses" className="text-blue-600 hover:text-blue-700 text-sm flex items-center gap-1">
              Все курсы
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          {dashboard?.recent_courses?.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {dashboard.recent_courses.slice(0, 3).map((course) => (
                <Link
                  key={course.id}
                  to={`/student/course/${course.id}`}
                  className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors group"
                >
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-6 h-6 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-gray-900 truncate">{course.title}</h3>
                    <p className="text-sm text-gray-500">{course.lessons_count} уроков</p>
                  </div>
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                    <Play className="w-4 h-4 text-white ml-0.5" />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center">
              <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">Вы пока не записаны на курсы</p>
              <Link to="/student/courses" className="btn-primary inline-flex items-center gap-2">
                Найти курсы
              </Link>
            </div>
          )}
        </div>

        {/* Recent Tests */}
        <div className="card">
          <div className="p-4 border-b border-gray-200">
            <h2 className="font-semibold text-gray-900">Результаты тестов</h2>
          </div>

          {dashboard?.recent_tests?.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {dashboard.recent_tests.map((attempt) => (
                <div
                  key={attempt.id}
                  className="flex items-center gap-4 p-4"
                >
                  <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${
                    attempt.passed ? 'bg-green-100' : 'bg-red-100'
                  }`}>
                    <Trophy className={`w-6 h-6 ${attempt.passed ? 'text-green-600' : 'text-red-600'}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-gray-900 truncate">{attempt.test_title}</h3>
                    <p className="text-sm text-gray-500">{attempt.score}/{attempt.max_score} баллов</p>
                  </div>
                  <div className={`text-xl font-bold ${attempt.passed ? 'text-green-600' : 'text-red-600'}`}>
                    {Math.round(attempt.percentage)}%
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center">
              <Trophy className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Вы пока не проходили тесты</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
