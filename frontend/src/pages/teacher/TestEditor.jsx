import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  ArrowLeft, Save, Plus, Trash2, FileQuestion, 
  Check, X, ChevronDown, ChevronUp 
} from 'lucide-react'
import { 
  getTest, createTest, updateTest,
  getQuestions, createQuestion, deleteQuestion 
} from '../../api/courses'

export default function TestEditor() {
  const { courseId, testId } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(testId)

  const [loading, setLoading] = useState(isEditing)
  const [saving, setSaving] = useState(false)
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    time_limit: null,
    passing_score: 70,
    order: 0
  })

  const [questions, setQuestions] = useState([])
  const [expandedQuestion, setExpandedQuestion] = useState(null)
  const [newQuestion, setNewQuestion] = useState({
    text: '',
    question_type: 'single',
    points: 1,
    answers: [
      { text: '', is_correct: false },
      { text: '', is_correct: false },
      { text: '', is_correct: false },
      { text: '', is_correct: false }
    ]
  })

  useEffect(() => {
    if (isEditing) {
      loadTest()
    }
  }, [testId])

  const loadTest = async () => {
    try {
      const [testRes, questionsRes] = await Promise.all([
        getTest(courseId, testId),
        getQuestions(courseId, testId)
      ])
      setFormData({
        title: testRes.data.title,
        description: testRes.data.description || '',
        time_limit: testRes.data.time_limit,
        passing_score: testRes.data.passing_score,
        order: testRes.data.order
      })
      setQuestions(questionsRes.data)
    } catch (error) {
      console.error('Error loading test:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)

    try {
      if (isEditing) {
        await updateTest(courseId, testId, formData)
      } else {
        const response = await createTest(courseId, formData)
        navigate(`/teacher/course/${courseId}/test/${response.data.id}`)
        return
      }
    } catch (error) {
      console.error('Error saving test:', error)
    } finally {
      setSaving(false)
    }
  }

  const handleAddQuestion = async () => {
    if (!newQuestion.text) return
    
    // Проверяем, что есть хотя бы один правильный ответ
    const hasCorrectAnswer = newQuestion.answers.some(a => a.is_correct && a.text)
    if (!hasCorrectAnswer) {
      alert('Отметьте хотя бы один правильный ответ')
      return
    }

    // Фильтруем пустые ответы
    const filteredAnswers = newQuestion.answers.filter(a => a.text.trim())
    
    try {
      const response = await createQuestion(courseId, testId, {
        ...newQuestion,
        answers: filteredAnswers,
        order: questions.length
      })
      setQuestions([...questions, response.data])
      setNewQuestion({
        text: '',
        question_type: 'single',
        points: 1,
        answers: [
          { text: '', is_correct: false },
          { text: '', is_correct: false },
          { text: '', is_correct: false },
          { text: '', is_correct: false }
        ]
      })
    } catch (error) {
      console.error('Error adding question:', error)
    }
  }

  const handleDeleteQuestion = async (questionId) => {
    if (!confirm('Удалить этот вопрос?')) return
    try {
      await deleteQuestion(courseId, testId, questionId)
      setQuestions(questions.filter(q => q.id !== questionId))
    } catch (error) {
      console.error('Error deleting question:', error)
    }
  }

  const updateNewQuestionAnswer = (index, field, value) => {
    const newAnswers = [...newQuestion.answers]
    newAnswers[index] = { ...newAnswers[index], [field]: value }
    
    // Для single choice - снимаем отметку с других
    if (field === 'is_correct' && value && newQuestion.question_type === 'single') {
      newAnswers.forEach((a, i) => {
        if (i !== index) a.is_correct = false
      })
    }
    
    setNewQuestion({ ...newQuestion, answers: newAnswers })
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
            {isEditing ? 'Редактирование теста' : 'Новый тест'}
          </h1>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Test Info Form */}
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit}
          className="glass-card h-fit"
        >
          <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
            <FileQuestion className="w-5 h-5 text-green-400" />
            Настройки теста
          </h2>

          <div className="space-y-6">
            <div>
              <label className="label">Название теста *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Например: Grammar Test - Unit 1"
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="label">Описание</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Инструкции для студентов..."
                className="input-field min-h-[80px] resize-y"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Лимит времени (минуты)</label>
                <input
                  type="number"
                  value={formData.time_limit || ''}
                  onChange={(e) => setFormData({ ...formData, time_limit: e.target.value ? parseInt(e.target.value) : null })}
                  placeholder="Без лимита"
                  className="input-field"
                  min="1"
                />
              </div>
              <div>
                <label className="label">Проходной балл (%)</label>
                <input
                  type="number"
                  value={formData.passing_score}
                  onChange={(e) => setFormData({ ...formData, passing_score: parseInt(e.target.value) || 0 })}
                  className="input-field"
                  min="0"
                  max="100"
                />
              </div>
            </div>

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
                  {isEditing ? 'Сохранить' : 'Создать тест'}
                </>
              )}
            </button>
          </div>
        </motion.form>

        {/* Questions Section (only for editing) */}
        {isEditing && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-6"
          >
            {/* Add Question Form */}
            <div className="glass-card">
              <h2 className="text-xl font-semibold mb-6">Добавить вопрос</h2>

              <div className="space-y-4">
                <div>
                  <label className="label">Текст вопроса</label>
                  <textarea
                    value={newQuestion.text}
                    onChange={(e) => setNewQuestion({ ...newQuestion, text: e.target.value })}
                    placeholder="Введите вопрос..."
                    className="input-field min-h-[80px] resize-y"
                  />
                </div>

                <div className="flex gap-4">
                  <div className="flex-1">
                    <label className="label">Тип вопроса</label>
                    <select
                      value={newQuestion.question_type}
                      onChange={(e) => setNewQuestion({ ...newQuestion, question_type: e.target.value })}
                      className="input-field"
                    >
                      <option value="single">Один правильный ответ</option>
                      <option value="multiple">Несколько правильных</option>
                    </select>
                  </div>
                  <div className="w-24">
                    <label className="label">Баллы</label>
                    <input
                      type="number"
                      value={newQuestion.points}
                      onChange={(e) => setNewQuestion({ ...newQuestion, points: parseInt(e.target.value) || 1 })}
                      className="input-field"
                      min="1"
                    />
                  </div>
                </div>

                <div>
                  <label className="label">Варианты ответов</label>
                  <div className="space-y-2">
                    {newQuestion.answers.map((answer, index) => (
                      <div key={index} className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => updateNewQuestionAnswer(index, 'is_correct', !answer.is_correct)}
                          className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                            answer.is_correct 
                              ? 'bg-green-500/20 text-green-400' 
                              : 'bg-dark-700 text-dark-400 hover:bg-dark-600'
                          }`}
                        >
                          {answer.is_correct ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                        </button>
                        <input
                          type="text"
                          value={answer.text}
                          onChange={(e) => updateNewQuestionAnswer(index, 'text', e.target.value)}
                          placeholder={`Вариант ${index + 1}`}
                          className="input-field flex-1"
                        />
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-dark-500 mt-2">
                    Нажмите на кнопку слева чтобы отметить правильный ответ
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleAddQuestion}
                  disabled={!newQuestion.text}
                  className="btn-secondary flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Добавить вопрос
                </button>
              </div>
            </div>

            {/* Questions List */}
            <div className="glass-card">
              <h2 className="text-xl font-semibold mb-6">Вопросы ({questions.length})</h2>

              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {questions.map((question, index) => (
                  <div
                    key={question.id}
                    className="rounded-xl bg-dark-800/30 overflow-hidden"
                  >
                    <div 
                      className="flex items-center gap-4 p-4 cursor-pointer hover:bg-dark-800/50 transition-colors"
                      onClick={() => setExpandedQuestion(expandedQuestion === question.id ? null : question.id)}
                    >
                      <span className="text-dark-500 text-sm w-6">{index + 1}</span>
                      <div className="flex-1 min-w-0">
                        <p className="truncate">{question.text}</p>
                        <span className="text-dark-500 text-sm">
                          {question.question_type === 'single' ? 'Один ответ' : 'Несколько ответов'} • {question.points} балл(ов)
                        </span>
                      </div>
                      {expandedQuestion === question.id ? (
                        <ChevronUp className="w-5 h-5 text-dark-400" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-dark-400" />
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          handleDeleteQuestion(question.id)
                        }}
                        className="p-2 rounded-lg hover:bg-red-500/10 text-dark-400 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    
                    {expandedQuestion === question.id && (
                      <div className="px-4 pb-4 pt-2 border-t border-dark-700">
                        <div className="space-y-2">
                          {question.answers?.map((answer, aIndex) => (
                            <div 
                              key={answer.id || aIndex}
                              className={`flex items-center gap-2 p-2 rounded-lg ${
                                answer.is_correct ? 'bg-green-500/10' : 'bg-dark-700/30'
                              }`}
                            >
                              {answer.is_correct ? (
                                <Check className="w-4 h-4 text-green-400" />
                              ) : (
                                <X className="w-4 h-4 text-dark-500" />
                              )}
                              <span className={answer.is_correct ? 'text-green-300' : 'text-dark-300'}>
                                {answer.text}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
                {questions.length === 0 && (
                  <p className="text-center text-dark-500 py-8">
                    Вопросов пока нет. Добавьте первый вопрос выше.
                  </p>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}
