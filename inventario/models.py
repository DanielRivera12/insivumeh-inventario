from django.db import models
from django.conf import settings # Para relacionar con el usuario de Django

# --- 1. CATEGORIAS ---
class Categoria(models.Model):
    """Clasificación de los activos (Ej: CPU, Monitor, Silla, Software)."""
    nombre = models.CharField(max_length=50, unique=True)
    
    class Meta:
        verbose_name_plural = "Categorías"

    def __str__(self):
        return self.nombre

# --- 2. DEPARTAMENTO (Para roles y áreas) ---
class Departamento(models.Model):
    nombre = models.CharField(max_length=100, unique=True) # Ej: Sismología, Informática

    def __str__(self):
        return self.nombre

# --- 3. UBICACION (Oficina física) ---
class Ubicacion(models.Model):
    nombre = models.CharField(max_length=100, unique=True) # Ej: Oficina 101, Almacén
    descripcion = models.TextField(blank=True, null=True)

    def __str__(self):
        return self.nombre

# --- 4. PUESTO ---
class Puesto(models.Model):
    """Define los cargos o puestos de los empleados"""
    nombre = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.nombre

# --- 5. EMPLEADOS ---
class Empleado(models.Model):
    """Información del personal de INSIVUMEH."""
    dpi = models.CharField(max_length=13, unique=True)
    nombre = models.CharField(max_length=100)
    apellido = models.CharField(max_length=100)
    departamento = models.ForeignKey(Departamento, on_delete=models.PROTECT) 
    puesto = models.ForeignKey(Puesto, on_delete=models.PROTECT, null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True) # Fecha de creación
    updated_at = models.DateTimeField(auto_now=True)     # Fecha de actualización

    class Meta:
        ordering = ['apellido', 'nombre']

    def __str__(self):
        return f"{self.nombre} {self.apellido} ({self.departamento})"

# --- 6. ACTIVOS (Inventario Maestro) ---
class Activo(models.Model):
    """Registro de cada ítem en el inventario."""
    # Campos de Identificación
    codigo_insivumeh = models.CharField(max_length=50, unique=True) 
    numero_serie = models.CharField(max_length=100, unique=True, blank=True, null=True)
    
    # Relaciones
    categoria = models.ForeignKey(Categoria, on_delete=models.PROTECT) 
    
    # Descripción
    descripcion = models.TextField()
    marca = models.CharField(max_length=50, blank=True, null=True)
    modelo = models.CharField(max_length=50, blank=True, null=True)
    
    # Estado
    ESTADOS = [
        ('OPERATIVO', 'Operativo'),
        ('REPARACION', 'En Reparación'),
        ('BAJA', 'Dado de Baja'),
        ('TRASLADO', 'En Traslado'),
    ]
    estado = models.CharField(max_length=20, choices=ESTADOS, default='OPERATIVO')

    # Campos de Adquisición
    METODOS_ADQUISICION = [
        ('COMPRA', 'Compra'),
        ('DONACION', 'Donación'),
    ]
    metodo_adquisicion = models.CharField(max_length=20, choices=METODOS_ADQUISICION, default='COMPRA')

    TIPOS_DOCUMENTO = [
        ('FACTURA', 'Factura'),
        ('ACTA', 'Acta de Donación'),
        ('OFICIO', 'Oficio'),
        ('OTRO', 'Otro'),
    ]
    tipo_documento = models.CharField(max_length=20, choices=TIPOS_DOCUMENTO, default='FACTURA')
    numero_documento = models.CharField(max_length=100, blank=True, null=True) 
    
    # Valores y Fechas
    valor_adquisicion = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    fecha_compra = models.DateField(null=True, blank=True)
    garantia_hasta = models.DateField(null=True, blank=True)
    
    # --- ¡AQUÍ ESTABAN FALTANDO ESTOS CAMPOS! ---
    created_at = models.DateTimeField(auto_now_add=True) 
    updated_at = models.DateTimeField(auto_now=True)     

    def __str__(self):
        return f"{self.codigo_insivumeh} - {self.descripcion[:30]}"
    
# --- 7. ASIGNACION (Relación Actual) ---
class Asignacion(models.Model):
    activo = models.OneToOneField(Activo, on_delete=models.CASCADE) 
    empleado = models.ForeignKey(Empleado, on_delete=models.SET_NULL, null=True, blank=True)
    ubicacion = models.ForeignKey(Ubicacion, on_delete=models.SET_NULL, null=True, blank=True)
    fecha_asignacion = models.DateField()
    asignado_por = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True) 
    documento_soporte = models.CharField(max_length=255, blank=True, null=True) 

    def __str__(self):
        destino = self.empleado or self.ubicacion
        return f"Asignado {self.activo.codigo_insivumeh} a {destino}"

# --- 8. HISTORIAL DE MOVIMIENTOS (Auditoría Activos) ---
class HistorialMovimiento(models.Model):
    activo = models.ForeignKey(Activo, on_delete=models.CASCADE)
    fecha = models.DateTimeField(auto_now_add=True) 
    accion = models.CharField(max_length=50) 
    detalles = models.TextField(blank=True)
    responsable_user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True) 

    class Meta:
        ordering = ['-fecha'] 
        
    def __str__(self):
        return f"{self.accion} - {self.activo.codigo_insivumeh} en {self.fecha.strftime('%Y-%m-%d')}"

# --- 9. HISTORIAL DE EMPLEADOS (Auditoría Personal) ---
class HistorialEmpleado(models.Model):
    empleado = models.ForeignKey(Empleado, on_delete=models.SET_NULL, null=True, blank=True)
    responsable_user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, blank=True)
    accion = models.CharField(max_length=50) 
    detalles = models.TextField(blank=True)
    fecha = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-fecha'] 
        
    def __str__(self):
        return f"{self.accion} - {self.empleado} en {self.fecha.strftime('%Y-%m-%d')}"