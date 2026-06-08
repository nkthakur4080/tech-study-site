from django.urls import path
from .views import (
    QuestionListAPIView,
    QuestionDetailAPIView,
    SubmitAttemptAPIView,
    QuestionAttemptListAPIView,
    SaveQuestionAPIView,
    SavedQuestionListAPIView,
    ProgressAPIView,
    CreateCheckoutSessionAPIView,
    StripeWebhookAPIView,
)

urlpatterns = [
    path("questions/", QuestionListAPIView.as_view(), name="question-list"),
    path("questions/<slug:slug>/", QuestionDetailAPIView.as_view(), name="question-detail"),
    path("questions/<slug:slug>/submit/", SubmitAttemptAPIView.as_view(), name="question-submit"),
    path("questions/<slug:slug>/attempts/", QuestionAttemptListAPIView.as_view(), name="question-attempts"),
    path("questions/<slug:slug>/save/", SaveQuestionAPIView.as_view(), name="question-save"),
    path("me/saved-questions/", SavedQuestionListAPIView.as_view(), name="saved-questions"),
    path("me/progress/", ProgressAPIView.as_view(), name="progress"),
    path("billing/create-checkout-session/", CreateCheckoutSessionAPIView.as_view(), name="create-checkout-session"),
    path("billing/webhook/", StripeWebhookAPIView.as_view(), name="stripe-webhook"),
]
