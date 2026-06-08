from rest_framework import serializers
from .models import Tag, Company, Question, Hint, Solution, TestCase, Attempt, SavedQuestion


class TagSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tag
        fields = ["id", "name", "slug"]


class CompanySerializer(serializers.ModelSerializer):
    class Meta:
        model = Company
        fields = ["id", "name", "slug"]


class HintSerializer(serializers.ModelSerializer):
    class Meta:
        model = Hint
        fields = ["id", "content", "order"]


class SolutionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Solution
        fields = ["id", "content", "is_official"]


class TestCaseSerializer(serializers.ModelSerializer):
    class Meta:
        model = TestCase
        fields = ["id", "input_data", "expected_output", "is_hidden"]


class QuestionListSerializer(serializers.ModelSerializer):
    tags = TagSerializer(many=True, read_only=True)
    companies = CompanySerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = [
            "id",
            "title",
            "slug",
            "difficulty",
            "question_type",
            "is_premium",
            "tags",
            "companies",
            "created_at",
        ]


class QuestionDetailSerializer(serializers.ModelSerializer):
    tags = TagSerializer(many=True, read_only=True)
    companies = CompanySerializer(many=True, read_only=True)
    hints = HintSerializer(many=True, read_only=True)
    solutions = SolutionSerializer(many=True, read_only=True)
    # test_cases = TestCaseSerializer(many=True, read_only=True) # Hide test cases in detail view for now
    test_cases = serializers.SerializerMethodField()

    class Meta:
        model = Question
        fields = [
            "id",
            "title",
            "slug",
            "statement",
            "difficulty",
            "question_type",
            "is_premium",
            "starter_code",
            "expected_output",
            "tags",
            "companies",
            "hints",
            "solutions",
            "test_cases",
            "created_at",
        ]

    def get_test_cases(self, obj):
        visible_test_cases = obj.test_cases.filter(is_hidden=False)
        return TestCaseSerializer(visible_test_cases, many=True).data
    

class AttemptSerializer(serializers.ModelSerializer):
    question_title = serializers.CharField(source="question.title", read_only=True)

    class Meta:
        model = Attempt
        fields = [
            "id",
            "question",
            "question_title",
            "code",
            "language",
            "status",
            "score",
            "total_tests",
            "submitted_at",
        ]
        read_only_fields = ["id", "submitted_at", "question_title"]


class SavedQuestionSerializer(serializers.ModelSerializer):
    question = QuestionListSerializer(read_only=True)

    class Meta:
        model = SavedQuestion
        fields = ["id", "question", "saved_at"]


class ProgressSerializer(serializers.Serializer):
    total_attempts = serializers.IntegerField()
    completed_questions = serializers.IntegerField()
    saved_questions = serializers.IntegerField()
    recent_attempts = AttemptSerializer(many=True)
