import { Link } from 'react-router-dom'
import { GraduationCap, BookOpen, Brain, Trophy, ArrowRight, Users, CheckCircle } from 'lucide-react'
import useAuthStore from '../store/authStore'

export default function HomePage() {
  const { isAuthenticated, user } = useAuthStore()

  const features = [
    {
      icon: BookOpen,
      title: 'Структурированные курсы',
      description: 'Учитесь по продуманным программам от опытных преподавателей'
    },
    {
      icon: Brain,
      title: 'Карточки для запоминания',
      description: 'Эффективная система карточек для изучения новых слов'
    },
    {
      icon: Trophy,
      title: 'Интерактивные тесты',
      description: 'Проверяйте свои знания с помощью разнообразных тестов'
    },
  ]

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <GraduationCap className="w-6 h-6 text-white" />
              </div>
              <span className="font-semibold text-xl text-gray-900">LearnEnglish</span>
            </Link>
            
            <div className="flex items-center gap-3">
              {isAuthenticated ? (
                <Link 
                  to={user?.role === 'teacher' ? '/teacher' : '/student'} 
                  className="btn-primary flex items-center gap-2"
                >
                  Перейти к обучению
                  <ArrowRight className="w-4 h-4" />
                </Link>
              ) : (
                <>
                  <Link to="/login" className="btn-secondary">
                    Войти
                  </Link>
                  <Link to="/register" className="btn-primary">
                    Регистрация
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="py-20 bg-gradient-to-b from-blue-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-6">
              Изучайте английский язык <span className="text-blue-600">эффективно</span>
            </h1>
            <p className="text-lg text-gray-600 mb-8">
              Интерактивные курсы, умные карточки для запоминания слов и тесты 
              для проверки знаний. Всё, что нужно для успешного изучения английского языка.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/register" className="btn-primary text-base px-8 py-3 flex items-center gap-2">
                Начать обучение
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link to="/register?role=teacher" className="btn-secondary text-base px-8 py-3 flex items-center gap-2">
                <Users className="w-5 h-5" />
                Я преподаватель
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-12 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-3xl font-bold text-blue-600">500+</div>
              <div className="text-gray-500 mt-1">Активных учеников</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-blue-600">50+</div>
              <div className="text-gray-500 mt-1">Курсов</div>
            </div>
            <div>
              <div className="text-3xl font-bold text-blue-600">95%</div>
              <div className="text-gray-500 mt-1">Довольных студентов</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Всё для эффективного обучения
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Наша платформа предоставляет все необходимые инструменты 
              для быстрого и качественного изучения английского языка
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="card p-6 card-hover"
              >
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="font-semibold text-lg text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-blue-600">
        <div className="max-w-3xl mx-auto text-center px-4">
          <h2 className="text-3xl font-bold text-white mb-4">
            Готовы начать обучение?
          </h2>
          <p className="text-blue-100 mb-8">
            Присоединяйтесь к тысячам студентов, которые уже изучают 
            английский язык на нашей платформе
          </p>
          <Link to="/register" className="inline-flex items-center gap-2 bg-white text-blue-600 font-medium px-8 py-3 rounded-lg hover:bg-blue-50 transition-colors">
            Создать аккаунт бесплатно
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-gray-900">LearnEnglish</span>
          </div>
          <p className="text-gray-500 text-sm">
            © 2026 LearnEnglish. Все права защищены.
          </p>
        </div>
      </footer>
    </div>
  )
}
