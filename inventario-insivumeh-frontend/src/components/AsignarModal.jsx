// src/components/AsignarModal.jsx (CORREGIDO: ACTA OBLIGATORIA)

import React, { useState, useEffect } from 'react';
import { FaSave, FaTimes } from 'react-icons/fa';

const API_URL = 'http://127.0.0.1:8000/api/';

const AsignarModal = ({ activo, onClose, onAsignacionExitosa }) => {
    // Datos completos
    const [allEmpleados, setAllEmpleados] = useState([]);
    const [departamentos, setDepartamentos] = useState([]);
    const [puestos, setPuestos] = useState([]);
    
    // Selecciones del usuario
    const [selectedDepto, setSelectedDepto] = useState('');
    const [selectedPuesto, setSelectedPuesto] = useState('');
    const [empleadoId, setEmpleadoId] = useState('');
    
    const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]); 
    const [documento, setDocumento] = useState('');
    const [message, setMessage] = useState('');
    const token = localStorage.getItem('authToken');

    // Carga inicial de todos los catálogos
    useEffect(() => {
        const fetchData = async () => {
            try {
                const [empRes, deptRes, puestRes] = await Promise.all([
                    fetch(`${API_URL}empleados/?page_size=1000`, { headers: { 'Authorization': `Token ${token}` } }),
                    fetch(`${API_URL}departamentos/`, { headers: { 'Authorization': `Token ${token}` } }),
                    fetch(`${API_URL}puestos/`, { headers: { 'Authorization': `Token ${token}` } })
                ]);

                const empData = await empRes.json();
                const deptData = await deptRes.json();
                const puestData = await puestRes.json();

                // Manejo de paginación
                const empleadosList = empData.results || empData;
                const deptList = deptData.results || deptData;
                const puestList = puestData.results || puestData;

                setAllEmpleados(empleadosList);
                setDepartamentos(deptList);
                setPuestos(puestList);

            } catch (error) {
                setMessage('Error al cargar datos.');
            }
        };
        fetchData();
    }, [token]);

    // --- LÓGICA DE FILTRADO EN CASCADA ---
    const empleadosPorDepto = selectedDepto 
        ? allEmpleados.filter(e => e.departamento === parseInt(selectedDepto))
        : [];

    const empleadosFinales = selectedPuesto
        ? empleadosPorDepto.filter(e => e.puesto === parseInt(selectedPuesto))
        : empleadosPorDepto;

    const puestosEnDepto = puestos.filter(p => 
        empleadosPorDepto.some(e => e.puesto === p.id)
    );

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        // Validación extra manual (aunque el 'required' del input debería bastar)
        if (!documento.trim()) {
            setMessage('❌ El número de acta o documento es obligatorio.');
            return;
        }

        const asignacionData = {
            activo_id: activo.id,
            empleado_id: parseInt(empleadoId),
            fecha_asignacion: fecha,
            documento_soporte: documento,
        };

        try {
            const response = await fetch(`${API_URL}asignaciones/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Token ${token}`,
                },
                body: JSON.stringify(asignacionData),
            });

            if (!response.ok) {
                const errData = await response.json();
                throw new Error(JSON.stringify(errData));
            }
            
            setMessage('✅ ¡Asignado con éxito!');
            setTimeout(() => {
                onAsignacionExitosa(); 
                onClose();
            }, 1500);

        } catch (err) {
            setMessage(`❌ Error: ${err.message}`);
        }
    };

    return (
        <div className="modal-backdrop">
            <div className="modal-content">
                <h2>Asignar Activo: {activo.codigo_insivumeh}</h2>
                <p style={{color:'#666', marginBottom:'20px'}}>{activo.descripcion}</p>
                <hr />
                {message && <div className={`message ${message.startsWith('✅') ? 'success' : 'error'}`}>{message}</div>}

                <form onSubmit={handleSubmit} className="activo-form">
                    
                    {/* --- FILTRO 1: DEPARTAMENTO --- */}
                    <div className="form-group">
                        <label>1. Filtrar por Departamento:</label>
                        <select 
                            value={selectedDepto} 
                            onChange={(e) => {
                                setSelectedDepto(e.target.value);
                                setSelectedPuesto(''); 
                                setEmpleadoId('');     
                            }} 
                        >
                            <option value="">-- Seleccionar Departamento --</option>
                            {departamentos.map(d => (
                                <option key={d.id} value={d.id}>{d.nombre}</option>
                            ))}
                        </select>
                    </div>

                    {/* --- FILTRO 2: PUESTO --- */}
                    {selectedDepto && (
                        <div className="form-group">
                            <label>2. Filtrar por Puesto (Opcional):</label>
                            <select 
                                value={selectedPuesto} 
                                onChange={(e) => {
                                    setSelectedPuesto(e.target.value);
                                    setEmpleadoId(''); 
                                }}
                            >
                                <option value="">-- Todos los Puestos --</option>
                                {puestosEnDepto.map(p => (
                                    <option key={p.id} value={p.id}>{p.nombre}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* --- SELECCIÓN FINAL: EMPLEADO --- */}
                    <div className="form-group">
                        <label>3. Seleccionar Empleado*:</label>
                        <select 
                            value={empleadoId} 
                            onChange={(e) => setEmpleadoId(e.target.value)} 
                            required
                            disabled={!selectedDepto} 
                            style={!selectedDepto ? {backgroundColor: '#eee', cursor: 'not-allowed'} : {}}
                        >
                            <option value="">
                                {!selectedDepto 
                                    ? "Primero selecciona un departamento..." 
                                    : empleadosFinales.length === 0 
                                        ? "No hay empleados en este filtro" 
                                        : "-- Seleccionar Empleado --"
                                }
                            </option>
                            {empleadosFinales.map(emp => (
                                <option key={emp.id} value={emp.id}>
                                    {emp.nombre} {emp.apellido} ({emp.puesto_nombre})
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="form-group-row">
                        <div className="form-group">
                            <label>Fecha de Asignación*</label>
                            <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} required />
                        </div>
                        <div className="form-group">
                            {/* --- ¡CAMPO OBLIGATORIO AHORA! --- */}
                            <label>Documento (Acta/Oficio)*</label>
                            <input 
                                type="text" 
                                value={documento} 
                                onChange={(e) => setDocumento(e.target.value)} 
                                placeholder="Ej: Acta No. 12-2025" 
                                required // ¡Aquí está el cambio!
                            />
                        </div>
                    </div>

                    <div className="form-actions">
                        <button type="submit" className="btn-save" disabled={!empleadoId}>
                            <FaSave /> Asignar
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
export default AsignarModal;