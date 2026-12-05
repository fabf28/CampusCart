from django.urls import path

from . import views

app_name = "listings"
urlpatterns = [
    path("", views.listing_collection, name="listing-collection"),
    path("mine/", views.my_listings, name="my-listings"),
    path("saved/", views.saved_listings, name="saved-listings"),
    path("<int:listing_id>/", views.listing_detail, name="listing-detail"),
    path("<int:listing_id>/buyers/", views.listing_buyers, name="listing-buyers"),
    path("<int:listing_id>/mark-sold/", views.mark_sold, name="mark-sold"),
    path("<int:listing_id>/save/", views.toggle_save, name="toggle-save"),
]
