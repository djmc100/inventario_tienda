from decimal import Decimal

from django.db import IntegrityError, transaction
from django.db.models import ProtectedError
from django.test import TestCase
from rest_framework import status
from rest_framework.test import APITestCase

from .models import LOW_STOCK_THRESHOLD, Category, Product
from .serializers import CategorySerializer, ProductSerializer


def crear_producto(categoria, **kwargs):
    datos = {
        'nombre': 'Producto de prueba',
        'sku': 'SKU-001',
        'precio': Decimal('10.00'),
        'stock': 10,
        'categoria': categoria,
    }
    datos.update(kwargs)
    return Product.objects.create(**datos)


def datos_validos(cat, **kwargs):
    datos = {
        'nombre': 'Laptop',
        'sku': 'LAP-001',
        'precio': '999.99',
        'stock': 10,
        'categoria': cat.id,
    }
    datos.update(kwargs)
    return datos


# ---------------------------------------------------------------- Modelos
class CategoryModelTest(TestCase):
    def test_str_devuelve_el_nombre(self):
        self.assertEqual(str(Category(nombre='Electrónica')), 'Electrónica')

    def test_nombre_es_unico_a_nivel_de_base_de_datos(self):
        Category.objects.create(nombre='Electrónica')
        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                Category.objects.create(nombre='Electrónica')


class ProductModelTest(TestCase):
    def setUp(self):
        self.categoria = Category.objects.create(nombre='Electrónica')

    def test_sku_es_unico_a_nivel_de_base_de_datos(self):
        crear_producto(self.categoria, sku='DUP-1')
        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                crear_producto(self.categoria, sku='DUP-1')

    def test_stock_bajo_incluye_el_umbral_y_excluye_lo_siguiente(self):
        en_umbral = crear_producto(self.categoria, sku='A', stock=LOW_STOCK_THRESHOLD)
        sobre_umbral = crear_producto(
            self.categoria, sku='B', stock=LOW_STOCK_THRESHOLD + 1
        )
        self.assertTrue(en_umbral.stock_bajo)
        self.assertFalse(sobre_umbral.stock_bajo)

    def test_no_se_puede_borrar_una_categoria_con_productos(self):
        crear_producto(self.categoria)
        with self.assertRaises(ProtectedError):
            self.categoria.delete()
        self.assertEqual(Product.objects.count(), 1)


# ------------------------------------------------------------ Serializers
class CategorySerializerTest(TestCase):
    def test_nombre_vacio_o_con_espacios_se_rechaza(self):
        for nombre in ('', '   '):
            serializer = CategorySerializer(data={'nombre': nombre})
            self.assertFalse(serializer.is_valid())
            self.assertEqual(
                str(serializer.errors['nombre'][0]), 'El nombre es obligatorio.'
            )

    def test_nombre_duplicado_se_rechaza_con_mensaje_claro(self):
        Category.objects.create(nombre='Electrónica')
        serializer = CategorySerializer(data={'nombre': 'Electrónica'})
        self.assertFalse(serializer.is_valid())
        self.assertEqual(
            str(serializer.errors['nombre'][0]),
            'Ya existe una categoría con este nombre.',
        )


