// src/components/InventarioList.jsx (FINAL: Paginación + CSV + VALOR)

import React, { useState, useEffect } from 'react';
import { FaEdit, FaTrash, FaEye, FaHandshake, FaArrowLeft, FaFileCsv, FaChevronLeft, FaChevronRight } from 'react-icons/fa'; 
import AsignarModal from './AsignarModal';
import ActivoDetailModal from './ActivoDetailModal';
import BajaModal from './BajaModal';

const API_URL = 'http://127.0.0.1:8000/api/';

// Función para formatear dinero (Quetzales)
const formatMoneda = (cantidad) => {
    if (!cantidad) return 'Q 0.00';
    return new Intl.NumberFormat('es-GT', { 
        style: 'currency', 
        currency: 'GTQ' 
    }).format(cantidad);
};

const InventarioList = ({ categoriaId, categoriaNombre, onVolver }) => {
    const [allActivos, setAllActivos] = useState([]); 
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const token = localStorage.getItem('authToken');

    // Paginación
    const [nextPage, setNextPage] = useState(null);
    const [prevPage, setPrevPage] = useState(null);
    const [totalItems, setTotalItems] = useState(0);

    // Estado del Filtro
    const [filtroEstado, setFiltroEstado] = useState('DISPONIBLES'); 

    // Modales
    const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
    const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isBajaModalOpen, setIsBajaModalOpen] = useState(false);
    const [selectedActivo, setSelectedActivo] = useState(null);

    // --- CARGA DE DATOS INTELIGENTE ---
    const fetchActivos = async (urlOverride = null) => {
        setLoading(true);
        let url = urlOverride;
        
        if (!url) {
            url = `${API_URL}activos/`;
            const params = new URLSearchParams();
            
            if (categoriaId) params.append('categoria', categoriaId);
            
            // Nota: Filtramos visualmente el estado en el frontend sobre la página actual
            // para mantener la lógica simple, aunque idealmente se haría en backend.
            
            const queryString = params.toString();
            if (queryString) url += `?${queryString}`;
        }
        
        try {
            const response = await fetch(url, { headers: { 'Authorization': `Token ${token}` } });
            if (!response.ok) throw new Error(`Error ${response.status}`);
            
            const data = await response.json();
            
            // Soporte para Paginación
            if (data.results) {
                setAllActivos(data.results);
                setNextPage(data.next);
                setPrevPage(data.previous);
                setTotalItems(data.count);
            } else {
                setAllActivos(data);
                setTotalItems(data.length);
            }
            setLoading(false);
        } catch (err) {
            setError(err.message);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchActivos();
    }, [categoriaId, token]); 

    const handleExport = async () => {
        const exportUrl = `${API_URL}activos/export_csv/`;
        try {
            const response = await fetch(exportUrl, { method: 'GET', headers: { 'Authorization': `Token ${token}` } });
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url; a.download = 'inventario.csv'; document.body.appendChild(a); a.click(); a.remove();
        } catch (err) { alert(err.message); }
    };
    
    const handleCloseModals = () => { setIsAssignModalOpen(false); setIsDetailModalOpen(false); setIsEditModalOpen(false); setIsBajaModalOpen(false); setSelectedActivo(null); };
    const handleOpenAssignModal = (activo) => { setSelectedActivo(activo); setIsAssignModalOpen(true); };
    const handleOpenBajaModal = (activo) => { setSelectedActivo(activo); setIsBajaModalOpen(true); };
    const handleOpenDetailModal = (activo) => { setSelectedActivo(activo); setIsDetailModalOpen(true); };
    const handleOpenEditModal = (activo) => { setSelectedActivo(activo); setIsEditModalOpen(true); };
    const handleActionSuccess = () => { fetchActivos(); handleCloseModals(); };

    // Lógica de Filtrado Visual
    const activosFiltrados = allActivos.filter(activo => {
        switch (filtroEstado) {
            case 'ASIGNADOS': return activo.estado_asignacion === 'Asignado' && activo.estado !== 'BAJA';
            case 'DISPONIBLES': return activo.estado_asignacion === 'Disponible' && activo.estado === 'OPERATIVO';
            case 'REPARACION': return activo.estado === 'REPARACION';
            case 'BAJA': return activo.estado === 'BAJA';
            case 'TODOS': return true;
            default: return activo.estado_asignacion === 'Disponible' && activo.estado === 'OPERATIVO';
        }
    });

    if (loading && allActivos.length === 0) return <div className="loading-message">Cargando...</div>;
    if (error) return <div className="error-message">Error: {error}</div>;

    return (
        <div className="table-container">
            {isAssignModalOpen && selectedActivo && <AsignarModal activo={selectedActivo} onClose={handleCloseModals} onAsignacionExitosa={handleActionSuccess} />}
            {isDetailModalOpen && selectedActivo && <ActivoDetailModal activo={selectedActivo} onClose={handleCloseModals} onUpdateSuccess={handleActionSuccess} initialMode="view" />}
            {isEditModalOpen && selectedActivo && <ActivoDetailModal activo={selectedActivo} onClose={handleCloseModals} onUpdateSuccess={handleActionSuccess} initialMode="edit" />}
            {isBajaModalOpen && selectedActivo && <BajaModal activo={selectedActivo} onClose={handleCloseModals} onBajaExitosa={handleActionSuccess} />}

            <div className="table-header">
                <h2>Inventario: {categoriaNombre || 'General'}</h2>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <button className="btn-save" onClick={handleExport} style={{backgroundColor: '#28a745'}}><FaFileCsv /> CSV</button>
                    <button className="btn-cancel" onClick={onVolver}><FaArrowLeft /> Volver</button>
                </div>
            </div>

            <div className="filter-bar">
                <button className={`filter-btn ${filtroEstado === 'DISPONIBLES' ? 'active' : ''}`} onClick={() => setFiltroEstado('DISPONIBLES')}>Disponibles</button>
                <button className={`filter-btn ${filtroEstado === 'ASIGNADOS' ? 'active' : ''}`} onClick={() => setFiltroEstado('ASIGNADOS')}>Asignados</button>
                <button className={`filter-btn ${filtroEstado === 'REPARACION' ? 'active' : ''}`} onClick={() => setFiltroEstado('REPARACION')}>Mantenimiento</button>
                <button className={`filter-btn ${filtroEstado === 'BAJA' ? 'active' : ''}`} onClick={() => setFiltroEstado('BAJA')}>Baja</button>
                <button className={`filter-btn ${filtroEstado === 'TODOS' ? 'active' : ''}`} onClick={() => setFiltroEstado('TODOS')}>Todos</button>
            </div>
            
            <p style={{ margin: '10px 0', fontWeight: 'bold', color: '#666' }}>
                Total registros: {totalItems} | Página actual
            </p>
            
            <table className="inventory-table">
                <thead>
                    <tr>
                        <th>Código</th>
                        <th>Descripción</th>
                        {/* --- ¡AQUÍ ESTÁ LA COLUMNA DE VALOR! --- */}
                        <th>Valor</th> 
                        <th>Disponibilidad</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {activosFiltrados.map(activo => (
                        <tr key={activo.id}>
                            <td>{activo.codigo_insivumeh}</td>
                            <td>{activo.descripcion}</td>
                            {/* --- ¡AQUÍ ESTÁ EL DATO FORMATEADO! --- */}
                            <td style={{fontWeight:'bold', color:'#0b2e4f'}}>
                                {formatMoneda(activo.valor_adquisicion)}
                            </td>
                            <td><span className={`status-badge status-${activo.estado_asignacion}`}>{activo.estado_asignacion}</span></td>
                            <td><span className={`status-badge status-${activo.estado}`}>{activo.estado}</span></td>
                            <td className="action-buttons">
                                {activo.estado === 'OPERATIVO' && activo.estado_asignacion === 'Disponible' && (
                                    <button className="btn-icon btn-assign" onClick={() => handleOpenAssignModal(activo)}><FaHandshake /></button>
                                )}
                                <button className="btn-icon btn-view" onClick={() => handleOpenDetailModal(activo)}><FaEye /></button>
                                <button className="btn-icon btn-edit" onClick={() => handleOpenEditModal(activo)}><FaEdit /></button>
                                {activo.estado !== 'BAJA' && (
                                    <button className="btn-icon btn-delete" onClick={() => handleOpenBajaModal(activo)}><FaTrash /></button>
                                )}
                            </td>
                        </tr>
                    ))}
                    {activosFiltrados.length === 0 && <tr><td colSpan="6" style={{textAlign:'center', padding:'30px'}}>No se encontraron activos con este filtro.</td></tr>}
                </tbody>
            </table>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '20px' }}>
                <button className="btn-cancel" onClick={() => fetchActivos(prevPage)} disabled={!prevPage} style={{ opacity: !prevPage ? 0.5 : 1 }}><FaChevronLeft /> Anterior</button>
                <button className="btn-cancel" onClick={() => fetchActivos(nextPage)} disabled={!nextPage} style={{ opacity: !nextPage ? 0.5 : 1 }}>Siguiente <FaChevronRight /></button>
            </div>
        </div>
    );
};
export default InventarioList;