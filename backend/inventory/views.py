from django.db.models import ProtectedError, Q
from rest_framework import status, viewsets
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response

from .models import LOW_STOCK_THRESHOLD, Category, Product
from .serializers import CategorySerializer, ProductSerializer

MSG_CATEGORIA_CON_PRODUCTOS = (
    'No se puede eliminar la categoría porque tiene productos asociados.'
)


class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer

    def destroy(self, request, *args, **kwargs):
        # La protección real está en el modelo (on_delete=PROTECT); aquí solo se
        # traduce ese error a una respuesta 409 con un mensaje claro.
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response(
                {'detail': MSG_CATEGORIA_CON_PRODUCTOS},
                status=status.HTTP_409_CONFLICT,
            )


class ProductViewSet(viewsets.ModelViewSet):
    # select_related evita una consulta extra por producto al leer categoria_nombre.
    queryset = Product.objects.select_related('categoria')
    serializer_class = ProductSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.action != 'list':
            return queryset

        params = self.request.query_params
        search = params.get('search', '').strip()
        category = params.get('category', '').strip()
        stock_low = params.get('stock_low', '').strip().lower()

        if search:
            queryset = queryset.filter(
                Q(nombre__icontains=search) | Q(sku__icontains=search)
            )
        if category:
            if not (category.isascii() and category.isdigit()):
                raise ValidationError(
                    {'category': ['Debe ser el id numérico de una categoría.']}
                )
            queryset = queryset.filter(categoria_id=int(category))
        if stock_low in ('true', '1'):
            queryset = queryset.filter(stock__lte=LOW_STOCK_THRESHOLD)
        return queryset
