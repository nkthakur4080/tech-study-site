from django.contrib import admin
from .models import Tag, Company, Question, Hint, Solution, TestCase, Attempt, SavedQuestion, Subscription


@admin.register(Tag)
class TagAdmin(admin.ModelAdmin):
    list_display = ("name", "slug")
    search_fields = ("name", "slug")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Company)
class CompanyAdmin(admin.ModelAdmin):
    list_display = ("name", "slug")
    search_fields = ("name", "slug")
    prepopulated_fields = {"slug": ("name",)}


class HintInline(admin.TabularInline):
    model = Hint
    extra = 1


class SolutionInline(admin.TabularInline):
    model = Solution
    extra = 1


class TestCaseInline(admin.TabularInline):
    model = TestCase
    extra = 1


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ("title", "difficulty", "question_type", "is_premium", "created_at")
    list_filter = ("difficulty", "question_type", "is_premium", "tags", "companies")
    search_fields = ("title", "slug", "statement")
    prepopulated_fields = {"slug": ("title",)}
    filter_horizontal = ("tags", "companies")
    inlines = [HintInline, SolutionInline, TestCaseInline]


@admin.register(Attempt)
class AttemptAdmin(admin.ModelAdmin):
    list_display = ("user", "question", "status", "score", "total_tests", "submitted_at")
    list_filter = ("status", "language", "submitted_at")
    search_fields = ("user__username", "question__title")

@admin.register(SavedQuestion)
class SavedQuestionAdmin(admin.ModelAdmin):
    list_display = ("user", "question", "saved_at")
    search_fields = ("user__username", "question__title")

@admin.register(Subscription)
class SubscriptionAdmin(admin.ModelAdmin):
    list_display = ("user", "status", "stripe_customer_id", "stripe_subscription_id", "current_period_end")
    list_filter = ("status",)
    search_fields = ("user__username", "stripe_customer_id", "stripe_subscription_id")