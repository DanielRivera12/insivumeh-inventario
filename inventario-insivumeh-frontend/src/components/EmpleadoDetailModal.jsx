// src/components/EmpleadoDetailModal.jsx (CON FECHAS DE REGISTRO SIEMPRE VISIBLES)

import React, { useState } from 'react';
import { FaSave, FaTimes, FaEdit, FaHistory } from 'react-icons/fa';

const API_URL = 'http://127.0.0.1:8000/api/';

// Función para formatear la fecha (igual que en Activos)
const formatFecha = (fechaISO) => {
    if (!fechaISO) return 'N/A';
    const fecha = new Date(fechaISO);
    return fecha.toLocaleString('es-GT', {
        year: 'numeric', month: 'long', day: 'numeric',
        hour: '2-digit', minute: '2-digit'
    });
};

const EmpleadoDetailModal = ({ empleado, onClose, onUpdateSuccess, puestos }) => {
    // El estado 'puesto' guarda el ID para la edición
    const [puesto, setPuesto] = useState(empleado.puesto || ''); 
    const [message, setMessage] = useState('');
    const [isEditing, setIsEditing] = useState(false); // Empieza en modo vista
    const token = localStorage.getItem('authToken');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        
        const dataToSend = { puesto: parseInt(puesto) }; 

        try {
            const response = await fetch(`${API_URL}empleados/${empleado.id}/`, {
                method: 'PATCH', 
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Token ${token}`,
                },
                body: JSON.stringify(dataToSend),
            });

            if (response.ok) {
                setMessage('✅ Puesto actualizado con éxito!');
                setIsEditing(false); 
                onUpdateSuccess(); 
            } else {
                const errorData = await response.json();
                setMessage(`❌ Error: ${JSON.stringify(errorData)}`);
            }
        } catch (error) {
            setMessage('Error de conexión.');
        }
    };
    
    const renderReadOnlyField = (label, value) => (
        <div className="form-group">
            <label>{label}</label>
            <input type="text" value={value} disabled style={{ backgroundColor: '#f4f4f4', color: '#333' }} />
        </div>
    );

    return (
        <div className="modal-backdrop">
            <div className="modal-content">
                <h2>{isEditing ? 'Editar Empleado' : 'Detalles del Empleado'}</h2>
                <p>DPI: <strong>{empleado.dpi}</strong></p>
                <hr />

                {message && <div className={`message ${message.startsWith('✅') ? 'success' : 'error'}`}>{message}</div>}

                {/* LA CLAVE: key cambia cuando isEditing cambia, forzando el desbloqueo */}
                <form onSubmit={handleSubmit} className="activo-form" key={isEditing ? 'editing' : 'viewing'}>
                    
                    {/* --- ¡AQUÍ AGREGAMOS LAS FECHAS! --- */}
                    {/* Se muestra siempre, para tener la referencia a la mano */}
                    <div className="history-info-box" style={{ borderColor: '#007bff' }}>
                        <h4><FaHistory /> Información de Registro</h4>
                        <p><strong>Registrado el:</strong> {formatFecha(empleado.created_at)}</p>
                        <p><strong>Última actualización:</strong> {formatFecha(empleado.updated_at)}</p>
                    </div>
                    
                    {renderReadOnlyField('Nombre Completo', `${empleado.nombre} ${empleado.apellido}`)}
                    {renderReadOnlyField('Departamento', empleado.departamento_nombre)}

                    <div className="form-group">
                        <label>Puesto</label>
                        <select 
                            name="puesto" 
                            value={puesto} 
                            onChange={(e) => setPuesto(e.target.value)} 
                            disabled={!isEditing} 
                            required
                        >
                            <option value="">-- Seleccionar Puesto --</option>
                            {puestos.map(p => (
                                <option key={p.id} value={p.id}>
                                    {p.nombre}
                                </option>
                            ))}
                        </select>
                    </div>
                    
                    <div className="form-actions" style={{ marginTop: '30px', justifyContent: 'space-between' }}>
                        <div>
                            {isEditing ? (
                                <button type="submit" className="btn-save"><FaSave /> Guardar Cambios</button>
                            ) : (
                                <button type="button" className="btn-edit" onClick={() => setIsEditing(true)}>
                                    <FaEdit /> Habilitar Edición de Puesto
                                </button>
                            )}
                        </div>
                        
                        <button type="button" className="btn-cancel" onClick={onClose}>
                            <FaTimes /> {isEditing ? 'Descartar' : 'Cerrar'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EmpleadoDetailModal;