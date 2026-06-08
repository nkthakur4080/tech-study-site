from django_filters.rest_framework import DjangoFilterBackend
from rest_framework import generics, filters, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Question, Attempt, SavedQuestion, Subscription
from .serializers import (
    QuestionListSerializer,
    QuestionDetailSerializer,
    AttemptSerializer,
    SavedQuestionSerializer,
    ProgressSerializer,
)

import stripe
from django.conf import settings
from django.contrib.auth import get_user_model
from django.http import HttpResponse
from datetime import datetime, timezone as datetime_timezone

stripe.api_key = settings.STRIPE_SECRET_KEY
User = get_user_model()

class QuestionListAPIView(generics.ListAPIView):
    queryset = Question.objects.prefetch_related("tags", "companies").all().order_by("-created_at")
    serializer_class = QuestionListSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ["difficulty", "question_type", "is_premium"]
    search_fields = ["title", "statement"]
    ordering_fields = ["created_at", "title"]

    def get_queryset(self):
        queryset = super().get_queryset()
        tag = self.request.query_params.get("tag")
        company = self.request.query_params.get("company")

        if tag:
            queryset = queryset.filter(tags__slug=tag)

        if company:
            queryset = queryset.filter(companies__slug=company)

        return queryset.distinct()


class QuestionDetailAPIView(generics.RetrieveAPIView):
    serializer_class = QuestionDetailSerializer
    lookup_field = "slug"

    def get_queryset(self):
        return Question.objects.prefetch_related(
            "tags",
            "companies",
            "hints",
            "solutions",
            "test_cases",
        )

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()

        if instance.is_premium:
            if not request.user.is_authenticated:
                return Response(
                    {"detail": "Authentication required for premium content."},
                    status=status.HTTP_401_UNAUTHORIZED,
                )

            subscription = getattr(request.user, "subscription", None)
            if not subscription or not subscription.is_active:
                return Response(
                    {"detail": "Premium subscription required."},
                    status=status.HTTP_403_FORBIDDEN,
                )

        serializer = self.get_serializer(instance)
        return Response(serializer.data)



class SubmitAttemptAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, slug):
        try:
            question = Question.objects.get(slug=slug)
        except Question.DoesNotExist:
            return Response({"detail": "Question not found."}, status=status.HTTP_404_NOT_FOUND)

        code = request.data.get("code", "")
        language = request.data.get("language", "javascript")
        status_value = request.data.get("status", "failed")
        score = request.data.get("score", 0)
        total_tests = request.data.get("total_tests", 0)

        attempt = Attempt.objects.create(
            user=request.user,
            question=question,
            code=code,
            language=language,
            status=status_value,
            score=score,
            total_tests=total_tests,
        )

        serializer = AttemptSerializer(attempt)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class QuestionAttemptListAPIView(generics.ListAPIView):
    serializer_class = AttemptSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Attempt.objects.filter(
            user=self.request.user,
            question__slug=self.kwargs["slug"],
        ).select_related("question").order_by("-submitted_at")
    

class SaveQuestionAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, slug):
        try:
            question = Question.objects.get(slug=slug)
        except Question.DoesNotExist:
            return Response({"detail": "Question not found."}, status=status.HTTP_404_NOT_FOUND)

        saved_question, created = SavedQuestion.objects.get_or_create(
            user=request.user,
            question=question,
        )

        if not created:
            saved_question.delete()
            return Response({"saved": False}, status=status.HTTP_200_OK)

        return Response({"saved": True}, status=status.HTTP_201_CREATED)


class SavedQuestionListAPIView(generics.ListAPIView):
    serializer_class = SavedQuestionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return SavedQuestion.objects.filter(user=self.request.user).select_related("question")


class ProgressAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user_attempts = Attempt.objects.filter(user=request.user).select_related("question")
        completed_questions = (
            Attempt.objects.filter(user=request.user, status="passed")
            .values("question")
            .distinct()
            .count()
        )
        saved_questions_count = SavedQuestion.objects.filter(user=request.user).count()
        recent_attempts = user_attempts.order_by("-submitted_at")[:5]

        data = {
            "total_attempts": user_attempts.count(),
            "completed_questions": completed_questions,
            "saved_questions": saved_questions_count,
            "recent_attempts": recent_attempts,
        }

        serializer = ProgressSerializer(data)
        return Response(serializer.data)


