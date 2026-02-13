from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import (
    User, Course, Enrollment, Lesson, LessonProgress,
    FlashcardSet, Flashcard, FlashcardProgress,
    Test, Question, Answer, TestAttempt, StudentAnswer
)


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = ['username', 'email', 'role', 'is_active']
    list_filter = ['role', 'is_active']
    fieldsets = UserAdmin.fieldsets + (
        ('Дополнительно', {'fields': ('role', 'avatar', 'bio')}),
    )


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = ['title', 'teacher', 'level', 'is_published', 'created_at']
    list_filter = ['level', 'is_published']
    search_fields = ['title', 'description']


@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    list_display = ['student', 'course', 'enrolled_at', 'completed', 'progress']
    list_filter = ['completed']


@admin.register(Lesson)
class LessonAdmin(admin.ModelAdmin):
    list_display = ['title', 'course', 'order']
    list_filter = ['course']


@admin.register(FlashcardSet)
class FlashcardSetAdmin(admin.ModelAdmin):
    list_display = ['title', 'course', 'order']
    list_filter = ['course']


@admin.register(Flashcard)
class FlashcardAdmin(admin.ModelAdmin):
    list_display = ['word', 'translation', 'flashcard_set']
    list_filter = ['flashcard_set']
    search_fields = ['word', 'translation']


@admin.register(Test)
class TestAdmin(admin.ModelAdmin):
    list_display = ['title', 'course', 'passing_score', 'time_limit']
    list_filter = ['course']


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ['text', 'test', 'question_type', 'points']
    list_filter = ['test', 'question_type']


@admin.register(Answer)
class AnswerAdmin(admin.ModelAdmin):
    list_display = ['text', 'question', 'is_correct']
    list_filter = ['is_correct']


admin.site.register(LessonProgress)
admin.site.register(FlashcardProgress)
admin.site.register(TestAttempt)
admin.site.register(StudentAnswer)
