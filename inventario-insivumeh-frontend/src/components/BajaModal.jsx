// src/components/BajaModal.jsx

import React, { useState } from 'react';
import { FaSave, FaTimes, FaExclamationTriangle, FaTrash } from 'react-icons/fa'; 

const API_URL = 'http://127.0.0.1:8000/api/';

const BajaModal = ({ activo, onClose, onBajaExitosa }) => {
    const [motivo, setMotivo] = useState('');
    const [message, setMessage] = useState('');
    const token = localStorage.getItem('authToken');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        if (!motivo.trim()) {
            setMessage('❌ El motivo de la baja es obligatorio.');
            return;
        }

        try {
            const response = await fetch(`${API_URL}activos/${activo.id}/?detalles=${encodeURIComponent(motivo)}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Token ${token}` },
            });

            if (response.status === 204) { 
                setMessage('✅ Activo dado de baja con éxito.');
                setTimeout(() => {
                    onBajaExitosa(); 
                    onClose();
                }, 1500);
            } else {
                throw new Error('Error en la API al dar de baja.');
            }
        } catch (err) {
            setMessage(`❌ Error: ${err.message}`);
        }
    };

    return (
        <div className="modal-backdrop">
            {/* Borde rojo para indicar peligro */}
            <div className="modal-content" style={{ maxWidth: '600px', borderTop: '5px solid #dc3545' }}>
                <h2><FaExclamationTriangle /> Confirmar Baja de Activo</h2>
                <p>Estás a punto de dar de baja el siguiente activo:</p>
                
                <div style={{ listStyle: 'none', margin: '15px 0', padding: '15px', backgroundColor: '#fff5f5', borderRadius: '4px', border: '1px solid #f5c6cb' }}>
                    <p style={{ margin: 0 }}><strong>Código:</strong> {activo.codigo_insivumeh}</p>
                    <p style={{ margin: '5px 0 0 0' }}><strong>Descripción:</strong> {activo.descripcion}</p>
                </div>
                
                <p style={{color: '#721c24'}}>Esta acción es <strong>irreversible</strong> y registrará el movimiento en el historial.</p>
                <hr />
                
                {message && <div className={`message ${message.startsWith('✅') ? 'success' : 'error'}`}>{message}</div>}

                <form onSubmit={handleSubmit} className="activo-form">
                    <div className="form-group">
                        <label>Motivo de la Baja (Obligatorio)*</label>
                        <textarea
                            name="motivo"
                            value={motivo}
                            onChange={(e) => setMotivo(e.target.value)}
                            placeholder="Ej: Pantalla rota, Obsoleto, Perdido..."
                            required
                            style={{ border: '1px solid #dc3545' }}
                        />
                    </div>
                    <div className="form-actions" style={{ justifyContent: 'space-between' }}>
                        
                        {/* --- ¡VERIFICA ESTA LÍNEA! --- */}
                        {/* Debe decir className="btn-danger-wide" */}
                        <button type="submit" className="btn-danger-wide">
                            <FaTrash /> Confirmar Baja
                        </button>
                        
                        <button type="button" className="btn-cancel" onClick={onClose}>
                            <FaTimes /> Cancelar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default BajaModal;