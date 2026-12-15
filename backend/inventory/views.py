from django.db import models
from rest_framework import viewsets
from rest_framework.response import Response
from rest_framework import status

from .models import Category, Product
from .serializers import CategorySerializer, ProductSerializer


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    lookup_field = 'pk'
    serializer_class = CategorySerializer

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance.productos.exists():
            return Response(
                {'detail': 'No se puede eliminar la categoría porque tiene productos asociados.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return super().destroy(request, *args, **kwargs)


class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all()
    lookup_field = 'pk'
    serializer_class = ProductSerializer

    def get_queryset(self):
        queryset = Product.objects.all()
        search = self.request.query_params.get('search', None)
        category = self.request.query_params.get('category', None)
        stock_low = self.request.query_params.get('stock_low', None)

        if search:
            queryset = queryset.filter(
                models.Q(nombre__icontains=search) | models.Q(sku__icontains=search)
            )
        if category:
            queryset = queryset.filter(categoria_id=category)
        if stock_low == 'true':
            queryset = queryset.filter(stock__lte=5)

        return queryset