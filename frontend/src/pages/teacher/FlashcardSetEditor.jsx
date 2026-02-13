import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Save, Plus, Trash2, Brain, Languages } from 'lucide-react'
import { 
  getFlashcardSet, createFlashcardSet, updateFlashcardSet,
  getFlashcards, createFlashcard, updateFlashcard, deleteFlashcard 
} from '../../api/courses'

export default function FlashcardSetEditor() {
  const { courseId, setId } = useParams()
  const navigate = useNavigate()
  const isEditing = Boolean(setId)

  const [loading, setLoading] = useState(isEditing)
  const [saving, setSaving] = useState(false)
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    order: 0
  })

  const [cards, setCards] = useState([])
  const [newCard, setNewCard] = useState({
    word: '',
    translation: '',
    example: '',
    pronunciation: ''
  })

  useEffect(() => {
    if (isEditing) {
      loadFlashcardSet()
    }
  }, [setId])

  const loadFlashcardSet = async () => {
    try {
      const [setRes, cardsRes] = await Promise.all([
        getFlashcardSet(courseId, setId),
        getFlashcards(courseId, setId)
      ])
      setFormData({
        title: setRes.data.title,
        description: setRes.data.description || '',
        order: setRes.data.order
      })
      setCards(cardsRes.data)
    } catch (error) {
      console.error('Error loading flashcard set:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)

    try {
      if (isEditing) {
        await updateFlashcardSet(courseId, setId, formData)
      } else {
        const response = await createFlashcardSet(courseId, formData)
        navigate(`/teacher/course/${courseId}/flashcard-set/${response.data.id}`)
        return
      }
    } catch (error) {
      console.error('Error saving flashcard set:', error)
    } finally {
      setSaving(false)
    }
  }

  const handleAddCard = async () => {
    if (!newCard.word || !newCard.translation) return
    
    try {
      const response = await createFlashcard(courseId, setId, {
        ...newCard,
        order: cards.length
      })
      setCards([...cards, response.data])
      setNewCard({ word: '', translation: '', example: '', pronunciation: '' })
    } catch (error) {
      console.error('Error adding card:', error)
    }
  }

  const handleDeleteCard = async (cardId) => {
    try {
      await deleteFlashcard(courseId, setId, cardId)
      setCards(cards.filter(c => c.id !== cardId))
    } catch (error) {
      console.error('Error deleting card:', error)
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
            {isEditing ? 'Редактирование набора карточек' : 'Новый набор карточек'}
          </h1>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Set Info Form */}
        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          onSubmit={handleSubmit}
          className="glass-card h-fit"
        >
          <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
            <Brain className="w-5 h-5 text-accent-400" />
            Информация о наборе
          </h2>

          <div className="space-y-6">
            <div>
              <label className="label">Название набора *</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Например: Basic Vocabulary"
                className="input-field"
                required
              />
            </div>

            <div>
              <label className="label">Описание</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Опишите тематику карточек..."
                className="input-field min-h-[100px] resize-y"
              />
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
                  {isEditing ? 'Сохранить' : 'Создать набор'}
                </>
              )}
            </button>
          </div>
        </motion.form>

        {/* Cards Section (only for editing) */}
        {isEditing && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card"
          >
            <h2 className="text-xl font-semibold mb-6 flex items-center gap-2">
              <Languages className="w-5 h-5 text-primary-400" />
              Карточки ({cards.length})
            </h2>

            {/* Add Card Form */}
            <div className="p-4 rounded-xl bg-dark-800/30 mb-6 space-y-4">
              <h3 className="font-medium text-dark-300">Добавить карточку</h3>
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Слово (English)"
                  value={newCard.word}
                  onChange={(e) => setNewCard({ ...newCard, word: e.target.value })}
                  className="input-field"
                />
                <input
                  type="text"
                  placeholder="Перевод"
                  value={newCard.translation}
                  onChange={(e) => setNewCard({ ...newCard, translation: e.target.value })}
                  className="input-field"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Транскрипция (опционально)"
                  value={newCard.pronunciation}
                  onChange={(e) => setNewCard({ ...newCard, pronunciation: e.target.value })}
                  className="input-field"
                />
                <input
                  type="text"
                  placeholder="Пример (опционально)"
                  value={newCard.example}
                  onChange={(e) => setNewCard({ ...newCard, example: e.target.value })}
                  className="input-field"
                />
              </div>
              <button
                type="button"
                onClick={handleAddCard}
                disabled={!newCard.word || !newCard.translation}
                className="btn-secondary flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Добавить карточку
              </button>
            </div>

            {/* Cards List */}
            <div className="space-y-3 max-h-[400px] overflow-y-auto">
              {cards.map((card, index) => (
                <div
                  key={card.id}
                  className="flex items-center gap-4 p-3 rounded-xl bg-dark-800/30"
                >
                  <span className="text-dark-500 text-sm w-6">{index + 1}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{card.word}</span>
                      {card.pronunciation && (
                        <span className="text-dark-500 text-sm">[{card.pronunciation}]</span>
                      )}
                    </div>
                    <span className="text-dark-400 text-sm">{card.translation}</span>
                  </div>
                  <button
                    onClick={() => handleDeleteCard(card.id)}
                    className="p-2 rounded-lg hover:bg-red-500/10 text-dark-400 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {cards.length === 0 && (
                <p className="text-center text-dark-500 py-8">
                  Карточек пока нет. Добавьте первую карточку выше.
                </p>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}
