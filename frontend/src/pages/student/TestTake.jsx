import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Clock, CheckCircle, XCircle, Trophy } from 'lucide-react'
import { getTest, submitTest, getTestAttempts } from '../../api/courses'

export default function TestTake() {
  const { courseId, testId } = useParams()
  const navigate = useNavigate()
  const [test, setTest] = useState(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [started, setStarted] = useState(false)
  const [result, setResult] = useState(null)
  const [previousAttempts, setPreviousAttempts] = useState([])
  const [answers, setAnswers] = useState({})
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [timeLeft, setTimeLeft] = useState(null)

  useEffect(() => {
    loadTest()
  }, [testId])

  useEffect(() => {
    if (started && test?.time_limit && timeLeft !== null) {
      if (timeLeft <= 0) { handleSubmit(); return }
      const timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000)
      return () => clearInterval(timer)
    }
  }, [started, timeLeft])

  const loadTest = async () => {
    try {
      const [testRes, attemptsRes] = await Promise.all([
        getTest(courseId, testId),
        getTestAttempts(courseId, testId)
      ])
      setTest(testRes.data)
      setPreviousAttempts(attemptsRes.data)
    } catch (error) {
      console.error('Error loading test:', error)
    } finally {
      setLoading(false)
    }
  }

  const startTest = () => {
    setStarted(true)
    if (test.time_limit) setTimeLeft(test.time_limit * 60)
  }

  const handleAnswerChange = (questionId, answerId, isMultiple) => {
    if (isMultiple) {
      const current = answers[questionId] || []
      setAnswers({
        ...answers,
        [questionId]: current.includes(answerId) ? current.filter(id => id !== answerId) : [...current, answerId]
      })
    } else {
      setAnswers({ ...answers, [questionId]: [answerId] })
    }
  }

  const handleSubmit = async () => {
    setSubmitting(true)
    const formattedAnswers = Object.entries(answers).map(([questionId, selectedAnswers]) => ({
      question_id: parseInt(questionId),
      selected_answers: selectedAnswers
    }))
    try {
      const response = await submitTest(courseId, testId, formattedAnswers)
      setResult(response.data)
    } catch (error) {
      console.error('Error submitting test:', error)
    } finally {
      setSubmitting(false)
    }
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const questions = test?.questions || []
  const question = questions[currentQuestion]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!test) return <div className="text-center py-12 text-gray-500">Тест не найден</div>

  // Result screen
  if (result) {
    return (
      <div className="max-w-lg mx-auto">
        <div className="card p-8 text-center">
          <div className={`w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center ${result.passed ? 'bg-green-100' : 'bg-red-100'}`}>
            {result.passed ? <Trophy className="w-10 h-10 text-green-600" /> : <XCircle className="w-10 h-10 text-red-600" />}
          </div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">
            {result.passed ? 'Поздравляем!' : 'Попробуйте ещё раз'}
          </h1>
          <p className="text-gray-500 mb-6">
            {result.passed ? 'Вы успешно прошли тест!' : `Для прохождения нужно набрать ${test.passing_score}%`}
          </p>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{result.score}</div>
              <div className="text-sm text-gray-500">Набрано</div>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-900">{result.max_score}</div>
              <div className="text-sm text-gray-500">Максимум</div>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className={`text-2xl font-bold ${result.passed ? 'text-green-600' : 'text-red-600'}`}>
                {Math.round(result.percentage)}%
              </div>
              <div className="text-sm text-gray-500">Результат</div>
            </div>
          </div>
          <div className="flex gap-4">
            <button onClick={() => navigate(`/student/course/${courseId}`)} className="btn-secondary flex-1">
              К курсу
            </button>
            <button onClick={() => { setResult(null); setAnswers({}); setCurrentQuestion(0); setStarted(false) }} className="btn-primary flex-1">
              Пройти снова
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Start screen
  if (!started) {
    return (
      <div className="max-w-lg mx-auto">
        <button onClick={() => navigate(`/student/course/${courseId}`)} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6">
          <ArrowLeft className="w-5 h-5" /> Назад
        </button>
        <div className="card p-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">{test.title}</h1>
          {test.description && <p className="text-gray-500 mb-6">{test.description}</p>}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{questions.length}</div>
              <div className="text-sm text-gray-500">Вопросов</div>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-900">{test.passing_score}%</div>
              <div className="text-sm text-gray-500">Проходной</div>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="text-2xl font-bold text-gray-900">{test.time_limit ? `${test.time_limit}м` : '∞'}</div>
              <div className="text-sm text-gray-500">Время</div>
            </div>
          </div>
          {previousAttempts.length > 0 && (
            <div className="mb-6 p-4 bg-gray-50 rounded-lg text-left">
              <h3 className="font-medium mb-2">Предыдущие попытки</h3>
              {previousAttempts.slice(0, 3).map((attempt, i) => (
                <div key={attempt.id} className="flex justify-between text-sm py-1">
                  <span className="text-gray-500">Попытка {previousAttempts.length - i}</span>
                  <span className={attempt.passed ? 'text-green-600' : 'text-red-600'}>{Math.round(attempt.percentage)}%</span>
                </div>
              ))}
            </div>
          )}
          <button onClick={startTest} className="btn-primary w-full">Начать тест</button>
        </div>
      </div>
    )
  }

  // Test screen
  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-bold text-gray-900">{test.title}</h1>
          <p className="text-sm text-gray-500">Вопрос {currentQuestion + 1} из {questions.length}</p>
        </div>
        {timeLeft !== null && (
          <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${timeLeft < 60 ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600'}`}>
            <Clock className="w-5 h-5" />
            <span className="font-mono font-bold">{formatTime(timeLeft)}</span>
          </div>
        )}
      </div>

      {/* Progress */}
      <div className="h-2 bg-gray-200 rounded-full overflow-hidden mb-6">
        <div className="h-full bg-blue-600 transition-all" style={{ width: `${((currentQuestion + 1) / questions.length) * 100}%` }} />
      </div>

      {/* Question */}
      {question && (
        <div className="card p-6 mb-6">
          <div className="flex gap-4 mb-6">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center text-blue-600 font-bold">
              {currentQuestion + 1}
            </div>
            <div>
              <p className="text-lg text-gray-900">{question.text}</p>
              <p className="text-sm text-gray-500 mt-1">
                {question.question_type === 'single' ? 'Выберите один вариант' : 'Выберите все правильные'}
              </p>
            </div>
          </div>
          <div className="space-y-3">
            {question.answers?.map((answer) => {
              const isSelected = (answers[question.id] || []).includes(answer.id)
              return (
                <button
                  key={answer.id}
                  onClick={() => handleAnswerChange(question.id, answer.id, question.question_type === 'multiple')}
                  className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
                    isSelected ? 'border-blue-600 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                      isSelected ? 'border-blue-600 bg-blue-600' : 'border-gray-300'
                    }`}>
                      {isSelected && <CheckCircle className="w-4 h-4 text-white" />}
                    </div>
                    <span className="text-gray-900">{answer.text}</span>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setCurrentQuestion((prev) => Math.max(0, prev - 1))}
          disabled={currentQuestion === 0}
          className="btn-secondary disabled:opacity-50"
        >
          Назад
        </button>
        <div className="flex gap-2">
          {questions.map((q, i) => (
            <button
              key={q.id}
              onClick={() => setCurrentQuestion(i)}
              className={`w-8 h-8 rounded-lg text-sm font-medium ${
                i === currentQuestion ? 'bg-blue-600 text-white' : answers[q.id]?.length ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'
              }`}
            >
              {i + 1}
            </button>
          ))}
        </div>
        {currentQuestion === questions.length - 1 ? (
          <button onClick={handleSubmit} disabled={submitting} className="btn-primary flex items-center gap-2">
            {submitting ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <>Завершить<CheckCircle className="w-5 h-5" /></>}
          </button>
        ) : (
          <button onClick={() => setCurrentQuestion((prev) => prev + 1)} className="btn-primary">
            Далее
          </button>
        )}
      </div>
    </div>
  )
}
