// src/components/HistorialEmpleadoList.jsx (CORREGIDO PARA PAGINACIÓN)
import React, { useState, useEffect } from 'react';
import { FaFilter, FaChevronLeft, FaChevronRight } from 'react-icons/fa';

const API_URL = 'http://127.0.0.1:8000/api/';

const formatFecha = (fechaISO) => {
    if (!fechaISO) return 'N/A';
    const fecha = new Date(fechaISO);
    return fecha.toLocaleString('es-GT', {
        year: 'numeric', month: 'long', day: 'numeric',
        hour: '2-digit', minute: '2-digit'
    });
};

const HistorialEmpleadoList = () => {
    const [historial, setHistorial] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const token = localStorage.getItem('authToken');
    const [filtros, setFiltros] = useState({ fecha_desde: '', fecha_hasta: '' });
    const [nextPage, setNextPage] = useState(null);
    const [prevPage, setPrevPage] = useState(null);

    const fetchHistorial = async (urlOverride = null) => {
        setLoading(true);
        let url = urlOverride;
        if (!url) {
            url = `${API_URL}historial-empleados/`; 
            const params = new URLSearchParams();
            if (filtros.fecha_desde) params.append('fecha__gte', filtros.fecha_desde);
            if (filtros.fecha_hasta) params.append('fecha__lte', `${filtros.fecha_hasta}T23:59:59`);
            const queryString = params.toString();
            if (queryString) url += `?${queryString}`;
        }
        
        try {
            const response = await fetch(url, { headers: { 'Authorization': `Token ${token}` } });
            if (!response.ok) throw new Error(`Error ${response.status}`);
            const data = await response.json();
            
            if (data.results) {
                setHistorial(data.results);
                setNextPage(data.next);
                setPrevPage(data.previous);
            } else {
                setHistorial(data);
            }
            setLoading(false);
        } catch (err) {
            setError(err.message);
            setLoading(false);
        }
    };

    useEffect(() => { fetchHistorial(); }, [token]);
    const handleFiltroChange = (e) => { setFiltros({ ...filtros, [e.target.name]: e.target.value }); };
    const handleFiltrar = () => { fetchHistorial(); };

    if (loading && historial.length === 0) return <div className="loading-message">Cargando...</div>;
    if (error) return <div className="error-message">Error: {error}</div>;

    return (
        <div className="table-container">
            <h2>Historial de Personal</h2>
            <div className="filter-bar">
                <div className="form-group"><label>Desde:</label><input type="date" name="fecha_desde" value={filtros.fecha_desde} onChange={handleFiltroChange} /></div>
                <div className="form-group"><label>Hasta:</label><input type="date" name="fecha_hasta" value={filtros.fecha_hasta} onChange={handleFiltroChange} /></div>
                <div className="form-actions"><button className="btn-save" onClick={handleFiltrar}><FaFilter /> Filtrar</button></div>
            </div>

            <table className="inventory-table" style={{ marginTop: '20px' }}>
                <thead><tr><th>Fecha</th><th>Empleado</th><th>Acción</th><th>Detalles</th><th>Usuario</th></tr></thead>
                <tbody>
                    {historial.map(item => (
                        <tr key={item.id}>
                            <td>{formatFecha(item.fecha)}</td>
                            <td>{item.empleado_nombre || 'N/A'}</td> 
                            <td><span className={`status-badge status-${item.accion}`}>{item.accion}</span></td>
                            <td>{item.detalles}</td>
                            <td>{item.responsable_user_nombre || 'Sistema'}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '20px' }}>
                <button className="btn-cancel" onClick={() => fetchHistorial(prevPage)} disabled={!prevPage} style={{ opacity: !prevPage ? 0.5 : 1 }}><FaChevronLeft /> Anterior</button>
                <button className="btn-cancel" onClick={() => fetchHistorial(nextPage)} disabled={!nextPage} style={{ opacity: !nextPage ? 0.5 : 1 }}>Siguiente <FaChevronRight /></button>
            </div>
        </div>
    );
};

export default HistorialEmpleadoList;