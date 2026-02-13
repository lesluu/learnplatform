from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView
from django.utils import timezone
from django.db.models import Q
from .models import (
    User, Course, Enrollment, Lesson, LessonProgress,
    FlashcardSet, Flashcard, FlashcardProgress,
    Test, Question, Answer, TestAttempt, StudentAnswer
)
from .serializers import (
    UserSerializer, UserRegistrationSerializer,
    CourseListSerializer, CourseDetailSerializer, CourseCreateSerializer,
    EnrollmentSerializer, LessonSerializer, LessonProgressSerializer,
    FlashcardSetSerializer, FlashcardSetDetailSerializer, FlashcardSerializer,
    TestSerializer, TestDetailSerializer, TestTeacherDetailSerializer,
    QuestionSerializer, QuestionCreateSerializer, QuestionDetailSerializer,
    AnswerSerializer, AnswerDetailSerializer,
    TestAttemptSerializer, SubmitTestSerializer, FlashcardProgressSerializer
)


class IsTeacher(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'teacher'


class IsStudent(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'student'


class IsOwnerOrReadOnly(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        if hasattr(obj, 'teacher'):
            return obj.teacher == request.user
        return False


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = UserRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class UserProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)

    def put(self, request):
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class CourseViewSet(viewsets.ModelViewSet):
    queryset = Course.objects.all()
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        if self.action == 'list':
            return CourseListSerializer
        if self.action in ['create', 'update', 'partial_update']:
            return CourseCreateSerializer
        return CourseDetailSerializer

    def get_queryset(self):
        user = self.request.user
        if user.role == 'teacher':
            if self.action == 'list':
                return Course.objects.filter(teacher=user)
            return Course.objects.all()
        else:
            return Course.objects.filter(is_published=True)

    def perform_create(self, serializer):
        serializer.save(teacher=self.request.user)

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsTeacher()]
        return [permissions.IsAuthenticated()]

    @action(detail=False, methods=['get'])
    def available(self, request):
        courses = Course.objects.filter(is_published=True)
        serializer = CourseListSerializer(courses, many=True, context={'request': request})
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def my_courses(self, request):
        if request.user.role != 'student':
            return Response({'error': 'Только для учеников'}, status=status.HTTP_403_FORBIDDEN)
        enrollments = Enrollment.objects.filter(student=request.user)
        courses = [e.course for e in enrollments]
        serializer = CourseListSerializer(courses, many=True, context={'request': request})
        return Response(serializer.data)

    @action(detail=True, methods=['post'])
    def enroll(self, request, pk=None):
        course = self.get_object()
        if request.user.role != 'student':
            return Response({'error': 'Только ученики могут записываться на курсы'}, 
                          status=status.HTTP_403_FORBIDDEN)
        
        enrollment, created = Enrollment.objects.get_or_create(
            student=request.user, course=course
        )
        if created:
            return Response({'message': 'Вы успешно записались на курс'}, status=status.HTTP_201_CREATED)
        return Response({'message': 'Вы уже записаны на этот курс'}, status=status.HTTP_200_OK)

    @action(detail=True, methods=['post'])
    def unenroll(self, request, pk=None):
        course = self.get_object()
        try:
            enrollment = Enrollment.objects.get(student=request.user, course=course)
            enrollment.delete()
            return Response({'message': 'Вы отписались от курса'}, status=status.HTTP_200_OK)
        except Enrollment.DoesNotExist:
            return Response({'error': 'Вы не записаны на этот курс'}, status=status.HTTP_404_NOT_FOUND)


class LessonViewSet(viewsets.ModelViewSet):
    serializer_class = LessonSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        course_id = self.kwargs.get('course_pk')
        return Lesson.objects.filter(course_id=course_id)

    def perform_create(self, serializer):
        course_id = self.kwargs.get('course_pk')
        course = Course.objects.get(pk=course_id)
        serializer.save(course=course)

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsTeacher()]
        return [permissions.IsAuthenticated()]

    @action(detail=True, methods=['post'])
    def complete(self, request, course_pk=None, pk=None):
        lesson = self.get_object()
        progress, created = LessonProgress.objects.get_or_create(
            student=request.user, lesson=lesson
        )
        if not progress.completed:
            progress.completed = True
            progress.completed_at = timezone.now()
            progress.save()
        return Response({'message': 'Урок отмечен как пройденный'})


class FlashcardSetViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return FlashcardSetDetailSerializer
        return FlashcardSetSerializer

    def get_queryset(self):
        course_id = self.kwargs.get('course_pk')
        return FlashcardSet.objects.filter(course_id=course_id)

    def perform_create(self, serializer):
        course_id = self.kwargs.get('course_pk')
        course = Course.objects.get(pk=course_id)
        serializer.save(course=course)

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsTeacher()]
        return [permissions.IsAuthenticated()]


class FlashcardViewSet(viewsets.ModelViewSet):
    serializer_class = FlashcardSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        flashcard_set_id = self.kwargs.get('flashcard_set_pk')
        return Flashcard.objects.filter(flashcard_set_id=flashcard_set_id)

    def perform_create(self, serializer):
        flashcard_set_id = self.kwargs.get('flashcard_set_pk')
        flashcard_set = FlashcardSet.objects.get(pk=flashcard_set_id)
        serializer.save(flashcard_set=flashcard_set)

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsTeacher()]
        return [permissions.IsAuthenticated()]

    @action(detail=True, methods=['post'])
    def mark_learned(self, request, course_pk=None, flashcard_set_pk=None, pk=None):
        flashcard = self.get_object()
        progress, created = FlashcardProgress.objects.get_or_create(
            student=request.user, flashcard=flashcard
        )
        progress.learned = True
        progress.review_count += 1
        progress.last_reviewed = timezone.now()
        progress.save()
        return Response({'message': 'Карточка отмечена как изученная'})


class TestViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        if self.action == 'retrieve':
            if self.request.user.role == 'teacher':
                return TestTeacherDetailSerializer
            return TestDetailSerializer
        return TestSerializer

    def get_queryset(self):
        course_id = self.kwargs.get('course_pk')
        return Test.objects.filter(course_id=course_id)

    def perform_create(self, serializer):
        course_id = self.kwargs.get('course_pk')
        course = Course.objects.get(pk=course_id)
        serializer.save(course=course)

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsTeacher()]
        return [permissions.IsAuthenticated()]

    @action(detail=True, methods=['post'])
    def submit(self, request, course_pk=None, pk=None):
        test = self.get_object()
        serializer = SubmitTestSerializer(data=request.data)
        
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        attempt = TestAttempt.objects.create(
            student=request.user,
            test=test
        )

        total_score = 0
        max_score = 0
        answers_data = serializer.validated_data['answers']

        for answer_data in answers_data:
            question_id = answer_data['question_id']
            try:
                question = Question.objects.get(pk=question_id, test=test)
            except Question.DoesNotExist:
                continue

            max_score += question.points
            student_answer = StudentAnswer.objects.create(
                attempt=attempt,
                question=question
            )

            if question.question_type in ['single', 'multiple']:
                selected_ids = answer_data.get('selected_answers', [])
                correct_answers = set(question.answers.filter(is_correct=True).values_list('id', flat=True))
                selected_set = set(selected_ids)

                if selected_set == correct_answers:
                    student_answer.is_correct = True
                    student_answer.points_earned = question.points
                    total_score += question.points

                student_answer.selected_answers.set(selected_ids)
            else:
                student_answer.text_answer = answer_data.get('text_answer', '')

            student_answer.save()

        attempt.score = total_score
        attempt.max_score = max_score
        attempt.percentage = (total_score / max_score * 100) if max_score > 0 else 0
        attempt.passed = attempt.percentage >= test.passing_score
        attempt.finished_at = timezone.now()
        attempt.save()

        return Response(TestAttemptSerializer(attempt).data)

    @action(detail=True, methods=['get'])
    def my_attempts(self, request, course_pk=None, pk=None):
        test = self.get_object()
        attempts = TestAttempt.objects.filter(student=request.user, test=test)
        serializer = TestAttemptSerializer(attempts, many=True)
        return Response(serializer.data)


class QuestionViewSet(viewsets.ModelViewSet):
    permission_classes = [IsTeacher]

    def get_serializer_class(self):
        if self.action == 'create':
            return QuestionCreateSerializer
        return QuestionDetailSerializer

    def get_queryset(self):
        test_id = self.kwargs.get('test_pk')
        return Question.objects.filter(test_id=test_id)

    def perform_create(self, serializer):
        test_id = self.kwargs.get('test_pk')
        test = Test.objects.get(pk=test_id)
        serializer.save(test=test)


class AnswerViewSet(viewsets.ModelViewSet):
    serializer_class = AnswerDetailSerializer
    permission_classes = [IsTeacher]

    def get_queryset(self):
        question_id = self.kwargs.get('question_pk')
        return Answer.objects.filter(question_id=question_id)

    def perform_create(self, serializer):
        question_id = self.kwargs.get('question_pk')
        question = Question.objects.get(pk=question_id)
        serializer.save(question=question)


class StudentDashboardView(APIView):
    permission_classes = [IsStudent]

    def get(self, request):
        user = request.user
        enrollments = Enrollment.objects.filter(student=user)
        
        total_courses = enrollments.count()
        completed_courses = enrollments.filter(completed=True).count()
        
        recent_courses = Course.objects.filter(
            enrollments__student=user
        ).order_by('-enrollments__enrolled_at')[:5]
        
        test_attempts = TestAttempt.objects.filter(student=user).order_by('-finished_at')[:5]

        return Response({
            'total_courses': total_courses,
            'completed_courses': completed_courses,
            'in_progress_courses': total_courses - completed_courses,
            'recent_courses': CourseListSerializer(recent_courses, many=True, context={'request': request}).data,
            'recent_tests': TestAttemptSerializer(test_attempts, many=True).data,
        })


class TeacherDashboardView(APIView):
    permission_classes = [IsTeacher]

    def get(self, request):
        user = request.user
        courses = Course.objects.filter(teacher=user)
        
        total_courses = courses.count()
        published_courses = courses.filter(is_published=True).count()
        total_students = Enrollment.objects.filter(course__teacher=user).values('student').distinct().count()
        
        recent_courses = courses.order_by('-created_at')[:5]

        return Response({
            'total_courses': total_courses,
            'published_courses': published_courses,
            'draft_courses': total_courses - published_courses,
            'total_students': total_students,
            'recent_courses': CourseListSerializer(recent_courses, many=True, context={'request': request}).data,
        })
