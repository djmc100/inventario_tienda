from decimal import Decimal

from django.core.validators import MinValueValidator
from django.db import models

# Umbral único de "stock bajo". El backend es la única fuente de verdad:
# el frontend recibe el resultado ya calculado en el campo `stock_bajo`.
LOW_STOCK_THRESHOLD = 5


class Category(models.Model):
    nombre = models.CharField(max_length=100, unique=True)
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['nombre']

    def __str__(self):
        return self.nombre


class Product(models.Model):
    nombre = models.CharField(max_length=200)
    sku = models.CharField(max_length=50, unique=True)
    precio = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0,
        validators=[MinValueValidator(Decimal('0'))],
    )
    stock = models.PositiveIntegerField(default=0)
    # PROTECT: la base de datos nunca borra productos en cascada al eliminar una categoría.
    categoria = models.ForeignKey(
        Category,
        on_delete=models.PROTECT,
        related_name='productos',
    )
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    fecha_actualizacion = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-fecha_creacion']

    def __str__(self):
        return f'{self.nombre} ({self.sku})'

    @property
    def stock_bajo(self) -> bool:
        return self.stock <= LOW_STOCK_THRESHOLD
