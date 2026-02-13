import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, CheckCircle, ChevronLeft, ChevronRight, Video, ExternalLink } from 'lucide-react'
import { getLesson, getLessons, completeLesson } from '../../api/courses'

export default function LessonView() {
  const { courseId, lessonId } = useParams()
  const navigate = useNavigate()
  const [lesson, setLesson] = useState(null)
  const [allLessons, setAllLessons] = useState([])
  const [loading, setLoading] = useState(true)
  const [completing, setCompleting] = useState(false)
  const [completed, setCompleted] = useState(false)

  useEffect(() => {
    loadLesson()
  }, [lessonId])

  const loadLesson = async () => {
    try {
      const [lessonRes, lessonsRes] = await Promise.all([
        getLesson(courseId, lessonId),
        getLessons(courseId)
      ])
      setLesson(lessonRes.data)
      setAllLessons(lessonsRes.data)
    } catch (error) {
      console.error('Error loading lesson:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleComplete = async () => {
    setCompleting(true)
    try {
      await completeLesson(courseId, lessonId)
      setCompleted(true)
    } catch (error) {
      console.error('Error completing lesson:', error)
    } finally {
      setCompleting(false)
    }
  }

  const currentIndex = allLessons.findIndex(l => l.id === parseInt(lessonId))
  const prevLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null
  const nextLesson = currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null

  // Простой рендер Markdown (базовая поддержка)
  const renderContent = (content) => {
    if (!content) return null
    
    return content.split('\n').map((line, index) => {
      // Заголовки
      if (line.startsWith('### ')) {
        return <h3 key={index} className="text-lg font-semibold mt-6 mb-3">{line.replace('### ', '')}</h3>
      }
      if (line.startsWith('## ')) {
        return <h2 key={index} className="text-xl font-semibold mt-8 mb-4">{line.replace('## ', '')}</h2>
      }
      if (line.startsWith('# ')) {
        return <h1 key={index} className="text-2xl font-bold mt-8 mb-4">{line.replace('# ', '')}</h1>
      }
      
      // Списки
      if (line.startsWith('- ')) {
        return <li key={index} className="ml-6 mb-2">{line.replace('- ', '')}</li>
      }
      
      // Пустые строки
      if (line.trim() === '') {
        return <br key={index} />
      }
      
      // Обычный текст
      return <p key={index} className="mb-3 leading-relaxed">{line}</p>
    })
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" />
      </div>
    )
  }

  if (!lesson) {
    return (
      <div className="text-center py-12">
        <p className="text-dark-400">Урок не найден</p>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => navigate(`/student/course/${courseId}`)}
          className="p-2 rounded-xl bg-dark-800/50 hover:bg-dark-700/50 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1">
          <p className="text-sm text-dark-400">Урок {currentIndex + 1} из {allLessons.length}</p>
          <h1 className="text-2xl font-display font-bold">{lesson.title}</h1>
        </div>
      </div>

      {/* Video */}
      {lesson.video_url && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card mb-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <Video className="w-5 h-5 text-primary-400" />
            <span className="font-medium">Видео урока</span>
          </div>
          <a
            href={lesson.video_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-primary-400 hover:text-primary-300 transition-colors"
          >
            Открыть видео
            <ExternalLink className="w-4 h-4" />
          </a>
        </motion.div>
      )}

      {/* Content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card mb-6"
      >
        <div className="prose prose-invert max-w-none text-dark-200">
          {renderContent(lesson.content)}
        </div>
      </motion.div>

      {/* Complete Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card mb-6"
      >
        {completed ? (
          <div className="flex items-center gap-3 text-green-400">
            <CheckCircle className="w-6 h-6" />
            <span className="font-medium">Урок завершен!</span>
          </div>
        ) : (
          <button
            onClick={handleComplete}
            disabled={completing}
            className="btn-primary flex items-center gap-2"
          >
            {completing ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <CheckCircle className="w-5 h-5" />
                Отметить как пройденный
              </>
            )}
          </button>
        )}
      </motion.div>

      {/* Navigation */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="flex items-center justify-between"
      >
        {prevLesson ? (
          <Link
            to={`/student/course/${courseId}/lesson/${prevLesson.id}`}
            className="btn-secondary flex items-center gap-2"
          >
            <ChevronLeft className="w-5 h-5" />
            Предыдущий
          </Link>
        ) : (
          <div></div>
        )}
        
        {nextLesson ? (
          <Link
            to={`/student/course/${courseId}/lesson/${nextLesson.id}`}
            className="btn-primary flex items-center gap-2"
          >
            Следующий
            <ChevronRight className="w-5 h-5" />
          </Link>
        ) : (
          <Link
            to={`/student/course/${courseId}`}
            className="btn-primary flex items-center gap-2"
          >
            Завершить
            <CheckCircle className="w-5 h-5" />
          </Link>
        )}
      </motion.div>
    </div>
  )
}
