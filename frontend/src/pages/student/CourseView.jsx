import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, BookOpen, Brain, FileQuestion, Play, Users, Star, ChevronRight } from 'lucide-react'
import { getCourse, enrollCourse, unenrollCourse } from '../../api/courses'

export default function CourseView() {
  const { courseId } = useParams()
  const navigate = useNavigate()
  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)
  const [enrolling, setEnrolling] = useState(false)

  useEffect(() => {
    loadCourse()
  }, [courseId])

  const loadCourse = async () => {
    try {
      const response = await getCourse(courseId)
      setCourse(response.data)
    } catch (error) {
      console.error('Error loading course:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleEnroll = async () => {
    setEnrolling(true)
    try {
      await enrollCourse(courseId)
      setCourse({ ...course, is_enrolled: true })
    } catch (error) {
      console.error('Error enrolling:', error)
    } finally {
      setEnrolling(false)
    }
  }

  const levelLabels = {
    beginner: 'Начальный (A1)',
    elementary: 'Элементарный (A2)',
    intermediate: 'Средний (B1)',
    upper_intermediate: 'Выше среднего (B2)',
    advanced: 'Продвинутый (C1)'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!course) {
    return <div className="text-center py-12 text-gray-500">Курс не найден</div>
  }

  return (
    <div>
      {/* Header */}
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
        <ArrowLeft className="w-5 h-5" />
        Назад
      </button>

      {/* Course Info */}
      <div className="card p-6 mb-6">
        <div className="flex flex-col md:flex-row gap-6">
          <div className="w-32 h-32 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
            <BookOpen className="w-16 h-16 text-white" />
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="badge badge-blue">{levelLabels[course.level] || course.level}</span>
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{course.title}</h1>
            <p className="text-gray-600 mb-4">{course.description}</p>
            <div className="flex items-center gap-6 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <BookOpen className="w-4 h-4" />
                {course.lessons?.length || 0} уроков
              </span>
              <span className="flex items-center gap-1">
                <Brain className="w-4 h-4" />
                {course.flashcard_sets?.length || 0} наборов карточек
              </span>
              <span className="flex items-center gap-1">
                <FileQuestion className="w-4 h-4" />
                {course.tests?.length || 0} тестов
              </span>
              <span className="flex items-center gap-1">
                <Star className="w-4 h-4 text-yellow-500" />
                4.7
              </span>
            </div>
          </div>
          <div>
            {course.is_enrolled ? (
              <span className="btn-secondary">Вы записаны</span>
            ) : (
              <button onClick={handleEnroll} disabled={enrolling} className="btn-primary">
                {enrolling ? 'Загрузка...' : 'Записаться на курс'}
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Lessons */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="p-4 border-b border-gray-200">
              <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                Уроки
              </h2>
            </div>

            {course.lessons?.length > 0 ? (
              <div className="divide-y divide-gray-100">
                {course.lessons.map((lesson, index) => (
                  <Link
                    key={lesson.id}
                    to={course.is_enrolled ? `/student/course/${courseId}/lesson/${lesson.id}` : '#'}
                    className={`flex items-center gap-4 p-4 ${course.is_enrolled ? 'hover:bg-gray-50' : 'opacity-60 cursor-not-allowed'}`}
                    onClick={(e) => !course.is_enrolled && e.preventDefault()}
                  >
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-medium">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-gray-900">{lesson.title}</h3>
                    </div>
                    {course.is_enrolled && <Play className="w-5 h-5 text-gray-400" />}
                  </Link>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-gray-500">Уроков пока нет</div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Flashcards */}
          <div className="card">
            <div className="p-4 border-b border-gray-200">
              <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                <Brain className="w-5 h-5 text-purple-600" />
                Карточки
              </h2>
            </div>
            {course.flashcard_sets?.length > 0 ? (
              <div className="divide-y divide-gray-100">
                {course.flashcard_sets.map((set) => (
                  <Link
                    key={set.id}
                    to={course.is_enrolled ? `/student/course/${courseId}/flashcards/${set.id}` : '#'}
                    className={`flex items-center gap-3 p-4 ${course.is_enrolled ? 'hover:bg-gray-50' : 'opacity-60'}`}
                    onClick={(e) => !course.is_enrolled && e.preventDefault()}
                  >
                    <Brain className="w-5 h-5 text-purple-600" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 text-sm truncate">{set.title}</p>
                      <p className="text-xs text-gray-500">{set.cards_count} карточек</p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="p-4 text-center text-sm text-gray-500">Карточек пока нет</div>
            )}
          </div>

          {/* Tests */}
          <div className="card">
            <div className="p-4 border-b border-gray-200">
              <h2 className="font-semibold text-gray-900 flex items-center gap-2">
                <FileQuestion className="w-5 h-5 text-green-600" />
                Тесты
              </h2>
            </div>
            {course.tests?.length > 0 ? (
              <div className="divide-y divide-gray-100">
                {course.tests.map((test) => (
                  <Link
                    key={test.id}
                    to={course.is_enrolled ? `/student/course/${courseId}/test/${test.id}` : '#'}
                    className={`flex items-center gap-3 p-4 ${course.is_enrolled ? 'hover:bg-gray-50' : 'opacity-60'}`}
                    onClick={(e) => !course.is_enrolled && e.preventDefault()}
                  >
                    <FileQuestion className="w-5 h-5 text-green-600" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 text-sm truncate">{test.title}</p>
                      <p className="text-xs text-gray-500">{test.questions_count} вопросов</p>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="p-4 text-center text-sm text-gray-500">Тестов пока нет</div>
            )}
          </div>
        </div>
      </div>

      {/* Enroll Banner */}
      {!course.is_enrolled && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-lg">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <p className="text-gray-600">Запишитесь на курс, чтобы получить доступ к материалам</p>
            <button onClick={handleEnroll} disabled={enrolling} className="btn-primary">
              {enrolling ? 'Загрузка...' : 'Записаться на курс'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
