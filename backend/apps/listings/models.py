from django.conf import settings
from django.db import models
from django.utils.text import slugify


class Amenity(models.Model):
    name = models.CharField(max_length=64, unique=True)
    icon_key = models.CharField(max_length=32, blank=True)

    class Meta:
        ordering = ["name"]
        verbose_name_plural = "amenities"

    def __str__(self):
        return self.name


class Listing(models.Model):
    class PropertyType(models.TextChoices):
        ENTIRE = "entire", "Entire place"
        PRIVATE = "private", "Private room"
        SHARED = "shared", "Shared room"

    class Status(models.TextChoices):
        DRAFT = "draft", "Draft"
        LIVE = "live", "Live"
        PAUSED = "paused", "Paused"

    host = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="listings"
    )
    title = models.CharField(max_length=140)
    slug = models.SlugField(max_length=160, unique=True, blank=True)
    description = models.TextField(blank=True)
    property_type = models.CharField(
        max_length=16, choices=PropertyType.choices, default=PropertyType.ENTIRE
    )

    address = models.CharField(max_length=255, blank=True)
    city = models.CharField(max_length=120)
    region = models.CharField(max_length=120, blank=True)
    country = models.CharField(max_length=120, default="United States")

    guests = models.PositiveSmallIntegerField(default=1)
    bedrooms = models.PositiveSmallIntegerField(default=0)
    bathrooms = models.DecimalField(max_digits=3, decimal_places=1, default=1)

    supports_short = models.BooleanField(default=True)
    supports_long = models.BooleanField(default=False)
    nightly_price = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True)
    monthly_price = models.DecimalField(max_digits=9, decimal_places=2, null=True, blank=True)
    cleaning_fee = models.DecimalField(max_digits=7, decimal_places=2, default=0)
    monthly_discount_pct = models.PositiveSmallIntegerField(default=0)
    min_nights = models.PositiveSmallIntegerField(default=1)
    min_months = models.PositiveSmallIntegerField(default=1)

    instant_book = models.BooleanField(default=False)
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.DRAFT)

    amenities = models.ManyToManyField(Amenity, blank=True, related_name="listings")

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return self.title

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(self.title)[:150]
            slug = base
            n = 1
            while Listing.objects.filter(slug=slug).exclude(pk=self.pk).exists():
                n += 1
                slug = f"{base}-{n}"
            self.slug = slug
        super().save(*args, **kwargs)


class ListingPhoto(models.Model):
    listing = models.ForeignKey(Listing, on_delete=models.CASCADE, related_name="photos")
    image = models.ImageField(upload_to="listings/%Y/%m/")
    is_cover = models.BooleanField(default=False)
    order = models.PositiveSmallIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self):
        return f"Photo for {self.listing.title}"
