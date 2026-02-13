import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, Plus, Search, Eye, EyeOff, Users, Trash2, Edit } from 'lucide-react'
import { getCourses, deleteCourse } from '../../api/courses'

export default function TeacherCourses() {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    loadCourses()
  }, [])

  const loadCourses = async () => {
    try {
      const response = await getCourses()
      setCourses(response.data)
    } catch (error) {
      console.error('Error loading courses:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (courseId) => {
    if (!confirm('Вы уверены, что хотите удалить этот курс?')) return
    
    try {
      await deleteCourse(courseId)
      setCourses(courses.filter(c => c.id !== courseId))
    } catch (error) {
      console.error('Error deleting course:', error)
    }
  }

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          course.description.toLowerCase().includes(searchQuery.toLowerCase())
    
    if (filter === 'published') return matchesSearch && course.is_published
    if (filter === 'draft') return matchesSearch && !course.is_published
    return matchesSearch
  })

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
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Мои курсы</h1>
          <p className="text-gray-500 mt-1">Управляйте своими курсами</p>
        </div>
        <Link to="/teacher/course/new" className="btn-primary flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Создать курс
        </Link>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Поиск курсов..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <div className="flex gap-2">
            {[
              { value: 'all', label: 'Все' },
              { value: 'published', label: 'Опубликованные' },
              { value: 'draft', label: 'Черновики' },
            ].map((option) => (
              <button
                key={option.value}
                onClick={() => setFilter(option.value)}
                className={filter === option.value ? 'btn-primary' : 'btn-secondary'}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Courses */}
      {filteredCourses.length > 0 ? (
        <div className="space-y-4">
          {filteredCourses.map((course) => (
            <div key={course.id} className="card card-hover p-4">
              <div className="flex items-start gap-4">
                <div className="w-20 h-20 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <BookOpen className="w-8 h-8 text-blue-600" />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`badge ${course.is_published ? 'badge-green' : 'badge-yellow'}`}>
                      {course.is_published ? (
                        <><Eye className="w-3 h-3 mr-1" /> Опубликован</>
                      ) : (
                        <><EyeOff className="w-3 h-3 mr-1" /> Черновик</>
                      )}
                    </span>
                    <span className="badge badge-gray">{levelLabels[course.level] || course.level}</span>
                  </div>
                  <h3 className="font-semibold text-lg text-gray-900">{course.title}</h3>
                  <p className="text-gray-500 text-sm line-clamp-1">{course.description}</p>
                  <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                    <span>{course.lessons_count} уроков</span>
                    <span className="flex items-center gap-1">
                      <Users className="w-4 h-4" />
                      {course.students_count} студентов
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Link
                    to={`/teacher/course/${course.id}`}
                    className="btn-secondary flex items-center gap-2"
                  >
                    <Edit className="w-4 h-4" />
                    Редактировать
                  </Link>
                  <button
                    onClick={() => handleDelete(course.id)}
                    className="p-2.5 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card p-12 text-center">
          <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchQuery || filter !== 'all' ? 'Курсы не найдены' : 'У вас пока нет курсов'}
          </h3>
          {!searchQuery && filter === 'all' && (
            <Link to="/teacher/course/new" className="btn-primary inline-flex items-center gap-2 mt-4">
              <Plus className="w-5 h-5" />
              Создать первый курс
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
