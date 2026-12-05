import json
from decimal import Decimal, InvalidOperation

from rest_framework import status
from rest_framework.decorators import api_view, parser_classes, permission_classes
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from . import selectors, services
from .permissions import IsVerifiedStudent, get_optional_student_id, get_student_id
from .serializers import (
    ListingCreateSerializer,
    ListingUpdateSerializer,
    MarkSoldSerializer,
)


def _extract_payload(request):
    """Normalize JSON or multipart/form-data request payload into a plain dict."""
    if hasattr(request.data, "getlist"):
        data = {}
        for key in request.data.keys():
            if key == "images":
                continue
            if key == "remove_images":
                raw_list = request.data.getlist("remove_images")
                if len(raw_list) == 1 and raw_list[0].startswith("["):
                    try:
                        data["remove_images"] = json.loads(raw_list[0])
                    except ValueError:
                        data["remove_images"] = raw_list
                else:
                    data["remove_images"] = raw_list
            else:
                data[key] = request.data.get(key)
        return data
    return dict(request.data)


@api_view(["GET", "POST"])
@parser_classes([JSONParser, MultiPartParser, FormParser])
@permission_classes([AllowAny])
def listing_collection(request):
    if request.method == "GET":
        max_price_raw = request.query_params.get("max_price")
        max_price = None
        if max_price_raw not in (None, ""):
            try:
                max_price = Decimal(max_price_raw)
                if max_price < 0:
                    raise InvalidOperation
            except InvalidOperation:
                return Response(
                    {"detail": "max_price must be a non-negative number."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        listings = selectors.search_listings(
            q=request.query_params.get("q"),
            category=request.query_params.get("category"),
            condition=request.query_params.get("condition"),
            max_price=max_price,
            preferred_location=request.query_params.get("preferred_location"),
            viewer_id=get_optional_student_id(request),
        )
        return Response(listings)

    # POST: create listing (verified students only)
    perm = IsVerifiedStudent()
    if not perm.has_permission(request, None):
        return Response({"detail": perm.message}, status=status.HTTP_403_FORBIDDEN)

    seller_id = get_student_id(request)
    serializer = ListingCreateSerializer(data=_extract_payload(request))
    serializer.is_valid(raise_exception=True)

    files = request.FILES.getlist("images")
    listing_id = services.create_listing(seller_id, serializer.validated_data, files=files)
    detail = selectors.get_listing_detail(listing_id, viewer_id=seller_id)
    return Response(detail, status=status.HTTP_201_CREATED)


@api_view(["GET"])
@permission_classes([IsVerifiedStudent])
def my_listings(request):
    seller_id = get_student_id(request)
    return Response(selectors.get_my_listings(seller_id))


@api_view(["GET"])
@permission_classes([IsVerifiedStudent])
def saved_listings(request):
    student_id = get_student_id(request)
    return Response(selectors.get_saved_listings(student_id))


@api_view(["GET", "PATCH", "DELETE"])
@parser_classes([JSONParser, MultiPartParser, FormParser])
@permission_classes([AllowAny])
def listing_detail(request, listing_id):
    if request.method == "GET":
        viewer_id = get_optional_student_id(request)
        detail = selectors.get_listing_detail(listing_id, viewer_id=viewer_id)
        if detail is None:
            return Response({"detail": "Listing not found."}, status=status.HTTP_404_NOT_FOUND)
        return Response(detail)

    perm = IsVerifiedStudent()
    if not perm.has_permission(request, None):
        return Response({"detail": perm.message}, status=status.HTTP_403_FORBIDDEN)

    seller_id = get_student_id(request)

    if request.method == "PATCH":
        serializer = ListingUpdateSerializer(data=_extract_payload(request), partial=True)
        serializer.is_valid(raise_exception=True)
        files = request.FILES.getlist("images")
        outcome = services.update_listing(
            listing_id, seller_id, serializer.validated_data, files=files
        )
        if outcome == "not_found":
            return Response({"detail": "Listing not found."}, status=status.HTTP_404_NOT_FOUND)
        if outcome == "forbidden":
            return Response(
                {"detail": "You can only edit your own listings."},
                status=status.HTTP_403_FORBIDDEN,
            )
        if outcome == "not_active":
            return Response(
                {"detail": "Only active listings can be edited."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return Response(selectors.get_listing_detail(listing_id, viewer_id=seller_id))

    # DELETE -> withdraw listing
    outcome = services.withdraw_listing(listing_id, seller_id)
    if outcome == "not_found":
        return Response({"detail": "Listing not found."}, status=status.HTTP_404_NOT_FOUND)
    if outcome == "forbidden":
        return Response(
            {"detail": "You can only delete your own listings."},
            status=status.HTTP_403_FORBIDDEN,
        )
    if outcome == "not_active":
        return Response(
            {"detail": "Only active listings can be deleted."},
            status=status.HTTP_400_BAD_REQUEST,
        )
    return Response({"detail": "Listing withdrawn.", "listing_id": listing_id})


@api_view(["GET"])
@permission_classes([IsVerifiedStudent])
def listing_buyers(request, listing_id):
    seller_id = get_student_id(request)
    buyers = selectors.get_listing_buyers(listing_id, seller_id)
    if buyers is None:
        return Response({"detail": "Listing not found."}, status=status.HTTP_404_NOT_FOUND)
    if buyers == "forbidden":
        return Response(
            {"detail": "Only the seller can view buyers for this listing."},
            status=status.HTTP_403_FORBIDDEN,
        )
    return Response(buyers)


@api_view(["POST"])
@permission_classes([IsVerifiedStudent])
def mark_sold(request, listing_id):
    seller_id = get_student_id(request)
    serializer = MarkSoldSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)

    try:
        services.mark_listing_sold(
            listing_id=listing_id,
            seller_id=seller_id,
            buyer_id=serializer.validated_data["buyer_id"],
            final_price=serializer.validated_data["final_price"],
        )
    except ValueError as exc:
        return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

    return Response(selectors.get_listing_detail(listing_id, viewer_id=seller_id))


@api_view(["POST", "DELETE"])
@permission_classes([IsVerifiedStudent])
def toggle_save(request, listing_id):
    student_id = get_student_id(request)

    if request.method == "POST":
        outcome = services.save_listing(student_id, listing_id)
        if outcome == "not_found":
            return Response({"detail": "Listing not found."}, status=status.HTTP_404_NOT_FOUND)
        if outcome == "not_active":
            return Response(
                {"detail": "Only active listings can be saved."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return Response({"saved": True, "listing_id": listing_id}, status=status.HTTP_201_CREATED)

    services.unsave_listing(student_id, listing_id)
    return Response({"saved": False, "listing_id": listing_id})
