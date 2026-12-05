from django.urls import path

from . import views

app_name = "messaging"
urlpatterns = [
    path("conversations/", views.conversation_collection, name="conversation-collection"),
    path("conversations/<int:conversation_id>/", views.conversation_messages, name="conversation-messages"),
    path("students/", views.messageable_students, name="messageable-students"),
]
