from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from decimal import Decimal

from inventory.models import Category, Product


class CategoryModelTest(TestCase):
    def test_crear_categoria(self):
        categoria = Category.objects.create(nombre='Electrónica')
        self.assertEqual(categoria.nombre, 'Electrónica')
        self.assertIsNotNone(categoria.fecha_creacion)

    def test_nombre_unico(self):
        Category.objects.create(nombre='Electrónica')
        with self.assertRaises(Exception):
            Category.objects.create(nombre='Electrónica')

    def test_str_returns_nombre(self):
        categoria = Category.objects.create(nombre='Test')
        self.assertEqual(str(categoria), 'Test')


class ProductModelTest(TestCase):
    def setUp(self):
        self.categoria = Category.objects.create(nombre='Electrónica')

    def test_crear_producto(self):
        producto = Product.objects.create(
            nombre='Laptop',
            sku='LAP-001',
            precio=Decimal('999.99'),
            stock=10,
            categoria=self.categoria
        )
        self.assertEqual(producto.nombre, 'Laptop')
        self.assertEqual(producto.sku, 'LAP-001')
        self.assertEqual(producto.precio, Decimal('999.99'))
        self.assertEqual(producto.stock, 10)

    def test_sku_unico(self):
        Product.objects.create(
            nombre='Laptop',
            sku='LAP-001',
            precio=Decimal('999.99'),
            stock=10,
            categoria=self.categoria
        )
        with self.assertRaises(Exception):
            Product.objects.create(
                nombre='Tablet',
                sku='LAP-001',
                precio=Decimal('499.99'),
                stock=5,
                categoria=self.categoria
            )


class CategorySerializerTest(APITestCase):
    def test_validar_nombre_unico(self):
        Category.objects.create(nombre='Electrónica')
        data = {'nombre': 'Electrónica'}
        from inventory.serializers import CategorySerializer
        serializer = CategorySerializer(data=data)
        self.assertFalse(serializer.is_valid())
        self.assertIn('nombre', serializer.errors)


class ProductSerializerTest(APITestCase):
    def setUp(self):
        self.categoria = Category.objects.create(nombre='Electrónica')

    def test_validar_precio_negativo(self):
        data = {
            'nombre': 'Producto',
            'sku': 'PROD-001',
            'precio': -10,
            'stock': 5,
            'categoria': self.categoria.id
        }
        from inventory.serializers import ProductSerializer
        serializer = ProductSerializer(data=data)
        self.assertFalse(serializer.is_valid())
        self.assertIn('precio', serializer.errors)

    def test_validar_stock_negativo(self):
        data = {
            'nombre': 'Producto',
            'sku': 'PROD-001',
            'precio': 10,
            'stock': -5,
            'categoria': self.categoria.id
        }
        from inventory.serializers import ProductSerializer
        serializer = ProductSerializer(data=data)
        self.assertFalse(serializer.is_valid())
        self.assertIn('stock', serializer.errors)

    def test_validar_sku_repetido(self):
        Product.objects.create(
            nombre='Producto 1',
            sku='PROD-001',
            precio=10,
            stock=5,
            categoria=self.categoria
        )
        data = {
            'nombre': 'Producto 2',
            'sku': 'PROD-001',
            'precio': 20,
            'stock': 3,
            'categoria': self.categoria.id
        }
        from inventory.serializers import ProductSerializer
        serializer = ProductSerializer(data=data)
        self.assertFalse(serializer.is_valid())
        self.assertIn('sku', serializer.errors)

    def test_validar_nombre_vacio(self):
        data = {
            'nombre': '',
            'sku': 'PROD-001',
            'precio': 10,
            'stock': 5,
            'categoria': self.categoria.id
        }
        from inventory.serializers import ProductSerializer
        serializer = ProductSerializer(data=data)
        self.assertFalse(serializer.is_valid())
        self.assertIn('nombre', serializer.errors)


