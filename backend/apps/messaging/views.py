from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from . import selectors, services
from .permissions import IsVerifiedStudent
from .serializers import SendMessageSerializer, StartConversationSerializer


@api_view(["GET", "POST"])
@permission_classes([IsVerifiedStudent])
def conversation_collection(request):
    student_id = request.user.user_id

    if request.method == "GET":
        return Response(selectors.list_conversations(student_id))

    serializer = StartConversationSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    data = serializer.validated_data

    try:
        conversation_id = services.start_conversation(
            starter_id=student_id,
            recipient_id=data["recipient_id"],
            listing_id=data.get("listing_id"),
            initial_content=data.get("content", ""),
        )
    except LookupError as exc:
        return Response({"detail": str(exc)}, status=status.HTTP_404_NOT_FOUND)
    except ValueError as exc:
        return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

    detail = selectors.get_conversation_detail(conversation_id, student_id)
    return Response(detail, status=status.HTTP_201_CREATED)


@api_view(["GET"])
@permission_classes([IsVerifiedStudent])
def messageable_students(request):
    return Response(selectors.list_messageable_students(request.user.user_id))


@api_view(["GET", "POST"])
@permission_classes([IsVerifiedStudent])
def conversation_messages(request, conversation_id):
    student_id = request.user.user_id
    detail = selectors.get_conversation_detail(conversation_id, student_id)
    if detail is None:
        return Response(
            {"detail": "Conversation not found."},
            status=status.HTTP_404_NOT_FOUND,
        )

    if request.method == "GET":
        services.mark_conversation_read(conversation_id, student_id)
        messages = selectors.list_messages(conversation_id, student_id)
        return Response({"conversation": detail, "messages": messages})

    serializer = SendMessageSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    try:
        services.send_message(
            conversation_id=conversation_id,
            sender_id=student_id,
            content=serializer.validated_data["content"],
        )
    except ValueError as exc:
        return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

    messages = selectors.list_messages(conversation_id, student_id)
    return Response(
        {"conversation": detail, "messages": messages},
        status=status.HTTP_201_CREATED,
    )
