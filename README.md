# LearnEnglish Platform

Платформа для изучения английского языка с разделением на роли **Учитель** и **Ученик**.

## Архитектура

- **Backend**: Django REST Framework (RESTful API)
- **Frontend**: React SPA (Vite + Tailwind CSS)
- **База данных**: SQLite (можно заменить на PostgreSQL)

## Режимы работы

### Development Mode
- Frontend запускается на отдельном порту (3000) с Hot Module Replacement (HMR)
- Backend API на порту 8000
- Исходный код монтируется через volumes для live reload

### Production Mode
- Frontend собирается в статику
- Backend отдает собранный frontend через единую точку входа
- Все запросы идут через один порт (8000)

---

## Запуск через Docker (рекомендуется)

### Development Mode

```bash
# Запустить контейнеры в режиме разработки
docker-compose up --build

# Или в фоновом режиме
docker-compose up -d --build

# Просмотр логов
docker-compose logs -f

# Остановка
docker-compose down
```

**Доступ:**
- Frontend (с HMR): http://localhost:3000
- Backend API: http://localhost:8000/api/
- Django Admin: http://localhost:8000/admin/

При изменении кода:
- Frontend автоматически перезагружается (HMR)
- Backend автоматически перезагружается (Django runserver)

### Production Mode

```bash
# Запустить в production режиме
docker-compose -f docker-compose.prod.yml up --build

# Или в фоновом режиме
docker-compose -f docker-compose.prod.yml up -d --build

# Остановка
docker-compose -f docker-compose.prod.yml down
```

**Доступ:**
- Всё приложение: http://localhost:8000

В production режиме:
1. Frontend собирается в статические файлы
2. Статика копируется в volume
3. Backend отдает index.html для всех не-API маршрутов
4. Backend работает через Gunicorn

### Переменные окружения (Production)

```bash
# Можно задать при запуске
SECRET_KEY=your-secret-key docker-compose -f docker-compose.prod.yml up --build
```

---

##  Ручной запуск (без Docker)

### Backend

```bash
cd Backend/learnplatform

# Создать виртуальное окружение
python -m venv venv

# Активировать
# macOS/Linux:
source venv/bin/activate
# Windows:
venv\Scripts\activate

# Установить зависимости
pip install -r requirements.txt

# Применить миграции
python manage.py makemigrations courses
python manage.py migrate

# Создать суперпользователя (опционально)
python manage.py createsuperuser

# Запустить сервер
python manage.py runserver
```

### Frontend

```bash
cd frontend

# Установить зависимости
npm install

# Запустить в режиме разработки
npm run dev

# Сборка для production
npm run build
```

---

## Структура проекта

```
learnplatform/
├── Backend/
│   ├── Dockerfile              # Docker для development
│   ├── Dockerfile.prod         # Docker для production
│   ├── .dockerignore
│   └── learnplatform/
│       ├── courses/            # Django приложение
│       │   ├── models.py       # Модели данных
│       │   ├── views.py        # API endpoints
│       │   ├── serializers.py  # Сериализаторы
│       │   └── urls.py         # URL маршруты
│       ├── learnplatform/      # Настройки Django
│       │   ├── settings.py     # Development настройки
│       │   ├── settings_prod.py# Production настройки
│       │   ├── urls.py         # Development URLs
│       │   ├── urls_prod.py    # Production URLs (с SPA)
│       │   └── views.py        # Views для отдачи frontend
│       ├── manage.py
│       └── requirements.txt
│
├── frontend/
│   ├── Dockerfile              # Docker для development
│   ├── Dockerfile.prod         # Docker для production (multi-stage)
│   ├── .dockerignore
│   ├── src/
│   │   ├── api/                # API клиент
│   │   ├── components/         # React компоненты
│   │   ├── pages/              # Страницы
│   │   │   ├── student/        # Страницы ученика
│   │   │   └── teacher/        # Страницы учителя
│   │   ├── store/              # Zustand store
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── docker-compose.yml          # Development compose
├── docker-compose.prod.yml     # Production compose
└── README.md
```

---

##  Возможности

### Для учителей:
-  Создание и управление курсами
-  Добавление уроков с текстовым контентом и видео
- Создание наборов карточек со словами (flashcards)
-  Создание тестов с вопросами разных типов
-  Публикация и управление видимостью курсов

### Для учеников:
-  Просмотр каталога доступных курсов
-  Запись на курсы
-  Прохождение уроков
-  Изучение слов с помощью интерактивных карточек
-  Прохождение тестов с отслеживанием результатов

---

##  API Endpoints

### Аутентификация
| Метод | URL | Описание |
|-------|-----|----------|
| POST | `/api/auth/register/` | Регистрация |
| POST | `/api/auth/token/` | Получение JWT токена |
| POST | `/api/auth/token/refresh/` | Обновление токена |
| GET | `/api/auth/profile/` | Профиль пользователя |

### Курсы
| Метод | URL | Описание |
|-------|-----|----------|
| GET | `/api/courses/` | Список курсов |
| GET | `/api/courses/available/` | Доступные курсы |
| GET | `/api/courses/my_courses/` | Мои курсы (ученик) |
| POST | `/api/courses/{id}/enroll/` | Записаться на курс |
| POST | `/api/courses/{id}/unenroll/` | Отписаться от курса |

### Уроки, карточки, тесты
| Метод | URL | Описание |
|-------|-----|----------|
| GET | `/api/courses/{id}/lessons/` | Уроки курса |
| GET | `/api/courses/{id}/flashcard-sets/` | Наборы карточек |
| GET | `/api/courses/{id}/tests/` | Тесты курса |
| POST | `/api/courses/{id}/tests/{id}/submit/` | Отправить ответы |

### Дашборды
| Метод | URL | Описание |
|-------|-----|----------|
| GET | `/api/dashboard/student/` | Дашборд ученика |
| GET | `/api/dashboard/teacher/` | Дашборд учителя |

---

##  Технологии

### Backend
- Django 5.2
- Django REST Framework
- JWT аутентификация (SimpleJWT)
- SQLite / PostgreSQL
- Gunicorn (production)
- WhiteNoise (статика)

### Frontend
- React 18
- Vite (с HMR)
- Tailwind CSS
- Zustand (state management)
- Framer Motion (анимации)
- React Router 6
- Axios

### DevOps
- Docker & Docker Compose
- Multi-stage builds
- Volume mounting для development

---

##  Лицензия

MIT
