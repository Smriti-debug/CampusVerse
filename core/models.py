from django.db import models

class Item(models.Model):
    STATUS_CHOICES = [('lost', 'Lost'), ('found', 'Found')]
    CATEGORY_CHOICES = [
        ('electronics', 'Electronics'),
        ('id_card', 'ID Card / Documents'),
        ('books', 'Books & Stationery'),
        ('clothing', 'Clothing & Accessories'),
        ('other', 'Other'),
    ]
    title = models.CharField(max_length=200)
    description = models.TextField()
    status = models.CharField(max_length=5, choices=STATUS_CHOICES)
    category = models.CharField(max_length=20, choices=CATEGORY_CHOICES, blank=True)
    location = models.CharField(max_length=200)
    reporter_name = models.CharField(max_length=100)
    reporter_contact = models.CharField(max_length=100)
    image = models.ImageField(upload_to='items/', blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    matched_with = models.ForeignKey('self', null=True, blank=True, on_delete=models.SET_NULL)
    resolved = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.status.upper()}: {self.title}"


class Notice(models.Model):
    title = models.CharField(max_length=200)
    body = models.TextField()
    club_or_dept = models.CharField(max_length=100, blank=True)
    posted_at = models.DateTimeField(auto_now_add=True)
    pinned = models.BooleanField(default=False)

    def __str__(self):
        return self.title


class Club(models.Model):
    name = models.CharField(max_length=100)
    description = models.TextField()
    contact_person = models.CharField(max_length=100)
    meeting_info = models.CharField(max_length=200, blank=True)

    def __str__(self):
        return self.name