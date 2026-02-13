import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, RotateCcw, ChevronLeft, ChevronRight, Check, Volume2 } from 'lucide-react'
import { getFlashcardSet, markFlashcardLearned } from '../../api/courses'

export default function FlashcardPractice() {
  const { courseId, setId } = useParams()
  const navigate = useNavigate()
  const [flashcardSet, setFlashcardSet] = useState(null)
  const [loading, setLoading] = useState(true)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)
  const [learnedCards, setLearnedCards] = useState(new Set())

  useEffect(() => {
    loadFlashcardSet()
  }, [setId])

  const loadFlashcardSet = async () => {
    try {
      const response = await getFlashcardSet(courseId, setId)
      setFlashcardSet(response.data)
    } catch (error) {
      console.error('Error loading flashcard set:', error)
    } finally {
      setLoading(false)
    }
  }

  const cards = flashcardSet?.cards || []
  const currentCard = cards[currentIndex]
  const progress = cards.length > 0 ? ((currentIndex + 1) / cards.length) * 100 : 0

  const handleFlip = () => setIsFlipped(!isFlipped)

  const handlePrev = () => {
    setIsFlipped(false)
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : cards.length - 1))
  }

  const handleNext = () => {
    setIsFlipped(false)
    setCurrentIndex((prev) => (prev < cards.length - 1 ? prev + 1 : 0))
  }

  const handleMarkLearned = async () => {
    if (!currentCard) return
    try {
      await markFlashcardLearned(courseId, setId, currentCard.id)
      setLearnedCards(new Set([...learnedCards, currentCard.id]))
    } catch (error) {
      console.error('Error marking as learned:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!flashcardSet || cards.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 mb-4">Карточек пока нет</p>
        <button onClick={() => navigate(`/student/course/${courseId}`)} className="btn-secondary">
          Вернуться к курсу
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => navigate(`/student/course/${courseId}`)} className="p-2 hover:bg-gray-100 rounded-lg">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-gray-900">{flashcardSet.title}</h1>
          <p className="text-sm text-gray-500">Карточка {currentIndex + 1} из {cards.length}</p>
        </div>
      </div>

      {/* Progress */}
      <div className="mb-6">
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
          <div className="h-full bg-blue-600 transition-all duration-300" style={{ width: `${progress}%` }} />
        </div>
        <div className="flex justify-between text-sm text-gray-500 mt-2">
          <span>{learnedCards.size} изучено</span>
          <span>{cards.length - learnedCards.size} осталось</span>
        </div>
      </div>

      {/* Flashcard */}
      <div className="card p-8 mb-6 min-h-[300px] flex flex-col items-center justify-center text-center cursor-pointer" onClick={handleFlip}>
        {!isFlipped ? (
          <>
            <p className="text-sm text-blue-600 mb-4">Английский</p>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">{currentCard?.word}</h2>
            {currentCard?.pronunciation && (
              <p className="flex items-center gap-2 text-gray-500">
                <Volume2 className="w-5 h-5" />
                [{currentCard.pronunciation}]
              </p>
            )}
            <p className="text-gray-400 mt-6 text-sm">Нажмите, чтобы увидеть перевод</p>
          </>
        ) : (
          <>
            <p className="text-sm text-green-600 mb-4">Перевод</p>
            <h2 className="text-4xl font-bold text-gray-900 mb-4">{currentCard?.translation}</h2>
            {currentCard?.example && (
              <div className="mt-4 text-gray-600">
                <p className="text-sm text-gray-400 mb-1">Пример:</p>
                <p className="italic">{currentCard.example}</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center justify-center gap-4 mb-6">
        <button onClick={handlePrev} className="p-4 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">
          <ChevronLeft className="w-6 h-6 text-gray-600" />
        </button>
        <button onClick={handleFlip} className="p-4 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">
          <RotateCcw className="w-6 h-6 text-gray-600" />
        </button>
        <button
          onClick={handleMarkLearned}
          disabled={learnedCards.has(currentCard?.id)}
          className={`p-4 rounded-xl transition-colors ${
            learnedCards.has(currentCard?.id) ? 'bg-green-100 text-green-600' : 'bg-gray-100 hover:bg-green-100 text-gray-600 hover:text-green-600'
          }`}
        >
          <Check className="w-6 h-6" />
        </button>
        <button onClick={handleNext} className="p-4 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">
          <ChevronRight className="w-6 h-6 text-gray-600" />
        </button>
      </div>

      {/* Card indicators */}
      <div className="flex justify-center gap-2 flex-wrap">
        {cards.map((card, index) => (
          <button
            key={card.id}
            onClick={() => { setIsFlipped(false); setCurrentIndex(index) }}
            className={`w-3 h-3 rounded-full transition-colors ${
              index === currentIndex ? 'bg-blue-600' : learnedCards.has(card.id) ? 'bg-green-500' : 'bg-gray-300'
            }`}
          />
        ))}
      </div>

      {learnedCards.size === cards.length && (
        <div className="card mt-8 p-6 text-center bg-green-50 border-green-200">
          <h3 className="text-xl font-semibold text-green-700 mb-2">Поздравляем!</h3>
          <p className="text-green-600 mb-4">Вы изучили все карточки в этом наборе!</p>
          <button onClick={() => navigate(`/student/course/${courseId}`)} className="btn-primary">
            Вернуться к курсу
          </button>
        </div>
      )}
    </div>
  )
}
