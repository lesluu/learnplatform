import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Search, Users, Clock, CheckCircle, Star, Filter } from 'lucide-react'
import { getAvailableCourses, enrollCourse } from '../../api/courses'

export default function AvailableCourses() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [levelFilter, setLevelFilter] = useState('all')
  const [enrolling, setEnrolling] = useState(null)

  useEffect(() => {
    loadCourses()
  }, [])

  const loadCourses = async () => {
    try {
      const response = await getAvailableCourses()
      setCourses(response.data)
    } catch (error) {
      console.error('Error loading courses:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleEnroll = async (courseId, e) => {
    e.preventDefault()
    e.stopPropagation()
    setEnrolling(courseId)
    
    try {
      await enrollCourse(courseId)
      setCourses(courses.map(c => 
        c.id === courseId ? { ...c, is_enrolled: true } : c
      ))
    } catch (error) {
      console.error('Error enrolling:', error)
    } finally {
      setEnrolling(null)
    }
  }

  const levelOptions = [
    { value: 'all', label: 'Все уровни' },
    { value: 'beginner', label: 'Начальный' },
    { value: 'elementary', label: 'Элементарный' },
    { value: 'intermediate', label: 'Средний' },
    { value: 'upper_intermediate', label: 'Выше среднего' },
    { value: 'advanced', label: 'Продвинутый' },
  ]

  const levelLabels = {
    beginner: 'Начальный',
    elementary: 'Элементарный',
    intermediate: 'Средний',
    upper_intermediate: 'Выше среднего',
    advanced: 'Продвинутый'
  }

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          course.description.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesLevel = levelFilter === 'all' || course.level === levelFilter
    return matchesSearch && matchesLevel
  })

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
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Каталог курсов</h1>
        <p className="text-gray-500 mt-1">Выберите курс и начните обучение</p>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Поиск по курсам"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="input-field w-48"
            >
              {levelOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Courses */}
      {filteredCourses.length > 0 ? (
        <div className="space-y-4">
          {filteredCourses.map((course) => (
            <Link
              key={course.id}
              to={`/student/course/${course.id}`}
              className="card card-hover flex items-start gap-6 p-4"
            >
              <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
                <BookOpen className="w-10 h-10 text-white" />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="badge badge-blue">{levelLabels[course.level] || course.level}</span>
                  {course.is_enrolled && (
                    <span className="badge badge-green flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      Записан
                    </span>
                  )}
                </div>
                <h3 className="font-semibold text-lg text-gray-900">{course.title}</h3>
                <p className="text-gray-500 text-sm line-clamp-2 mt-1">{course.description}</p>
                <div className="flex items-center gap-4 mt-3 text-sm text-gray-500">
                  <span className="flex items-center gap-1">
                    <BookOpen className="w-4 h-4" />
                    {course.lessons_count} уроков
                  </span>
                  <span className="flex items-center gap-1">
                    <Users className="w-4 h-4" />
                    {course.students_count} студентов
                  </span>
                  <span className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-500" />
                    4.7
                  </span>
                </div>
              </div>

              <div className="flex-shrink-0">
                {!course.is_enrolled && (
                  <button
                    onClick={(e) => handleEnroll(course.id, e)}
                    disabled={enrolling === course.id}
                    className="btn-primary"
                  >
                    {enrolling === course.id ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      'Записаться'
                    )}
                  </button>
                )}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="card p-12 text-center">
          <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Курсы не найдены</h3>
          <p className="text-gray-500">Попробуйте изменить параметры поиска</p>
        </div>
      )}
    </div>
  )
}