class CreateCheckoutSessionAPIView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        user_id = str(request.user.id)

        checkout_session = stripe.checkout.Session.create(
            payment_method_types=["card"],
            mode="subscription",
            customer_email=request.user.email,
            client_reference_id=user_id,
            line_items=[
                {
                    "price": settings.STRIPE_PRICE_ID,
                    "quantity": 1,
                }
            ],
            success_url=f"{settings.FRONTEND_URL}/dashboard?payment=success",
            cancel_url=f"{settings.FRONTEND_URL}/pricing?payment=cancelled",
            metadata={
                "user_id": user_id,
            },
            subscription_data={
                "metadata": {
                    "user_id": user_id,
                },
            },
        )

        return Response({"checkout_url": checkout_session.url})


def sync_subscription(user_id, customer_id, subscription_id, status_value="active", period_end=None):
    if not user_id:
        return

    if not User.objects.filter(id=user_id).exists():
        return

    defaults = {
        "stripe_customer_id": customer_id or "",
        "stripe_subscription_id": subscription_id or "",
        "status": status_value or "inactive",
    }

    if period_end:
        defaults["current_period_end"] = datetime.fromtimestamp(
            period_end,
            tz=datetime_timezone.utc,
        )

    Subscription.objects.update_or_create(
        user_id=user_id,
        defaults=defaults,
    )


def stripe_value(stripe_object, key, default=None):
    try:
        return stripe_object[key]
    except (KeyError, TypeError):
        return default


class StripeWebhookAPIView(APIView):
    permission_classes = []
    authentication_classes = []

    def post(self, request):
        payload = request.body
        sig_header = request.META.get("HTTP_STRIPE_SIGNATURE")
        endpoint_secret = settings.STRIPE_WEBHOOK_SECRET

        try:
            event = stripe.Webhook.construct_event(payload, sig_header, endpoint_secret)
        except ValueError:
            return HttpResponse(status=400)
        except stripe.error.SignatureVerificationError:
            return HttpResponse(status=400)

        if event["type"] == "checkout.session.completed":
            session = event["data"]["object"]
            metadata = stripe_value(session, "metadata", {}) or {}
            user_id = stripe_value(metadata, "user_id") or stripe_value(session, "client_reference_id")
            customer_id = stripe_value(session, "customer")
            subscription_id = stripe_value(session, "subscription")

            sync_subscription(user_id, customer_id, subscription_id)

        elif event["type"] in ["customer.subscription.created", "customer.subscription.updated"]:
            subscription = event["data"]["object"]
            metadata = stripe_value(subscription, "metadata", {}) or {}
            customer_id = stripe_value(subscription, "customer")
            subscription_id = stripe_value(subscription, "id")
            status_value = stripe_value(subscription, "status", "inactive")
            period_end = stripe_value(subscription, "current_period_end")
            user_id = stripe_value(metadata, "user_id")

            if user_id:
                sync_subscription(user_id, customer_id, subscription_id, status_value, period_end)
                return HttpResponse(status=200)

            try:
                local_subscription = Subscription.objects.get(stripe_customer_id=customer_id)
                local_subscription.status = status_value
                if period_end:
                    local_subscription.current_period_end = datetime.fromtimestamp(
                        period_end,
                        tz=datetime_timezone.utc,
                    )
                local_subscription.save()
            except Subscription.DoesNotExist:
                pass

        elif event["type"] == "customer.subscription.deleted":
            subscription = event["data"]["object"]
            customer_id = stripe_value(subscription, "customer")

            try:
                local_subscription = Subscription.objects.get(stripe_customer_id=customer_id)
                local_subscription.status = "canceled"
                local_subscription.save()
            except Subscription.DoesNotExist:
                pass

        return HttpResponse(status=200)
