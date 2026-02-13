import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Users, Eye, EyeOff, Plus, ChevronRight, Clock } from 'lucide-react'
import { getTeacherDashboard } from '../../api/courses'

export default function TeacherDashboard() {
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDashboard()
  }, [])

  const loadDashboard = async () => {
    try {
      const response = await getTeacherDashboard()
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
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Панель управления</h1>
          <p className="text-gray-500 mt-1">Управляйте своими курсами и отслеживайте прогресс учеников</p>
        </div>
        <Link to="/teacher/course/new" className="btn-primary flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Создать курс
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{dashboard?.total_courses || 0}</div>
              <div className="text-sm text-gray-500">Всего курсов</div>
            </div>
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Eye className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{dashboard?.published_courses || 0}</div>
              <div className="text-sm text-gray-500">Опубликовано</div>
            </div>
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{dashboard?.draft_courses || 0}</div>
              <div className="text-sm text-gray-500">Черновиков</div>
            </div>
          </div>
        </div>
        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{dashboard?.total_students || 0}</div>
              <div className="text-sm text-gray-500">Учеников</div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Courses */}
      <div className="card">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">Последние курсы</h2>
          <Link to="/teacher/courses" className="text-blue-600 hover:text-blue-700 text-sm flex items-center gap-1">
            Все курсы
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {dashboard?.recent_courses?.length > 0 ? (
          <div className="divide-y divide-gray-100">
            {dashboard.recent_courses.map((course) => (
              <Link
                key={course.id}
                to={`/teacher/course/${course.id}`}
                className="flex items-center gap-4 p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <BookOpen className="w-6 h-6 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium text-gray-900 truncate">{course.title}</h3>
                  <p className="text-sm text-gray-500 truncate">{course.description}</p>
                </div>
                <div className="flex items-center gap-4">
                  <span className={`badge ${course.is_published ? 'badge-green' : 'badge-yellow'}`}>
                    {course.is_published ? 'Опубликован' : 'Черновик'}
                  </span>
                  <span className="text-sm text-gray-500">{course.lessons_count} уроков</span>
                  <span className="text-sm text-gray-500 flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {course.students_count}
                  </span>
                </div>
                <ChevronRight className="w-5 h-5 text-gray-400" />
              </Link>
            ))}
          </div>
        ) : (
          <div className="p-8 text-center">
            <BookOpen className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 mb-4">У вас пока нет курсов</p>
            <Link to="/teacher/course/new" className="btn-primary inline-flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Создать первый курс
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
