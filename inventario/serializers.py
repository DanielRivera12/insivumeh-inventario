# inventario/serializers.py (CÓDIGO FINAL: CON FECHAS DE REGISTRO)

from rest_framework import serializers
from .models import (
    Activo, Empleado, Departamento, Categoria, 
    Ubicacion, Asignacion, HistorialMovimiento,
    Puesto, HistorialEmpleado
)

# --- 1. Categoria ---
class CategoriaSerializer(serializers.ModelSerializer):
    class Meta:
        model = Categoria
        fields = '__all__' 

# --- 2. Departamento ---
class DepartamentoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Departamento
        fields = '__all__'

# --- 3. Puesto ---
class PuestoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Puesto
        fields = '__all__'

# --- 4. Empleado (CON FECHAS) ---
class EmpleadoSerializer(serializers.ModelSerializer):
    departamento_nombre = serializers.CharField(source='departamento.nombre', read_only=True)
    departamento = serializers.PrimaryKeyRelatedField(queryset=Departamento.objects.all())
    puesto_nombre = serializers.CharField(source='puesto.nombre', read_only=True)
    puesto = serializers.PrimaryKeyRelatedField(queryset=Puesto.objects.all(), allow_null=True)

    class Meta:
        model = Empleado
        fields = [
            'id', 'dpi', 'nombre', 'apellido', 
            'puesto', 'puesto_nombre',
            'departamento', 'departamento_nombre',
            # --- ¡AQUÍ ESTÁN LAS FECHAS QUE FALTABAN! ---
            'created_at', 
            'updated_at'
        ]

# --- 5. Activo (CON FECHAS) ---
class ActivoSerializer(serializers.ModelSerializer):
    categoria_nombre = serializers.CharField(source='categoria.nombre', read_only=True)
    categoria = serializers.PrimaryKeyRelatedField(queryset=Categoria.objects.all())
    estado_asignacion = serializers.SerializerMethodField()
    asignado_a = serializers.SerializerMethodField()
    ultimo_movimiento = serializers.SerializerMethodField()

    class Meta:
        model = Activo
        fields = [
            'id', 'codigo_insivumeh', 'numero_serie', 'descripcion', 
            'marca', 'modelo', 'categoria', 'categoria_nombre', 
            'estado', 'estado_asignacion', 'asignado_a', 
            'ultimo_movimiento', 'fecha_compra', 'valor_adquisicion',
            'metodo_adquisicion', 'tipo_documento', 'numero_documento',
            # --- ¡AQUÍ ESTÁN LAS FECHAS QUE FALTABAN! ---
            'created_at', 
            'updated_at'
        ]

    def get_estado_asignacion(self, obj):
        if hasattr(obj, 'asignacion'):
            if obj.estado != 'BAJA': return "Asignado"
        if obj.estado == 'BAJA': return "N/A"
        return "Disponible"

    def get_asignado_a(self, obj):
        if hasattr(obj, 'asignacion'): 
            if obj.asignacion.empleado:
                return f"Empleado: {obj.asignacion.empleado.nombre} {obj.asignacion.empleado.apellido}"
            if obj.asignacion.ubicacion:
                return f"Ubicación: {obj.asignacion.ubicacion.nombre}"
        return None 

    def get_ultimo_movimiento(self, obj):
        ultimo_mov = HistorialMovimiento.objects.filter(activo=obj).order_by('-fecha').first()
        if ultimo_mov:
            return {
                'fecha': ultimo_mov.fecha,
                'accion': ultimo_mov.accion,
                'detalles': ultimo_mov.detalles
            }
        return None 

# --- 6. Ubicacion ---
class UbicacionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Ubicacion
        fields = '__all__'

# --- 7. Asignacion ---
class AsignacionSerializer(serializers.ModelSerializer):
    activo = serializers.StringRelatedField(read_only=True)
    empleado = serializers.StringRelatedField(read_only=True)
    activo_id = serializers.PrimaryKeyRelatedField(queryset=Activo.objects.all(), source='activo', write_only=True)
    empleado_id = serializers.PrimaryKeyRelatedField(queryset=Empleado.objects.all(), source='empleado', write_only=True)
    ubicacion_id = serializers.PrimaryKeyRelatedField(queryset=Ubicacion.objects.all(), source='ubicacion', required=False, write_only=True, allow_null=True)

    class Meta:
        model = Asignacion
        fields = [
            'id', 'activo', 'empleado', 'ubicacion', 'fecha_asignacion', 'documento_soporte', 
            'activo_id', 'empleado_id', 'ubicacion_id'
        ]
        
    def create(self, validated_data):
        asignacion = Asignacion.objects.create(**validated_data)
        destino = ""
        if validated_data.get('empleado'):
            destino = f"Empleado: {validated_data.get('empleado')}"
        elif validated_data.get('ubicacion'):
            destino = f"Ubi: {validated_data.get('ubicacion')}"
        HistorialMovimiento.objects.create(
            activo=validated_data.get('activo'),
            accion="ASIGNACIÓN",
            detalles=f"Asignado a {destino}",
            responsable_user=self.context['request'].user 
        )
        return asignacion

# --- 8. Historial Activos ---
class HistorialMovimientoSerializer(serializers.ModelSerializer):
    activo = serializers.StringRelatedField()
    responsable_user = serializers.StringRelatedField()
    class Meta:
        model = HistorialMovimiento
        fields = '__all__'

# --- 9. Historial Empleados ---
class HistorialEmpleadoSerializer(serializers.ModelSerializer):
    empleado_nombre = serializers.CharField(source='empleado.nombre', read_only=True)
    responsable_user_nombre = serializers.CharField(source='responsable_user.username', read_only=True)

    class Meta:
        model = HistorialEmpleado
        fields = '__all__'