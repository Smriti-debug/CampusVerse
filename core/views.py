from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Item, Notice, Club
from .serializers import ItemSerializer, NoticeSerializer, ClubSerializer
from .matching import auto_categorize, find_matches
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .chatbot import get_chatbot_reply



class ItemViewSet(viewsets.ModelViewSet):
    queryset = Item.objects.all().order_by('-created_at')
    serializer_class = ItemSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        status_param = self.request.query_params.get('status')
        if status_param:
            queryset = queryset.filter(status=status_param)
        return queryset

    def perform_create(self, serializer):
        instance = serializer.save()
        # Auto-categorize on creation
        instance.category = auto_categorize(instance.title, instance.description)
        instance.save()

    @api_view(['POST'])
    def chatbot_view(request):
      user_message = request.data.get('message', '')
      if not user_message:
        return Response({'error': 'No message provided'}, status=400)
      reply = get_chatbot_reply(user_message)
      return Response({'reply': reply})    

    @action(detail=True, methods=['get'])
    def matches(self, request, pk=None):
        item = self.get_object()
        results = find_matches(item)
        return Response(results)

    @action(detail=True, methods=['patch'])
    def resolve(self, request, pk=None):
        item = self.get_object()
        item.resolved = True
        item.save()
        return Response({'status': 'resolved'})


class NoticeViewSet(viewsets.ModelViewSet):
    queryset = Notice.objects.all().order_by('-pinned', '-posted_at')
    serializer_class = NoticeSerializer


class ClubViewSet(viewsets.ModelViewSet):
    queryset = Club.objects.all()
    serializer_class = ClubSerializer