class ProductSerializerTest(TestCase):
    def setUp(self):
        self.categoria = Category.objects.create(nombre='Electrónica')

    def errores(self, **cambios):
        serializer = ProductSerializer(data=datos_validos(self.categoria, **cambios))
        self.assertFalse(serializer.is_valid())
        return {campo: str(msgs[0]) for campo, msgs in serializer.errors.items()}

    def test_datos_validos(self):
        serializer = ProductSerializer(data=datos_validos(self.categoria))
        self.assertTrue(serializer.is_valid(), serializer.errors)

    def test_precio_negativo(self):
        self.assertEqual(
            self.errores(precio='-1')['precio'], 'El precio no puede ser negativo.'
        )

    def test_precio_cero_es_valido(self):
        serializer = ProductSerializer(data=datos_validos(self.categoria, precio='0'))
        self.assertTrue(serializer.is_valid(), serializer.errors)

    def test_stock_negativo(self):
        self.assertEqual(
            self.errores(stock=-1)['stock'], 'El stock no puede ser negativo.'
        )

    def test_stock_decimal(self):
        self.assertEqual(
            self.errores(stock='1.5')['stock'], 'El stock debe ser un número entero.'
        )

    def test_nombre_vacio_o_con_espacios(self):
        for nombre in ('', '   '):
            self.assertEqual(
                self.errores(nombre=nombre)['nombre'], 'El nombre es obligatorio.'
            )

    def test_sku_repetido(self):
        crear_producto(self.categoria, sku='LAP-001')
        self.assertEqual(
            self.errores()['sku'], 'Ya existe un producto con este SKU.'
        )

    def test_sku_propio_no_cuenta_como_repetido_al_editar(self):
        producto = crear_producto(self.categoria, sku='LAP-001')
        serializer = ProductSerializer(
            instance=producto, data=datos_validos(self.categoria, nombre='Nuevo')
        )
        self.assertTrue(serializer.is_valid(), serializer.errors)

    def test_categoria_inexistente(self):
        self.assertEqual(
            self.errores(categoria=99999)['categoria'],
            'La categoría elegida no existe.',
        )

    def test_la_salida_incluye_precio_como_string_y_stock_bajo(self):
        producto = crear_producto(self.categoria, precio=Decimal('10.5'), stock=3)
        data = ProductSerializer(producto).data
        self.assertEqual(data['precio'], '10.50')
        self.assertTrue(data['stock_bajo'])
        self.assertEqual(data['categoria_nombre'], 'Electrónica')


