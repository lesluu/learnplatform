from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import (
    User, Course, Enrollment, Lesson, LessonProgress,
    FlashcardSet, Flashcard, FlashcardProgress,
    Test, Question, Answer, TestAttempt, StudentAnswer
)


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'role', 'avatar', 'bio', 'first_name', 'last_name']
        read_only_fields = ['id']


class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'password2', 'role', 'first_name', 'last_name']

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({'password': 'Пароли не совпадают'})
        return attrs

    def create(self, validated_data):
        validated_data.pop('password2')
        user = User.objects.create_user(**validated_data)
        return user


class AnswerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Answer
        fields = ['id', 'text', 'is_correct', 'order']
        extra_kwargs = {'is_correct': {'write_only': True}}


class AnswerDetailSerializer(serializers.ModelSerializer):
    class Meta:
        model = Answer
        fields = ['id', 'text', 'is_correct', 'order']


class QuestionSerializer(serializers.ModelSerializer):
    answers = AnswerSerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = ['id', 'question_type', 'text', 'points', 'order', 'answers']


class QuestionDetailSerializer(serializers.ModelSerializer):
    answers = AnswerDetailSerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = ['id', 'question_type', 'text', 'points', 'order', 'answers']


class QuestionCreateSerializer(serializers.ModelSerializer):
    answers = AnswerDetailSerializer(many=True)

    class Meta:
        model = Question
        fields = ['id', 'question_type', 'text', 'points', 'order', 'answers']

    def create(self, validated_data):
        answers_data = validated_data.pop('answers')
        question = Question.objects.create(**validated_data)
        for answer_data in answers_data:
            Answer.objects.create(question=question, **answer_data)
        return question


class TestSerializer(serializers.ModelSerializer):
    questions_count = serializers.SerializerMethodField()

    class Meta:
        model = Test
        fields = ['id', 'title', 'description', 'time_limit', 'passing_score', 'order', 'questions_count', 'created_at']

    def get_questions_count(self, obj):
        return obj.questions.count()


class TestDetailSerializer(serializers.ModelSerializer):
    questions = QuestionSerializer(many=True, read_only=True)

    class Meta:
        model = Test
        fields = ['id', 'title', 'description', 'time_limit', 'passing_score', 'order', 'questions', 'created_at']


class TestTeacherDetailSerializer(serializers.ModelSerializer):
    questions = QuestionDetailSerializer(many=True, read_only=True)

    class Meta:
        model = Test
        fields = ['id', 'title', 'description', 'time_limit', 'passing_score', 'order', 'questions', 'created_at']


class FlashcardSerializer(serializers.ModelSerializer):
    class Meta:
        model = Flashcard
        fields = ['id', 'word', 'translation', 'example', 'pronunciation', 'image', 'order']


class FlashcardSetSerializer(serializers.ModelSerializer):
    cards_count = serializers.SerializerMethodField()

    class Meta:
        model = FlashcardSet
        fields = ['id', 'title', 'description', 'order', 'cards_count', 'created_at']

    def get_cards_count(self, obj):
        return obj.cards.count()


class FlashcardSetDetailSerializer(serializers.ModelSerializer):
    cards = FlashcardSerializer(many=True, read_only=True)

    class Meta:
        model = FlashcardSet
        fields = ['id', 'title', 'description', 'order', 'cards', 'created_at']


class LessonSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lesson
        fields = ['id', 'title', 'content', 'video_url', 'order', 'created_at']


class LessonProgressSerializer(serializers.ModelSerializer):
    class Meta:
        model = LessonProgress
        fields = ['id', 'lesson', 'completed', 'completed_at']


class EnrollmentSerializer(serializers.ModelSerializer):
    student = UserSerializer(read_only=True)
    course_title = serializers.CharField(source='course.title', read_only=True)

    class Meta:
        model = Enrollment
        fields = ['id', 'student', 'course', 'course_title', 'enrolled_at', 'completed', 'progress']


class CourseListSerializer(serializers.ModelSerializer):
    teacher = UserSerializer(read_only=True)
    lessons_count = serializers.SerializerMethodField()
    students_count = serializers.SerializerMethodField()
    is_enrolled = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = [
            'id', 'title', 'description', 'teacher', 'cover_image', 'level',
            'is_published', 'created_at', 'lessons_count', 'students_count', 'is_enrolled'
        ]

    def get_lessons_count(self, obj):
        return obj.lessons.count()

    def get_students_count(self, obj):
        return obj.enrollments.count()

    def get_is_enrolled(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.enrollments.filter(student=request.user).exists()
        return False


class CourseDetailSerializer(serializers.ModelSerializer):
    teacher = UserSerializer(read_only=True)
    lessons = LessonSerializer(many=True, read_only=True)
    flashcard_sets = FlashcardSetSerializer(many=True, read_only=True)
    tests = TestSerializer(many=True, read_only=True)
    is_enrolled = serializers.SerializerMethodField()
    enrollment = serializers.SerializerMethodField()

    class Meta:
        model = Course
        fields = [
            'id', 'title', 'description', 'teacher', 'cover_image', 'level',
            'is_published', 'created_at', 'updated_at', 'lessons', 'flashcard_sets',
            'tests', 'is_enrolled', 'enrollment'
        ]

    def get_is_enrolled(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.enrollments.filter(student=request.user).exists()
        return False

    def get_enrollment(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            enrollment = obj.enrollments.filter(student=request.user).first()
            if enrollment:
                return EnrollmentSerializer(enrollment).data
        return None


class CourseCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = ['id', 'title', 'description', 'cover_image', 'level', 'is_published']


class TestAttemptSerializer(serializers.ModelSerializer):
    test_title = serializers.CharField(source='test.title', read_only=True)

    class Meta:
        model = TestAttempt
        fields = ['id', 'test', 'test_title', 'score', 'max_score', 'percentage', 'passed', 'started_at', 'finished_at']


class StudentAnswerSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentAnswer
        fields = ['id', 'question', 'selected_answers', 'text_answer', 'is_correct', 'points_earned']


class SubmitTestSerializer(serializers.Serializer):
    answers = serializers.ListField(child=serializers.DictField())

    def validate_answers(self, value):
        for answer in value:
            if 'question_id' not in answer:
                raise serializers.ValidationError('Каждый ответ должен содержать question_id')
            if 'selected_answers' not in answer and 'text_answer' not in answer:
                raise serializers.ValidationError('Каждый ответ должен содержать selected_answers или text_answer')
        return value


class FlashcardProgressSerializer(serializers.ModelSerializer):
    class Meta:
        model = FlashcardProgress
        fields = ['id', 'flashcard', 'learned', 'review_count', 'last_reviewed']
