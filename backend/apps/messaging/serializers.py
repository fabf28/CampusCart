from rest_framework import serializers


class StartConversationSerializer(serializers.Serializer):
    recipient_id = serializers.IntegerField(min_value=1)
    listing_id = serializers.IntegerField(min_value=1, required=False, allow_null=True, default=None)
    content = serializers.CharField(required=False, allow_blank=True, default="")


class SendMessageSerializer(serializers.Serializer):
    content = serializers.CharField(trim_whitespace=True)

    def validate_content(self, value):
        cleaned = value.strip()
        if not cleaned:
            raise serializers.ValidationError("Message cannot be empty.")
        return cleaned
