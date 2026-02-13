import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Save, Video, FileText } from 'lucide-react'
import { getLesson, createLesson, updateLesson } from '../../api/courses'

export default function LessonEditor() {
  const { courseId, lessonId } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(lessonId)

  const [loading, setLoading] = useState(isEditing)
  const [saving, setSaving] = useState(false)
  
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    video_url: '',
    order: 0
  })

  useEffect(() => {
    if (isEditing) {
      loadLesson()
    }
  }, [lessonId])

  const loadLesson = async () => {
    try {
      const response = await getLesson(courseId, lessonId)
      setFormData({
        title: response.data.title,
        content: response.data.content,
        video_url: response.data.video_url || '',
        order: response.data.order
      })
    } catch (error) {
      console.error('Error loading lesson:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)

    try {
      if (isEditing) {
        await updateLesson(courseId, lessonId, formData)
      } else {
        await createLesson(courseId, formData)
      }
      navigate(`/teacher/course/${courseId}`)
    } catch (error) {
      console.error('Error saving lesson:', error)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div>
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => navigate(`/teacher/course/${courseId}`)}
          className="p-2 rounded-xl bg-dark-800/50 hover:bg-dark-700/50 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <h1 className="text-3xl font-display font-bold">
            {isEditing ? 'Редактирование урока' : 'Новый урок'}
          </h1>
        </div>
      </div>

      <motion.form
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit}
        className="glass-card max-w-3xl"
      >
        <div className="space-y-6">
          <div>
            <label className="label">Название урока *</label>
            <div className="relative">
              <FileText className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Например: Present Simple Tense"
                className="input-field pl-12"
                required
              />
            </div>
          </div>

          <div>
            <label className="label">Содержание урока *</label>
            <textarea
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              placeholder="Введите текст урока... Можно использовать Markdown разметку."
              className="input-field min-h-[300px] resize-y font-mono text-sm"
              required
            />
            <p className="text-xs text-dark-500 mt-2">
              Поддерживается Markdown разметка для форматирования текста
            </p>
          </div>

          <div>
            <label className="label">Ссылка на видео (опционально)</label>
            <div className="relative">
              <Video className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
              <input
                type="url"
                value={formData.video_url}
                onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
                placeholder="https://youtube.com/watch?v=..."
                className="input-field pl-12"
              />
            </div>
          </div>

          <div>
            <label className="label">Порядок</label>
            <input
              type="number"
              value={formData.order}
              onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) || 0 })}
              className="input-field w-32"
              min="0"
            />
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              disabled={saving}
              className="btn-primary flex items-center justify-center gap-2"
            >
              {saving ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  {isEditing ? 'Сохранить изменения' : 'Создать урок'}
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => navigate(`/teacher/course/${courseId}`)}
              className="btn-secondary"
            >
              Отмена
            </button>
          </div>
        </div>
      </motion.form>
    </div>
  )
}
