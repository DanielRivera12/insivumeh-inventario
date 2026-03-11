// src/components/ConfirmarCancelarModal.jsx

import React from 'react';
import { FaExclamationCircle, FaTimes, FaCheck } from 'react-icons/fa';

const ConfirmarCancelarModal = ({ onClose, onConfirm }) => {
    return (
        <div className="modal-backdrop">
            {/* Borde superior amarillo para indicar advertencia (no peligro) */}
            <div className="modal-content" style={{ maxWidth: '450px', borderTop: '5px solid #ffc107' }}>
                
                <h2 style={{ color: '#bfa306', display: 'flex', alignItems: 'center', gap: '10px', justifyContent: 'center', fontSize: '22px' }}>
                    <FaExclamationCircle /> ¿Descartar Cambios?
                </h2>
                
                <div style={{ textAlign: 'center', margin: '25px 0' }}>
                    <p style={{ fontSize: '16px', color: '#333', lineHeight: '1.5' }}>
                        Estás a punto de cancelar el registro.
                        <br />
                        <strong>Todos los datos ingresados en el formulario se perderán.</strong>
                    </p>
                    
                    <p style={{ fontSize: '14px', color: '#666', marginTop: '10px' }}>
                        ¿Estás seguro de que quieres salir?
                    </p>
                </div>

                <div className="form-actions" style={{ justifyContent: 'center', gap: '15px', marginTop: '20px' }}>
                    {/* Botón de Confirmar (Sí, cancelar) */}
                    <button 
                        className="btn-save" 
                        style={{ backgroundColor: '#6c757d', border: 'none' }} // Gris para acción secundaria
                        onClick={onConfirm}
                    >
                        <FaCheck /> Sí, Descartar
                    </button>
                    
                    {/* Botón de Volver (No, seguir editando) */}
                    <button 
                        className="btn-cancel" 
                        onClick={onClose}
                        style={{ borderColor: '#0b2e4f', color: '#0b2e4f' }} // Azul para acción principal (quedarse)
                    >
                        <FaTimes /> No, Seguir Editando
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmarCancelarModal;