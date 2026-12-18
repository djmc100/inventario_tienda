from decimal import Decimal

from rest_framework import serializers
from rest_framework.validators import UniqueValidator

from .models import Category, Product


class CategorySerializer(serializers.ModelSerializer):
    nombre = serializers.CharField(
        max_length=100,
        error_messages={
            'required': 'El nombre es obligatorio.',
            'blank': 'El nombre es obligatorio.',
        },
        validators=[
            UniqueValidator(
                queryset=Category.objects.all(),
                message='Ya existe una categoría con este nombre.',
            )
        ],
    )

    class Meta:
        model = Category
        fields = ['id', 'nombre', 'fecha_creacion', 'fecha_actualizacion']
        read_only_fields = ['fecha_creacion', 'fecha_actualizacion']


class ProductSerializer(serializers.ModelSerializer):
    # Las reglas se declaran en los campos (min_value, UniqueValidator...) para que DRF
    # las ejecute en orden y se muestren los mensajes en español definidos aquí.
    nombre = serializers.CharField(
        max_length=200,
        error_messages={
            'required': 'El nombre es obligatorio.',
            'blank': 'El nombre es obligatorio.',
        },
    )
    sku = serializers.CharField(
        max_length=50,
        error_messages={
            'required': 'El SKU es obligatorio.',
            'blank': 'El SKU es obligatorio.',
        },
        validators=[
            UniqueValidator(
                queryset=Product.objects.all(),
                message='Ya existe un producto con este SKU.',
            )
        ],
    )
    # DRF serializa los decimales como string por defecto (p. ej. "10.00").
    precio = serializers.DecimalField(
        max_digits=10,
        decimal_places=2,
        min_value=Decimal('0'),
        error_messages={
            'required': 'El precio es obligatorio.',
            'invalid': 'El precio debe ser un número válido.',
            'min_value': 'El precio no puede ser negativo.',
        },
    )
    stock = serializers.IntegerField(
        min_value=0,
        error_messages={
            'required': 'El stock es obligatorio.',
            'invalid': 'El stock debe ser un número entero.',
            'min_value': 'El stock no puede ser negativo.',
        },
    )
    categoria = serializers.PrimaryKeyRelatedField(
        queryset=Category.objects.all(),
        error_messages={
            'required': 'Debe elegir una categoría.',
            'null': 'Debe elegir una categoría.',
            'does_not_exist': 'La categoría elegida no existe.',
            'incorrect_type': 'Categoría no válida.',
        },
    )
    categoria_nombre = serializers.CharField(source='categoria.nombre', read_only=True)
    stock_bajo = serializers.BooleanField(read_only=True)

    class Meta:
        model = Product
        fields = [
            'id',
            'nombre',
            'sku',
            'precio',
            'stock',
            'stock_bajo',
            'categoria',
            'categoria_nombre',
            'fecha_creacion',
            'fecha_actualizacion',
        ]
        read_only_fields = ['fecha_creacion', 'fecha_actualizacion']
