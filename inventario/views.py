from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.http import HttpResponse
import csv
from django_filters.rest_framework import DjangoFilterBackend

# --- 1. Importaciones de MODELOS ---
from .models import (
    Activo, Empleado, Departamento, Categoria,
    Ubicacion, Asignacion, HistorialMovimiento,
    HistorialEmpleado, Puesto
)

# --- 2. Importaciones de SERIALIZERS ---
from .serializers import (
    ActivoSerializer, EmpleadoSerializer, 
    DepartamentoSerializer, CategoriaSerializer,
    UbicacionSerializer, AsignacionSerializer, HistorialMovimientoSerializer,
    PuestoSerializer, HistorialEmpleadoSerializer
)

# --- VISTAS ---

class ActivoViewSet(viewsets.ModelViewSet):
    queryset = Activo.objects.all().order_by('codigo_insivumeh')
    serializer_class = ActivoSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend] 
    filterset_fields = ['categoria', 'estado'] 
    filterset_fields = {
        'categoria': ['exact'],
        'estado': ['exact'],
        'asignacion': ['isnull'], 
    }
    def perform_create(self, serializer):
        activo = serializer.save()
        HistorialMovimiento.objects.create(
            activo=activo, accion="CREACIÓN", 
            detalles="Activo registrado en el sistema.",
            responsable_user=self.request.user 
        )

    def perform_update(self, serializer):
        old_instance = self.get_object()
        old_estado = old_instance.estado
        new_instance = serializer.save()
        new_estado = new_instance.estado

        accion_historial = None
        detalles_historial = None

        if old_estado != new_estado:
            if new_estado == 'REPARACION':
                accion_historial = "REPARACION"
                detalles_historial = "Activo enviado a mantenimiento/reparación."
            elif old_estado == 'REPARACION' and new_estado == 'OPERATIVO':
                accion_historial = "REINGRESO" 
                detalles_historial = "Activo devuelto de mantenimiento (Operativo)."
            else:
                accion_historial = "EDICIÓN" 
                detalles_historial = f"Estado físico cambiado de {old_estado} a {new_estado}."
        else:
            if new_estado != 'BAJA':
                accion_historial = "EDICIÓN"
                detalles_historial = "Actualización de datos del activo."

        if accion_historial:
            HistorialMovimiento.objects.create(
                activo=new_instance, accion=accion_historial,
                detalles=detalles_historial, responsable_user=self.request.user
            )

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object() 
        detalles_baja = request.query_params.get('detalles', 'Motivo no especificado.')
        instance.estado = 'BAJA'
        instance.save()
        
        HistorialMovimiento.objects.create(
            activo=instance, accion="BAJA",
            detalles=detalles_baja, responsable_user=self.request.user 
        )
        try:
            asignacion_activa = instance.asignacion 
            asignacion_activa.delete()
        except Asignacion.DoesNotExist:
            pass 
        return Response(status=status.HTTP_204_NO_CONTENT)

    @action(detail=False, methods=['get'])
    def export_csv(self, request):
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="inventario.csv"'
        writer = csv.writer(response)
        writer.writerow(['CODIGO', 'SERIE', 'CATEGORIA', 'DESCRIPCION', 'MARCA', 'MODELO', 'ESTADO'])
        queryset = self.filter_queryset(self.get_queryset())
        for activo in queryset:
            writer.writerow([
                activo.codigo_insivumeh, activo.numero_serie, activo.categoria.nombre, 
                activo.descripcion, activo.marca, activo.modelo, activo.estado
            ])
        return response


