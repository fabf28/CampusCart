from decimal import Decimal
from rest_framework import serializers


class ListingCreateSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=200, trim_whitespace=True)
    price = serializers.DecimalField(max_digits=10, decimal_places=2, min_value=Decimal("0.00"))
    description = serializers.CharField(trim_whitespace=True)
    condition = serializers.CharField(max_length=50, trim_whitespace=True)
    category = serializers.CharField(max_length=50, trim_whitespace=True)
    preferred_location = serializers.CharField(
        max_length=150, required=False, allow_blank=True, allow_null=True, default=None
    )

    def validate_title(self, value):
        if not value.strip():
            raise serializers.ValidationError("Title cannot be empty.")
        return value.strip()

    def validate_description(self, value):
        if not value.strip():
            raise serializers.ValidationError("Description cannot be empty.")
        return value.strip()


class ListingUpdateSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=200, required=False, trim_whitespace=True)
    price = serializers.DecimalField(
        max_digits=10, decimal_places=2, min_value=Decimal("0.00"), required=False
    )
    description = serializers.CharField(required=False, trim_whitespace=True)
    condition = serializers.CharField(max_length=50, required=False, trim_whitespace=True)
    category = serializers.CharField(max_length=50, required=False, trim_whitespace=True)
    preferred_location = serializers.CharField(
        max_length=150, required=False, allow_blank=True, allow_null=True
    )
    remove_images = serializers.ListField(
        child=serializers.CharField(), required=False, default=list
    )

    def validate_title(self, value):
        if not value.strip():
            raise serializers.ValidationError("Title cannot be empty.")
        return value.strip()

    def validate_description(self, value):
        if not value.strip():
            raise serializers.ValidationError("Description cannot be empty.")
        return value.strip()


class MarkSoldSerializer(serializers.Serializer):
    buyer_id = serializers.IntegerField(min_value=1)
    final_price = serializers.DecimalField(
        max_digits=10, decimal_places=2, min_value=Decimal("0.00")
    )
