import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Clock, Play, ChevronRight, Star } from 'lucide-react'
import { getMyCourses } from '../../api/courses'

export default function MyCourses() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('current')

  useEffect(() => {
    loadCourses()
  }, [])

  const loadCourses = async () => {
    try {
      const response = await getMyCourses()
      setCourses(response.data)
    } catch (error) {
      console.error('Error loading courses:', error)
    } finally {
      setLoading(false)
    }
  }

  const levelLabels = {
    beginner: 'Начальный',
    elementary: 'Элементарный',
    intermediate: 'Средний',
    upper_intermediate: 'Выше среднего',
    advanced: 'Продвинутый'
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
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Мое обучение</h1>
        <Link to="/student/courses" className="btn-outline flex items-center gap-2">
          Найти курсы
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <div className="flex gap-4">
          <button
            onClick={() => setActiveTab('current')}
            className={activeTab === 'current' ? 'tab-active' : 'tab'}
          >
            Текущие
          </button>
          <button
            onClick={() => setActiveTab('completed')}
            className={activeTab === 'completed' ? 'tab-active' : 'tab'}
          >
            Завершенные
          </button>
        </div>
      </div>

      {/* Courses */}
      {courses.length > 0 ? (
        <div className="space-y-4">
          {courses.map((course) => (
            <Link
              key={course.id}
              to={`/student/course/${course.id}`}
              className="card card-hover flex items-center gap-6 p-4 group"
            >
              <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <BookOpen className="w-10 h-10 text-white" />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="badge badge-blue">{levelLabels[course.level] || course.level}</span>
                </div>
                <h3 className="font-semibold text-lg text-gray-900 truncate">{course.title}</h3>
                <p className="text-gray-500 text-sm truncate">{course.description}</p>
                <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                  <span className="flex items-center gap-1">
                    <BookOpen className="w-4 h-4" />
                    {course.lessons_count} уроков
                  </span>
                  <span className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-500" />
                    4.7
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-end gap-2">
                <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Play className="w-5 h-5 text-white ml-0.5" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="card p-12 text-center">
          <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Вы пока не записаны на курсы</h3>
          <p className="text-gray-500 mb-6">Найдите интересующий вас курс и начните обучение</p>
          <Link to="/student/courses" className="btn-primary inline-flex items-center gap-2">
            Найти курсы
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      )}
    </div>
  )
}