class CategoryAPITest(APITestCase):
    def test_listar_categorias(self):
        Category.objects.create(nombre='Electrónica')
        Category.objects.create(nombre='Ropa')
        response = self.client.get('/api/categories/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)

    def test_crear_categoria(self):
        data = {'nombre': 'Juguetes'}
        response = self.client.post('/api/categories/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Category.objects.count(), 1)

    def test_eliminar_categoria_con_productos_bloqueada(self):
        categoria = Category.objects.create(nombre='Electrónica')
        Product.objects.create(
            nombre='Laptop',
            sku='LAP-001',
            precio=999,
            stock=10,
            categoria=categoria
        )
        response = self.client.delete(f'/api/categories/{categoria.id}/')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('productos asociados', response.data['detail'])


class ProductAPITest(APITestCase):
    def setUp(self):
        self.categoria = Category.objects.create(nombre='Electrónica')

    def test_listar_productos(self):
        Product.objects.create(
            nombre='Laptop',
            sku='LAP-001',
            precio=999,
            stock=10,
            categoria=self.categoria
        )
        response = self.client.get('/api/products/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_crear_producto(self):
        data = {
            'nombre': 'Laptop',
            'sku': 'LAP-001',
            'precio': '999.99',
            'stock': 10,
            'categoria': self.categoria.id
        }
        response = self.client.post('/api/products/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Product.objects.count(), 1)

    def test_filtro_busqueda_por_nombre(self):
        Product.objects.create(
            nombre='Laptop Pro',
            sku='LAP-001',
            precio=999,
            stock=10,
            categoria=self.categoria
        )
        Product.objects.create(
            nombre='Mouse',
            sku='MOU-001',
            precio=29,
            stock=50,
            categoria=self.categoria
        )
        response = self.client.get('/api/products/?search=Laptop')
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['nombre'], 'Laptop Pro')

    def test_filtro_busqueda_por_sku(self):
        Product.objects.create(
            nombre='Laptop Pro',
            sku='LAP-001',
            precio=999,
            stock=10,
            categoria=self.categoria
        )
        Product.objects.create(
            nombre='Mouse',
            sku='MOU-001',
            precio=29,
            stock=50,
            categoria=self.categoria
        )
        response = self.client.get('/api/products/?search=MOU')
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['sku'], 'MOU-001')

    def test_filtro_por_categoria(self):
        categoria2 = Category.objects.create(nombre='Ropa')
        Product.objects.create(
            nombre='Camisa',
            sku='CAM-001',
            precio=29,
            stock=100,
            categoria=categoria2
        )
        Product.objects.create(
            nombre='Pantalón',
            sku='PAN-001',
            precio=49,
            stock=50,
            categoria=categoria2
        )
        response = self.client.get(f'/api/products/?category={categoria2.id}')
        self.assertEqual(len(response.data), 2)

    def test_filtro_stock_bajo(self):
        Product.objects.create(
            nombre='Producto stock bajo',
            sku='PSB-001',
            precio=10,
            stock=3,
            categoria=self.categoria
        )
        Product.objects.create(
            nombre='Producto stock normal',
            sku='PSN-001',
            precio=20,
            stock=10,
            categoria=self.categoria
        )
        response = self.client.get('/api/products/?stock_low=true')
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['stock'], 3)

    def test_editar_producto(self):
        producto = Product.objects.create(
            nombre='Laptop',
            sku='LAP-001',
            precio=999,
            stock=10,
            categoria=self.categoria
        )
        data = {
            'nombre': 'Laptop Actualizada',
            'sku': 'LAP-001',
            'precio': '1299.99',
            'stock': 5,
            'categoria': self.categoria.id
        }
        response = self.client.put(f'/api/products/{producto.id}/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        producto.refresh_from_db()
        self.assertEqual(producto.nombre, 'Laptop Actualizada')

    def test_eliminar_producto(self):
        producto = Product.objects.create(
            nombre='Laptop',
            sku='LAP-001',
            precio=999,
            stock=10,
            categoria=self.categoria
        )
        response = self.client.delete(f'/api/products/{producto.id}/')
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(Product.objects.count(), 0)