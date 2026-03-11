# inventario/admin.py

from django.contrib import admin
from .models import (
    Categoria, Departamento, Ubicacion, 
    Empleado, Activo, Asignacion, HistorialMovimiento, HistorialEmpleado,
    Puesto # <-- ¡AÑADE ESTA LÍNEA!
)

# Registrar todos los modelos para que aparezcan en el admin
admin.site.register(Categoria)
admin.site.register(Departamento)
admin.site.register(Ubicacion)
admin.site.register(Empleado)
admin.site.register(Activo)
admin.site.register(Asignacion)
admin.site.register(HistorialMovimiento)
admin.site.register(HistorialEmpleado)
admin.site.register(Puesto) # <-- ¡AÑADE ESTA LÍNEA!