from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_nested import routers
from .views import (
    RegisterView, UserProfileView,
    CourseViewSet, LessonViewSet, FlashcardSetViewSet, FlashcardViewSet,
    TestViewSet, QuestionViewSet, AnswerViewSet,
    StudentDashboardView, TeacherDashboardView
)

router = DefaultRouter()
router.register(r'courses', CourseViewSet, basename='course')

courses_router = routers.NestedDefaultRouter(router, r'courses', lookup='course')
courses_router.register(r'lessons', LessonViewSet, basename='course-lessons')
courses_router.register(r'flashcard-sets', FlashcardSetViewSet, basename='course-flashcard-sets')
courses_router.register(r'tests', TestViewSet, basename='course-tests')

flashcard_sets_router = routers.NestedDefaultRouter(courses_router, r'flashcard-sets', lookup='flashcard_set')
flashcard_sets_router.register(r'cards', FlashcardViewSet, basename='flashcard-set-cards')

tests_router = routers.NestedDefaultRouter(courses_router, r'tests', lookup='test')
tests_router.register(r'questions', QuestionViewSet, basename='test-questions')

questions_router = routers.NestedDefaultRouter(tests_router, r'questions', lookup='question')
questions_router.register(r'answers', AnswerViewSet, basename='question-answers')

urlpatterns = [
    path('', include(router.urls)),
    path('', include(courses_router.urls)),
    path('', include(flashcard_sets_router.urls)),
    path('', include(tests_router.urls)),
    path('', include(questions_router.urls)),
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/profile/', UserProfileView.as_view(), name='profile'),
    path('dashboard/student/', StudentDashboardView.as_view(), name='student-dashboard'),
    path('dashboard/teacher/', TeacherDashboardView.as_view(), name='teacher-dashboard'),
]
