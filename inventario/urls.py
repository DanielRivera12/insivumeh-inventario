# inventario/urls.py (CÓDIGO COMPLETO FINAL - Con Puestos)

from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    ActivoViewSet, EmpleadoViewSet, 
    DepartamentoViewSet, CategoriaViewSet,
    UbicacionViewSet, AsignacionViewSet, HistorialMovimientoViewSet,
    PuestoViewSet, HistorialEmpleadoViewSet # <-- ¡Importamos el nuevo ViewSet!
)

router = DefaultRouter()
router.register(r'activos', ActivoViewSet, basename='activo')
router.register(r'empleados', EmpleadoViewSet, basename='empleado')
router.register(r'departamentos', DepartamentoViewSet, basename='departamento')
router.register(r'categorias', CategoriaViewSet, basename='categoria')
router.register(r'ubicaciones', UbicacionViewSet, basename='ubicacion')
router.register(r'asignaciones', AsignacionViewSet, basename='asignacion')
router.register(r'historial', HistorialMovimientoViewSet, basename='historial')
router.register(r'puestos', PuestoViewSet, basename='puesto') # <-- ¡Registramos la nueva ruta!
router.register(r'historial-empleados', HistorialEmpleadoViewSet, basename='historial-empleado')
urlpatterns = [
    path('', include(router.urls)),
]