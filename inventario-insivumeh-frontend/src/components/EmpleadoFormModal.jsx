// src/components/EmpleadoFormModal.jsx (Versión con <select> de Puesto)

import React, { useState } from 'react';
import { FaSave, FaTimes } from 'react-icons/fa';

const API_URL = 'http://127.0.0.1:8000/api/';

// ¡Componente actualizado! Acepta una nueva prop: 'puestos'
const EmpleadoFormModal = ({ onClose, onSaveSuccess, departamentos, puestos, token, departamentoPreseleccionado }) => {
    
    const [formData, setFormData] = useState({
        dpi: '',
        nombre: '',
        apellido: '',
        puesto: '', // <-- Ahora será el ID del puesto
        departamento: departamentoPreseleccionado ? departamentoPreseleccionado.id : '', 
    });
    const [message, setMessage] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setMessage('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        // Nos aseguramos de enviar el ID del puesto como número
        const dataToSend = {
            ...formData,
            puesto: parseInt(formData.puesto),
            departamento: parseInt(formData.departamento),
        };

        try {
            const response = await fetch(`${API_URL}empleados/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Token ${token}`,
                },
                body: JSON.stringify(dataToSend),
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(`Error al guardar: ${JSON.stringify(errData)}`);
            }
            
            const nuevoEmpleado = await response.json();
            setMessage('✅ Empleado registrado con éxito!');
            
            setTimeout(() => {
                onSaveSuccess(nuevoEmpleado); 
                onClose();
            }, 1500);
            
        } catch (err) {
            setMessage(`❌ Error: ${err.message}`);
        }
    };

    return (
        <div className="modal-backdrop">
            <div className="modal-content">
                <h2>Registrar Nuevo Empleado</h2>
                <hr />
                {message && <div className={`message ${message.startsWith('✅') ? 'success' : 'error'}`}>{message}</div>}
                
                <form onSubmit={handleSubmit} className="activo-form">
                    {/* ... (Campos DPI, Nombre, Apellido sin cambios) ... */}
                    <div className="form-group-row">
                        <div className="form-group">
                            <label>DPI (Único)*</label>
                            <input type="text" name="dpi" value={formData.dpi} onChange={handleChange} required />
                        </div>
                        <div className="form-group">
                            <label>Nombre*</label>
                            <input type="text" name="nombre" value={formData.nombre} onChange={handleChange} required />
                        </div>
                    </div>
                    <div className="form-group-row">
                        <div className="form-group">
                            <label>Apellido*</label>
                            <input type="text" name="apellido" value={formData.apellido} onChange={handleChange} required />
                        </div>
                    </div>

                    {/* --- ¡CAMPO DE PUESTO ACTUALIZADO! --- */}
                    <div className="form-group">
                        <label>Puesto*</label>
                        <select name="puesto" value={formData.puesto} onChange={handleChange} required>
                            <option value="">-- Seleccionar Puesto --</option>
                            {puestos.map(puesto => (
                                <option key={puesto.id} value={puesto.id}>
                                    {puesto.nombre}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* --- Campo de Departamento (Sin cambios) --- */}
                    <div className="form-group">
                        <label>Departamento*</label>
                        <select 
                            name="departamento" 
                            value={formData.departamento} 
                            onChange={handleChange} 
                            required
                            disabled={!!departamentoPreseleccionado} 
                            style={departamentoPreseleccionado ? { backgroundColor: '#f4f4f4' } : {}}
                        >
                            <option value="">-- Seleccionar Departamento --</option>
                            {departamentos.map(dept => (
                                <option key={dept.id} value={dept.id}>
                                    {dept.nombre}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="form-actions" style={{ justifyContent: 'space-between' }}>
                        <button type="submit" className="btn-save"><FaSave /> Guardar Empleado</button>
                        <button type="button" className="btn-cancel" onClick={onClose}><FaTimes /> Cancelar</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default EmpleadoFormModal;