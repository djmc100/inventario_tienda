from rest_framework import serializers
from .models import Category, Product


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'nombre', 'fecha_creacion', 'fecha_actualizacion']
        read_only_fields = ['fecha_creacion', 'fecha_actualizacion']

    def validate_nombre(self, value):
        """
        Validación: nombre único.
        Excluye la instancia actual en caso de actualización.
        """
        if self.instance and Category.objects.filter(nombre=value).exclude(id=self.instance.id).exists():
            raise serializers.ValidationError('Ya existe una categoría con este nombre.')
        if not self.instance and Category.objects.filter(nombre=value).exists():
            raise serializers.ValidationError('Ya existe una categoría con este nombre.')
        return value


class ProductSerializer(serializers.ModelSerializer):
    categoria = serializers.PrimaryKeyRelatedField(queryset=Category.objects.all())
    categoria_nombre = serializers.CharField(source='categoria.nombre', read_only=True)

    class Meta:
        model = Product
        fields = [
            'id', 'nombre', 'sku', 'precio', 'stock', 'categoria',
            'categoria_nombre', 'fecha_creacion', 'fecha_actualizacion'
        ]
        read_only_fields = ['fecha_creacion', 'fecha_actualizacion']

    def validate_precio(self, value):
        """Validación: precio ≥ 0"""
        if value < 0:
            raise serializers.ValidationError('El precio no puede ser negativo.')
        return str(value)  # Convertir decimal a string para consistencia con frontend

    def validate_stock(self, value):
        """Validación: stock entero ≥ 0"""
        if value < 0:
            raise serializers.ValidationError('El stock no puede ser negativo.')
        if not isinstance(value, int):
            raise serializers.ValidationError('El stock debe ser un número entero.')
        return value

    def validate_sku(self, value):
        """
        Validación: SKU único.
        Excluye la instancia actual en caso de actualización.
        """
        if self.instance and Product.objects.filter(sku=value).exclude(id=self.instance.id).exists():
            raise serializers.ValidationError('Ya existe un producto con este SKU.')
        if not self.instance and Product.objects.filter(sku=value).exists():
            raise serializers.ValidationError('Ya existe un producto con este SKU.')
        return value

    def validate_nombre(self, value):
        """Validación: nombre obligatorio (no vacío)"""
        if not value or not value.strip():
            raise serializers.ValidationError('El nombre es obligatorio.')
        return value.strip()