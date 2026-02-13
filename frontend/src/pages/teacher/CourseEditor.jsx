import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Save, Eye, EyeOff, Plus, BookOpen, Brain, FileQuestion, Trash2, Edit } from 'lucide-react'
import { 
  getCourse, createCourse, updateCourse, 
  getLessons, getFlashcardSets, getTests,
  deleteLesson, deleteFlashcardSet, deleteTest
} from '../../api/courses'

export default function CourseEditor() {
  const { courseId } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(courseId)

  const [loading, setLoading] = useState(isEditing)
  const [saving, setSaving] = useState(false)
  const [activeTab, setActiveTab] = useState('info')
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    level: 'beginner',
    is_published: false
  })

  const [lessons, setLessons] = useState([])
  const [flashcardSets, setFlashcardSets] = useState([])
  const [tests, setTests] = useState([])

  useEffect(() => {
    if (isEditing) {
      loadCourse()
    }
  }, [courseId])

  const loadCourse = async () => {
    try {
      const [courseRes, lessonsRes, flashcardsRes, testsRes] = await Promise.all([
        getCourse(courseId),
        getLessons(courseId),
        getFlashcardSets(courseId),
        getTests(courseId)
      ])
      
      setFormData({
        title: courseRes.data.title,
        description: courseRes.data.description,
        level: courseRes.data.level,
        is_published: courseRes.data.is_published
      })
      setLessons(lessonsRes.data)
      setFlashcardSets(flashcardsRes.data)
      setTests(testsRes.data)
    } catch (error) {
      console.error('Error loading course:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)

    try {
      if (isEditing) {
        await updateCourse(courseId, formData)
      } else {
        const response = await createCourse(formData)
        navigate(`/teacher/course/${response.data.id}`)
      }
    } catch (error) {
      console.error('Error saving course:', error)
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteLesson = async (lessonId) => {
    if (!confirm('Удалить этот урок?')) return
    try {
      await deleteLesson(courseId, lessonId)
      setLessons(lessons.filter(l => l.id !== lessonId))
    } catch (error) {
      console.error('Error deleting lesson:', error)
    }
  }

  const handleDeleteFlashcardSet = async (setId) => {
    if (!confirm('Удалить этот набор карточек?')) return
    try {
      await deleteFlashcardSet(courseId, setId)
      setFlashcardSets(flashcardSets.filter(s => s.id !== setId))
    } catch (error) {
      console.error('Error deleting flashcard set:', error)
    }
  }

  const handleDeleteTest = async (testId) => {
    if (!confirm('Удалить этот тест?')) return
    try {
      await deleteTest(courseId, testId)
      setTests(tests.filter(t => t.id !== testId))
    } catch (error) {
      console.error('Error deleting test:', error)
    }
  }

  const levelOptions = [
    { value: 'beginner', label: 'Начальный (A1)' },
    { value: 'elementary', label: 'Элементарный (A2)' },
    { value: 'intermediate', label: 'Средний (B1)' },
    { value: 'upper_intermediate', label: 'Выше среднего (B2)' },
    { value: 'advanced', label: 'Продвинутый (C1)' },
  ]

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
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate('/teacher/courses')}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <h1 className="text-2xl font-bold text-gray-900">
          {isEditing ? 'Редактирование курса' : 'Новый курс'}
        </h1>
      </div>

      {/* Tabs */}
      {isEditing && (
        <div className="border-b border-gray-200 mb-6">
          <div className="flex gap-4">
            {[
              { id: 'info', label: 'Информация' },
              { id: 'lessons', label: 'Уроки', count: lessons.length },
              { id: 'flashcards', label: 'Карточки', count: flashcardSets.length },
              { id: 'tests', label: 'Тесты', count: tests.length },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={activeTab === tab.id ? 'tab-active' : 'tab'}
              >
                {tab.label}
                {tab.count !== undefined && (
                  <span className="ml-2 text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full">
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Info Tab */}
      {(activeTab === 'info' || !isEditing) && (
        <form onSubmit={handleSubmit} className="card p-6 max-w-2xl">
          <div className="space-y-6">
            <div>
              <label className="label">Название курса *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Например: English for Beginners"
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="label">Описание *</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Опишите, чему научатся ученики..."
                className="input-field min-h-[120px] resize-y"
                required
              />
            </div>

            <div>
              <label className="label">Уровень сложности</label>
              <select
                value={formData.level}
                onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                className="input-field"
              >
                {levelOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
              <button
                type="button"
                onClick={() => setFormData({ ...formData, is_published: !formData.is_published })}
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  formData.is_published ? 'bg-green-500' : 'bg-gray-300'
                }`}
              >
                <span 
                  className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform shadow ${
                    formData.is_published ? 'translate-x-6' : ''
                  }`} 
                />
              </button>
              <span className="flex items-center gap-2 text-sm">
                {formData.is_published ? (
                  <><Eye className="w-4 h-4 text-green-600" /> Курс опубликован</>
                ) : (
                  <><EyeOff className="w-4 h-4 text-gray-500" /> Черновик</>
                )}
              </span>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="btn-primary flex items-center gap-2"
            >
              {saving ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  {isEditing ? 'Сохранить изменения' : 'Создать курс'}
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Lessons Tab */}
      {activeTab === 'lessons' && isEditing && (
        <div className="card">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Уроки курса</h2>
            <Link to={`/teacher/course/${courseId}/lesson/new`} className="btn-primary flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Добавить урок
            </Link>
          </div>

          {lessons.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {lessons.map((lesson, index) => (
                <div key={lesson.id} className="flex items-center gap-4 p-4 hover:bg-gray-50">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0 text-blue-600 font-medium">
                    {index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-gray-900 truncate">{lesson.title}</h3>
                  </div>
                  <Link to={`/teacher/course/${courseId}/lesson/${lesson.id}`} className="p-2 hover:bg-gray-200 rounded-lg">
                    <Edit className="w-5 h-5 text-gray-500" />
                  </Link>
                  <button onClick={() => handleDeleteLesson(lesson.id)} className="p-2 hover:bg-red-50 rounded-lg text-red-500">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-gray-500">
              <BookOpen className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>Уроков пока нет</p>
            </div>
          )}
        </div>
      )}

      {/* Flashcards Tab */}
      {activeTab === 'flashcards' && isEditing && (
        <div className="card">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Наборы карточек</h2>
            <Link to={`/teacher/course/${courseId}/flashcard-set/new`} className="btn-primary flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Добавить набор
            </Link>
          </div>

          {flashcardSets.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {flashcardSets.map((set) => (
                <div key={set.id} className="flex items-center gap-4 p-4 hover:bg-gray-50">
                  <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Brain className="w-5 h-5 text-purple-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-gray-900 truncate">{set.title}</h3>
                    <p className="text-sm text-gray-500">{set.cards_count} карточек</p>
                  </div>
                  <Link to={`/teacher/course/${courseId}/flashcard-set/${set.id}`} className="p-2 hover:bg-gray-200 rounded-lg">
                    <Edit className="w-5 h-5 text-gray-500" />
                  </Link>
                  <button onClick={() => handleDeleteFlashcardSet(set.id)} className="p-2 hover:bg-red-50 rounded-lg text-red-500">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-gray-500">
              <Brain className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>Наборов карточек пока нет</p>
            </div>
          )}
        </div>
      )}

      {/* Tests Tab */}
      {activeTab === 'tests' && isEditing && (
        <div className="card">
          <div className="p-4 border-b border-gray-200 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">Тесты</h2>
            <Link to={`/teacher/course/${courseId}/test/new`} className="btn-primary flex items-center gap-2">
              <Plus className="w-5 h-5" />
              Добавить тест
            </Link>
          </div>

          {tests.length > 0 ? (
            <div className="divide-y divide-gray-100">
              {tests.map((test) => (
                <div key={test.id} className="flex items-center gap-4 p-4 hover:bg-gray-50">
                  <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <FileQuestion className="w-5 h-5 text-green-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-gray-900 truncate">{test.title}</h3>
                    <p className="text-sm text-gray-500">{test.questions_count} вопросов • Проходной балл: {test.passing_score}%</p>
                  </div>
                  <Link to={`/teacher/course/${courseId}/test/${test.id}`} className="p-2 hover:bg-gray-200 rounded-lg">
                    <Edit className="w-5 h-5 text-gray-500" />
                  </Link>
                  <button onClick={() => handleDeleteTest(test.id)} className="p-2 hover:bg-red-50 rounded-lg text-red-500">
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-gray-500">
              <FileQuestion className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>Тестов пока нет</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
