from rest_framework.routers import DefaultRouter
from .views import ItemViewSet, NoticeViewSet, ClubViewSet

router = DefaultRouter()
router.register(r'items', ItemViewSet)
router.register(r'notices', NoticeViewSet)
router.register(r'clubs', ClubViewSet)

urlpatterns = router.urls