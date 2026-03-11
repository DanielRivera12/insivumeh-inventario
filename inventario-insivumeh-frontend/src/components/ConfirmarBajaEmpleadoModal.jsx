// src/components/ConfirmarBajaEmpleadoModal.jsx

import React from 'react';
import { FaExclamationTriangle, FaTrash, FaTimes } from 'react-icons/fa';

const ConfirmarBajaEmpleadoModal = ({ empleado, onClose, onConfirm }) => {
    return (
        <div className="modal-backdrop">
            {/* Usamos borde rojo para indicar peligro */}
            <div className="modal-content" style={{ maxWidth: '500px', borderTop: '5px solid #dc3545' }}>
                
                <h2 style={{ color: '#dc3545', display: 'flex', alignItems: 'center', gap: '10px', justifyContent: 'center' }}>
                    <FaExclamationTriangle /> Confirmar Eliminación
                </h2>
                
                <div style={{ textAlign: 'center', margin: '20px 0' }}>
                    <p style={{ fontSize: '16px' }}>
                        ¿Estás seguro de que deseas eliminar al empleado <strong>{empleado.nombre} {empleado.apellido}</strong>?
                    </p>
                    
                    <div className="history-info-box" style={{ backgroundColor: '#fff5f5', borderColor: '#dc3545', textAlign: 'left' }}>
                        <p style={{ color: '#721c24', fontWeight: 'bold', margin: 0 }}>⚠️ Advertencia:</p>
                        <p style={{ fontSize: '14px', margin: '5px 0 0 0', color: '#721c24' }}>
                            Esta acción liberará automáticamente todos los activos que este empleado tenga asignados y registrará el evento en el historial.
                            <br /><br />
                            <strong>Esta acción no se puede deshacer.</strong>
                        </p>
                    </div>
                </div>

                <div className="form-actions" style={{ justifyContent: 'center', gap: '15px' }}>
                    <button 
                        className="btn-danger-wide" 
                        onClick={onConfirm}
                    >
                        <FaTrash /> Sí, Eliminar Empleado
                    </button>
                    
                    <button 
                        className="btn-cancel" 
                        onClick={onClose}
                    >
                        <FaTimes /> Cancelar
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmarBajaEmpleadoModal;