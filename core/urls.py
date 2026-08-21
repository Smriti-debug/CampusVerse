from rest_framework.routers import DefaultRouter
from .views import ItemViewSet, NoticeViewSet, ClubViewSet
from .views import chatbot_view
router = DefaultRouter()
router.register(r'items', ItemViewSet)
router.register(r'notices', NoticeViewSet)
router.register(r'clubs', ClubViewSet)

urlpatterns = router.urls + [
    path('chatbot/', chatbot_view, name='chatbot'),
]