// src/components/EmpleadoActivosModal.jsx

import React, { useState, useEffect } from 'react';
import { FaTimes } from 'react-icons/fa';

const API_URL = 'http://127.0.0.1:8000/api/';

// Función para formatear la fecha (solo día/mes/año)
const formatFecha = (fechaISO) => {
    if (!fechaISO) return 'N/A';
    const fecha = new Date(fechaISO);
    return fecha.toLocaleDateString('es-GT', { // Formato Guatemala
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
    });
};

const EmpleadoActivosModal = ({ empleado, onClose }) => {
    const [activosAsignados, setActivosAsignados] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const token = localStorage.getItem('authToken');

    // Carga los activos asignados cuando el modal se abre
    useEffect(() => {
        const fetchActivos = async () => {
            if (!empleado.id) return;
            try {
                const response = await fetch(`${API_URL}empleados/${empleado.id}/activos_asignados/`, {
                    headers: { 'Authorization': `Token ${token}` },
                });
                if (!response.ok) throw new Error('No se pudieron cargar los activos.');
                const data = await response.json();
                setActivosAsignados(data);
                setLoading(false);
            } catch (err) {
                setError(err.message);
                setLoading(false);
            }
        };
        fetchActivos();
    }, [empleado.id, token]); // Se ejecuta cuando el ID del empleado cambia

    return (
        <div className="modal-backdrop">
            <div className="modal-content" style={{ maxWidth: '700px' }}>
                <h2>Activos Asignados a:</h2>
                {/* Usamos el nombre del empleado pasado como prop */}
                <h3 style={{ color: '#0b2e4f', marginTop: '-10px', marginBottom: '20px' }}>
                    {empleado.nombre} {empleado.apellido}
                </h3>
                
                {loading && <div className="loading-message">Cargando...</div>}
                {error && <div className="error-message">{error}</div>}
                
                {!loading && !error && (
                    <>
                        {activosAsignados.length === 0 ? (
                            <p>Este empleado no tiene activos asignados actualmente.</p>
                        ) : (
                            // Reutilizamos la tabla de inventario para la vista
                            <table className="inventory-table">
                                <thead>
                                    <tr>
                                        <th>Código INSIVUMEH</th>
                                        <th>Descripción</th>
                                        <th>Fecha de Asignación</th>
                                        <th>Documento (Acta)</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {activosAsignados.map(item => (
                                        <tr key={item.id}>
                                            <td>{item.activo.codigo_insivumeh}</td>
                                            <td>{item.activo.descripcion}</td>
                                            <td>{formatFecha(item.fecha_asignacion)}</td>
                                            <td>{item.documento_soporte || 'N/A'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                        
                        <div className="form-actions" style={{ justifyContent: 'flex-end', marginTop: '20px' }}>
                            <button type="button" className="btn-cancel" onClick={onClose}>
                                <FaTimes /> Cerrar Vista
                            </button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default EmpleadoActivosModal;