# ------------------------------------------------------------- API REST
class CategoryAPITest(APITestCase):
    def test_listar_categorias(self):
        Category.objects.create(nombre='Electrónica')
        Category.objects.create(nombre='Ropa')
        response = self.client.get('/api/categories/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)

    def test_crear_categoria(self):
        response = self.client.post('/api/categories/', {'nombre': 'Juguetes'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Category.objects.count(), 1)

    def test_crear_categoria_duplicada(self):
        Category.objects.create(nombre='Juguetes')
        response = self.client.post('/api/categories/', {'nombre': 'Juguetes'}, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('nombre', response.data)

    def test_renombrar_categoria(self):
        categoria = Category.objects.create(nombre='Juguetes')
        response = self.client.put(
            f'/api/categories/{categoria.id}/', {'nombre': 'Juegos'}, format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        categoria.refresh_from_db()
        self.assertEqual(categoria.nombre, 'Juegos')

    def test_eliminar_categoria_sin_productos(self):
        categoria = Category.objects.create(nombre='Juguetes')
        response = self.client.delete(f'/api/categories/{categoria.id}/')
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(Category.objects.count(), 0)

    def test_eliminar_categoria_con_productos_responde_409_y_no_borra_nada(self):
        categoria = Category.objects.create(nombre='Electrónica')
        crear_producto(categoria)
        response = self.client.delete(f'/api/categories/{categoria.id}/')
        self.assertEqual(response.status_code, status.HTTP_409_CONFLICT)
        self.assertIn('productos asociados', response.data['detail'])
        self.assertEqual(Category.objects.count(), 1)
        self.assertEqual(Product.objects.count(), 1)


class ProductAPITest(APITestCase):
    def setUp(self):
        self.categoria = Category.objects.create(nombre='Electrónica')

    def test_listar_productos_con_los_campos_esperados(self):
        crear_producto(self.categoria, precio=Decimal('10.00'), stock=10)
        response = self.client.get('/api/products/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        producto = response.data[0]
        self.assertEqual(producto['precio'], '10.00')
        self.assertEqual(producto['categoria_nombre'], 'Electrónica')
        self.assertFalse(producto['stock_bajo'])

    def test_listar_no_hace_una_consulta_por_producto(self):
        for i in range(3):
            crear_producto(self.categoria, sku=f'SKU-{i}')
        with self.assertNumQueries(1):
            self.client.get('/api/products/')

    def test_crear_producto(self):
        response = self.client.post(
            '/api/products/', datos_validos(self.categoria), format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Product.objects.count(), 1)

    def test_crear_con_precio_negativo_no_crea_nada(self):
        response = self.client.post(
            '/api/products/', datos_validos(self.categoria, precio='-5'), format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('precio', response.data)
        self.assertEqual(Product.objects.count(), 0)

    def test_crear_con_stock_negativo_no_crea_nada(self):
        response = self.client.post(
            '/api/products/', datos_validos(self.categoria, stock=-5), format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('stock', response.data)
        self.assertEqual(Product.objects.count(), 0)

    def test_crear_con_sku_repetido_no_crea_nada(self):
        crear_producto(self.categoria, sku='LAP-001')
        response = self.client.post(
            '/api/products/', datos_validos(self.categoria), format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('sku', response.data)
        self.assertEqual(Product.objects.count(), 1)

    def test_editar_producto_conservando_su_sku(self):
        producto = crear_producto(self.categoria, sku='LAP-001')
        response = self.client.put(
            f'/api/products/{producto.id}/',
            datos_validos(self.categoria, nombre='Laptop Pro'),
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        producto.refresh_from_db()
        self.assertEqual(producto.nombre, 'Laptop Pro')

    def test_eliminar_producto(self):
        producto = crear_producto(self.categoria)
        response = self.client.delete(f'/api/products/{producto.id}/')
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertEqual(Product.objects.count(), 0)

    # -------------------------------------------------------- filtros
    def test_buscar_por_nombre_sin_distinguir_mayusculas(self):
        crear_producto(self.categoria, nombre='Laptop Gamer', sku='A')
        crear_producto(self.categoria, nombre='Mouse', sku='B')
        response = self.client.get('/api/products/', {'search': 'laptop'})
        self.assertEqual([p['sku'] for p in response.data], ['A'])

    def test_buscar_por_sku(self):
        crear_producto(self.categoria, nombre='Laptop', sku='LAP-001')
        crear_producto(self.categoria, nombre='Mouse', sku='MOU-001')
        response = self.client.get('/api/products/', {'search': 'mou-'})
        self.assertEqual([p['sku'] for p in response.data], ['MOU-001'])

    def test_filtrar_por_categoria(self):
        otra = Category.objects.create(nombre='Ropa')
        crear_producto(self.categoria, sku='A')
        crear_producto(otra, sku='B')
        response = self.client.get('/api/products/', {'category': otra.id})
        self.assertEqual([p['sku'] for p in response.data], ['B'])

    def test_categoria_no_numerica_responde_400(self):
        response = self.client.get('/api/products/', {'category': 'abc'})
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('category', response.data)

    def test_stock_bajo_incluye_el_limite_y_excluye_lo_siguiente(self):
        crear_producto(self.categoria, sku='CINCO', stock=5)
        crear_producto(self.categoria, sku='SEIS', stock=6)
        crear_producto(self.categoria, sku='CERO', stock=0)
        response = self.client.get('/api/products/', {'stock_low': 'true'})
        self.assertEqual(sorted(p['sku'] for p in response.data), ['CERO', 'CINCO'])
        self.assertTrue(all(p['stock_bajo'] for p in response.data))

    def test_stock_low_false_no_filtra(self):
        crear_producto(self.categoria, sku='A', stock=1)
        crear_producto(self.categoria, sku='B', stock=50)
        response = self.client.get('/api/products/', {'stock_low': 'false'})
        self.assertEqual(len(response.data), 2)

    def test_filtros_combinados(self):
        otra = Category.objects.create(nombre='Ropa')
        crear_producto(self.categoria, sku='A', stock=1)
        crear_producto(self.categoria, sku='B', stock=50)
        crear_producto(otra, sku='C', stock=1)
        response = self.client.get(
            '/api/products/', {'category': self.categoria.id, 'stock_low': 'true'}
        )
        self.assertEqual([p['sku'] for p in response.data], ['A'])