class EmpleadoViewSet(viewsets.ModelViewSet):
    queryset = Empleado.objects.all().order_by('apellido')
    serializer_class = EmpleadoSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['departamento', 'puesto'] 
    
    @action(detail=True, methods=['get'])
    def activos_asignados(self, request, pk=None):
        empleado = self.get_object()
        asignaciones = Asignacion.objects.filter(empleado=empleado).select_related('activo')
        data_para_react = []
        for asignacion in asignaciones:
            data_para_react.append({
                'id': asignacion.id,
                'fecha_asignacion': asignacion.fecha_asignacion,
                'documento_soporte': asignacion.documento_soporte,
                'activo': { 
                    'id': asignacion.activo.id,
                    'codigo_insivumeh': asignacion.activo.codigo_insivumeh,
                    'descripcion': asignacion.activo.descripcion,
                }
            })
        return Response(data_para_react)

    def perform_create(self, serializer):
        empleado = serializer.save()
        puesto_nombre = empleado.puesto.nombre if empleado.puesto else "Sin puesto"
        HistorialEmpleado.objects.create(
            empleado=empleado, accion="CREADO",
            detalles=f"Empleado registrado: {empleado.nombre} {empleado.apellido} ({puesto_nombre})",
            responsable_user=self.request.user
        )

    def perform_update(self, serializer):
        old_instance = self.get_object()
        old_puesto = old_instance.puesto.nombre if old_instance.puesto else "N/A"
        empleado = serializer.save()
        new_puesto = empleado.puesto.nombre if empleado.puesto else "N/A"
        if old_puesto != new_puesto:
            HistorialEmpleado.objects.create(
                empleado=empleado, accion="EDITADO",
                detalles=f"Cambio de puesto: De '{old_puesto}' a '{new_puesto}'.",
                responsable_user=self.request.user
            )

    def perform_destroy(self, instance):
        nombre_completo = f"{instance.nombre} {instance.apellido}"
        asignaciones = Asignacion.objects.filter(empleado=instance)
        for asignacion in asignaciones:
            HistorialMovimiento.objects.create(
                activo=asignacion.activo, accion="LIBERADO",
                detalles=f"Activo liberado por baja de empleado: {nombre_completo}",
                responsable_user=self.request.user 
            )
            asignacion.delete()

        HistorialEmpleado.objects.create(
            empleado=None, accion="ELIMINADO",
            detalles=f"Empleado eliminado: {nombre_completo}",
            responsable_user=self.request.user
        )
        instance.delete()

    @action(detail=False, methods=['get'])
    def export_csv(self, request):
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = 'attachment; filename="empleados.csv"'
        writer = csv.writer(response)
        writer.writerow(['DPI', 'NOMBRE', 'APELLIDO', 'PUESTO', 'DEPARTAMENTO', 'FECHA_REGISTRO'])
        queryset = self.filter_queryset(self.get_queryset())
        for emp in queryset:
            puesto_nombre = emp.puesto.nombre if emp.puesto else "N/A"
            writer.writerow([
                emp.dpi, emp.nombre, emp.apellido, puesto_nombre,
                emp.departamento.nombre, emp.created_at.strftime('%Y-%m-%d') if emp.created_at else ''
            ])
        return response

# --- Vistas Simples ---
class DepartamentoViewSet(viewsets.ModelViewSet):
    # Añadido .order_by('nombre')
    queryset = Departamento.objects.all().order_by('nombre')
    serializer_class = DepartamentoSerializer
    permission_classes = [permissions.IsAuthenticated]

class CategoriaViewSet(viewsets.ModelViewSet):
    # Añadido .order_by('nombre')
    queryset = Categoria.objects.all().order_by('nombre')
    serializer_class = CategoriaSerializer
    permission_classes = [permissions.IsAuthenticated]

class UbicacionViewSet(viewsets.ModelViewSet):
    # Añadido .order_by('nombre')
    queryset = Ubicacion.objects.all().order_by('nombre')
    serializer_class = UbicacionSerializer
    permission_classes = [permissions.IsAuthenticated]

class PuestoViewSet(viewsets.ModelViewSet):
    # Añadido .order_by('nombre')
    queryset = Puesto.objects.all().order_by('nombre')
    serializer_class = PuestoSerializer
    permission_classes = [permissions.IsAuthenticated]

class AsignacionViewSet(viewsets.ModelViewSet):
    # Añadido .order_by('-fecha_asignacion')
    queryset = Asignacion.objects.all().order_by('-fecha_asignacion')
    serializer_class = AsignacionSerializer
    permission_classes = [permissions.IsAuthenticated]
    def get_serializer_context(self): return {'request': self.request}

class HistorialMovimientoViewSet(viewsets.ModelViewSet):
    # Añadido .order_by('-fecha')
    queryset = HistorialMovimiento.objects.all().order_by('-fecha')
    serializer_class = HistorialMovimientoSerializer
    permission_classes = [permissions.IsAuthenticated]
    http_method_names = ['get', 'list']
    filter_backends = [DjangoFilterBackend]
    filterset_fields = {'fecha': ['gte', 'lte']}

class HistorialEmpleadoViewSet(viewsets.ModelViewSet):
    # Añadido .order_by('-fecha')
    queryset = HistorialEmpleado.objects.all().order_by('-fecha')
    serializer_class = HistorialEmpleadoSerializer
    permission_classes = [permissions.IsAuthenticated]
    http_method_names = ['get', 'list']
    filter_backends = [DjangoFilterBackend]
    filterset_fields = {'fecha': ['gte', 'lte']}