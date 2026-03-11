// src/components/EmpleadoManager.jsx (PAGINACIÓN REAL + FILTROS DE SERVIDOR)

import React, { useState, useEffect } from 'react';
import { FaUserPlus, FaEye, FaTrash, FaEdit, FaFileCsv, FaUsers, FaArrowLeft, FaChevronLeft, FaChevronRight } from 'react-icons/fa'; 
import EmpleadoFormModal from './EmpleadoFormModal'; 
import EmpleadoDetailModal from './EmpleadoDetailModal';
import EmpleadoActivosModal from './EmpleadoActivosModal'; 
import ConfirmarBajaEmpleadoModal from './ConfirmarBajaEmpleadoModal'; // Asegúrate de que exista este componente

const API_URL = 'http://127.0.0.1:8000/api/';

const EmpleadoManager = () => {
    const [empleados, setEmpleados] = useState([]); 
    const [departamentos, setDepartamentos] = useState([]);
    const [puestos, setPuestos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const token = localStorage.getItem('authToken');

    const [vista, setVista] = useState('DEPARTAMENTOS');
    const [deptoSeleccionado, setDeptoSeleccionado] = useState(null);
    
    // Paginación
    const [nextPage, setNextPage] = useState(null);
    const [prevPage, setPrevPage] = useState(null);
    const [totalEmpleados, setTotalEmpleados] = useState(0);

    // Filtro Puesto (Local - se podría mover al backend también)
    const [filtroPuesto, setFiltroPuesto] = useState(null);

    const [isModalOpen, setIsModalOpen] = useState(false); 
    const [isEditModalOpen, setIsEditModalOpen] = useState(false); 
    const [isVerActivosModalOpen, setIsVerActivosModalOpen] = useState(false); 
    const [selectedEmpleado, setSelectedEmpleado] = useState(null); 
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [empleadoParaEliminar, setEmpleadoParaEliminar] = useState(null);

    // 1. Carga Inicial: Catálogos
    useEffect(() => {
        const fetchCatalogos = async () => {
            try {
                const [deptRes, puestoRes] = await Promise.all([
                    fetch(`${API_URL}departamentos/`, { headers: { 'Authorization': `Token ${token}` } }),
                    fetch(`${API_URL}puestos/`, { headers: { 'Authorization': `Token ${token}` } })
                ]);
                
                const deptData = await deptRes.json();
                const puestoData = await puestoRes.json();

                // Manejo seguro por si vienen paginados (aunque catálogos suelen ser pocos)
                setDepartamentos(Array.isArray(deptData) ? deptData : deptData.results || []);
                setPuestos(Array.isArray(puestoData) ? puestoData : puestoData.results || []);
                setLoading(false);
            } catch (err) {
                setError('Error al cargar catálogos.');
                setLoading(false);
            }
        };
        fetchCatalogos();
    }, [token]);

    // 2. Cargar Empleados (Filtrado por Servidor + Paginación)
    const fetchEmpleados = async (urlOverride = null, departamentoId = null) => {
        setLoading(true);
        try {
            let url = urlOverride;
            if (!url) {
                url = `${API_URL}empleados/`;
                const params = new URLSearchParams();
                if (departamentoId) params.append('departamento', departamentoId);
                const queryString = params.toString();
                if (queryString) url += `?${queryString}`;
            }

            const response = await fetch(url, { headers: { 'Authorization': `Token ${token}` } });
            const data = await response.json();

            if (data.results) {
                setEmpleados(data.results);
                setNextPage(data.next);
                setPrevPage(data.previous);
                setTotalEmpleados(data.count);
            } else {
                setEmpleados(data);
                setTotalEmpleados(data.length);
            }
            setLoading(false);
        } catch (err) {
            setError('Error al cargar empleados.');
            setLoading(false);
        }
    };

    // Navegación
    const handleSelectDepto = (dept) => {
        setDeptoSeleccionado(dept);
        setVista('LISTA');
        setFiltroPuesto(null);
        fetchEmpleados(null, dept.id); 
    };

    const handleVolver = () => {
        setDeptoSeleccionado(null);
        setVista('DEPARTAMENTOS');
        setEmpleados([]); 
        setFiltroPuesto(null);
    };

    const handleSaveSuccess = () => { fetchEmpleados(null, deptoSeleccionado?.id); };
    
    const handleExport = async () => {
        try {
            let exportUrl = `${API_URL}empleados/export_csv/`;
            if (deptoSeleccionado) {
                exportUrl += `?departamento=${deptoSeleccionado.id}`;
            }

            const response = await fetch(exportUrl, {
                method: 'GET', headers: { 'Authorization': `Token ${token}` },
            });
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url; 
            a.download = deptoSeleccionado ? `empleados_${deptoSeleccionado.nombre}.csv` : 'todos_empleados.csv'; 
            document.body.appendChild(a); a.click(); a.remove();
        } catch (err) { alert(err.message); }
    };
    
    const handleOpenDeleteModal = (emp) => {
        setEmpleadoParaEliminar(emp);
        setIsDeleteModalOpen(true);
    };

    const confirmarEliminacion = async () => {
         if (!empleadoParaEliminar) return;
         
         try {
             const response = await fetch(`${API_URL}empleados/${empleadoParaEliminar.id}/`, { 
                 method: 'DELETE', 
                 headers: { 'Authorization': `Token ${token}` } 
             });
             
             if (response.status === 204) {
                 setIsDeleteModalOpen(false);
                 setEmpleadoParaEliminar(null);
                 handleSaveSuccess(); 
             } else {
                 alert('Error al eliminar el empleado.');
             }
         } catch (err) {
             alert(`Error de conexión: ${err.message}`);
         }
    };
    
    const handleOpenEdit = (emp) => { setSelectedEmpleado(emp); setIsEditModalOpen(true); };
    const handleOpenView = (emp) => { setSelectedEmpleado(emp); setIsVerActivosModalOpen(true); };
    const handleCloseModals = () => { 
        setIsModalOpen(false); setIsEditModalOpen(false); setIsVerActivosModalOpen(false); setIsDeleteModalOpen(false);
        setSelectedEmpleado(null); setEmpleadoParaEliminar(null);
        if(isEditModalOpen) handleSaveSuccess();
    };

    // Lógica de Filtrado Visual (Puestos) - Filtramos sobre la página actual
    const empleadosFiltrados = filtroPuesto
        ? empleados.filter(emp => emp.puesto == filtroPuesto) 
        : empleados;

    const puestosEnDepto = puestos.filter(puesto => 
        empleados.some(emp => emp.puesto == puesto.id)
    );

    if (loading && departamentos.length === 0) return <div className="loading-message">Cargando...</div>;
    if (error) return <div className="error-message">{error}</div>;

    if (vista === 'DEPARTAMENTOS') {
        return (
            <div className="dashboard-layout"> 
                {isModalOpen && <EmpleadoFormModal onClose={handleCloseModals} onSaveSuccess={handleSaveSuccess} departamentos={departamentos} puestos={puestos} token={token} />}
                <h2>Seleccionar Departamento</h2>
                <div className="table-header">
                    <div style={{display:'flex', gap:'10px'}}>
                        <button className="btn-save" onClick={() => setIsModalOpen(true)}><FaUserPlus /> Nuevo Empleado</button>
                    </div>
                </div>

                <div className="stat-grid"> 
                    {departamentos.map(dept => (
                        <div key={dept.id} className="stat-card category-card" onClick={() => handleSelectDepto(dept)}>
                            <div className="stat-info">
                                <span className="stat-title">{dept.nombre}</span>
                                <span className="stat-value" style={{fontSize: '16px'}}>Ver Personal</span>
                            </div>
                            <FaUsers className="stat-icon" style={{ color: '#0b2e4f' }} />
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (vista === 'LISTA') {
        return (
            <div className="table-container">
                {isModalOpen && <EmpleadoFormModal onClose={handleCloseModals} onSaveSuccess={handleSaveSuccess} departamentos={departamentos} puestos={puestos} token={token} departamentoPreseleccionado={deptoSeleccionado} />}
                {isEditModalOpen && <EmpleadoDetailModal empleado={selectedEmpleado} onClose={handleCloseModals} onUpdateSuccess={handleSaveSuccess} puestos={puestos} />}
                {isVerActivosModalOpen && <EmpleadoActivosModal empleado={selectedEmpleado} onClose={handleCloseModals} />}
                {isDeleteModalOpen && empleadoParaEliminar && <ConfirmarBajaEmpleadoModal empleado={empleadoParaEliminar} onClose={handleCloseModals} onConfirm={confirmarEliminacion} />}


                <div className="table-header">
                    <h2>{deptoSeleccionado.nombre}</h2>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button className="btn-save" onClick={handleExport} style={{backgroundColor: '#28a745'}}>
                            <FaFileCsv /> Exportar CSV
                        </button>
                        
                        <button className="btn-save" onClick={() => setIsModalOpen(true)}>
                            <FaUserPlus /> Registrar
                        </button>
                        <button className="btn-cancel" onClick={handleVolver}>
                            <FaArrowLeft /> Volver
                        </button>
                    </div>
                </div>

                <div className="filter-bar">
                    <button className={`filter-btn ${!filtroPuesto ? 'active' : ''}`} onClick={() => setFiltroPuesto(null)}>Todos</button>
                    {puestosEnDepto.map(puesto => (
                        <button 
                            key={puesto.id} 
                            className={`filter-btn ${filtroPuesto == puesto.id ? 'active' : ''}`} 
                            onClick={() => setFiltroPuesto(puesto.id)}
                        >
                            {puesto.nombre}
                        </button>
                    ))}
                </div>

                <p style={{margin: '10px 0', fontWeight: 'bold', color: '#555'}}>Total: {totalEmpleados} (Mostrando {empleadosFiltrados.length})</p>
                
                <table className="inventory-table">
                    <thead><tr><th>DPI</th><th>Nombre</th><th>Puesto</th><th>Acciones</th></tr></thead>
                    <tbody>
                        {empleadosFiltrados.map(emp => (
                            <tr key={emp.id}>
                                <td>{emp.dpi}</td>
                                <td>{emp.nombre} {emp.apellido}</td>
                                <td>{emp.puesto_nombre}</td> 
                                <td className="action-buttons"> 
                                    <button className="btn-icon btn-view" onClick={() => handleOpenView(emp)}><FaEye /></button>
                                    <button className="btn-icon btn-edit" onClick={() => handleOpenEdit(emp)}><FaEdit /></button>
                                    <button className="btn-icon btn-delete" onClick={() => handleOpenDeleteModal(emp)}><FaTrash /></button>
                                </td>
                            </tr>
                        ))}
                        {empleadosFiltrados.length === 0 && <tr><td colSpan="4" style={{textAlign:'center', padding:'20px'}}>No hay registros en este filtro/página.</td></tr>}
                    </tbody>
                </table>

                <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '20px' }}>
                    <button className="btn-cancel" onClick={() => fetchEmpleados(prevPage)} disabled={!prevPage} style={{ opacity: !prevPage ? 0.5 : 1 }}><FaChevronLeft /> Anterior</button>
                    <button className="btn-cancel" onClick={() => fetchEmpleados(nextPage)} disabled={!nextPage} style={{ opacity: !nextPage ? 0.5 : 1 }}>Siguiente <FaChevronRight /></button>
                </div>
            </div>
        );
    }
};

export default EmpleadoManager;