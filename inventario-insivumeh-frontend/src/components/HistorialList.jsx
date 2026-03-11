import React, { useState, useEffect } from 'react';
import { FaFilter, FaChevronLeft, FaChevronRight } from 'react-icons/fa';

// URL Limpia y Correcta
const API_URL = 'http://127.0.0.1:8000/api/';

const formatFecha = (fechaISO) => {
    if (!fechaISO) return 'N/A';
    const fecha = new Date(fechaISO);
    return fecha.toLocaleString('es-GT', {
        year: 'numeric', month: 'long', day: 'numeric',
        hour: '2-digit', minute: '2-digit'
    });
};

const HistorialList = () => {
    const [historial, setHistorial] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const token = localStorage.getItem('authToken');
    
    const [filtros, setFiltros] = useState({ fecha_desde: '', fecha_hasta: '' });
    
    // Paginación
    const [nextPage, setNextPage] = useState(null);
    const [prevPage, setPrevPage] = useState(null);
    const [totalItems, setTotalItems] = useState(0);

    const fetchHistorial = async (urlOverride = null) => {
        setLoading(true);
        let url = urlOverride;
        
        if (!url) {
            url = `${API_URL}historial/`;
            const params = new URLSearchParams();
            if (filtros.fecha_desde) params.append('fecha__gte', filtros.fecha_desde);
            // Agregamos la hora final para incluir todo el día
            if (filtros.fecha_hasta) params.append('fecha__lte', `${filtros.fecha_hasta}T23:59:59`);
            
            const queryString = params.toString();
            if (queryString) url += `?${queryString}`;
        }
        
        try {
            const response = await fetch(url, { 
                headers: { 'Authorization': `Token ${token}` } 
            });
            
            // Si la respuesta no es OK, lanzamos error antes de intentar leer JSON
            if (!response.ok) {
                throw new Error(`Error del servidor: ${response.status}`);
            }

            const data = await response.json();
            
            // Manejo de Paginación (Django Rest Framework)
            if (data.results) {
                setHistorial(data.results);
                setNextPage(data.next);
                setPrevPage(data.previous);
                setTotalItems(data.count);
            } else {
                // Fallback por si la paginación no está activa
                setHistorial(data);
                setTotalItems(data.length);
            }
            setLoading(false);
        } catch (err) {
            console.error("Error en fetchHistorial:", err);
            setError("No se pudieron cargar los datos. Verifica que el servidor esté activo.");
            setLoading(false);
        }
    };

    useEffect(() => { 
        fetchHistorial(); 
    }, [token]); // Carga inicial

    const handleFiltroChange = (e) => { 
        setFiltros({ ...filtros, [e.target.name]: e.target.value }); 
    };
    
    const handleFiltrar = () => { 
        fetchHistorial(); 
    };

    if (loading && historial.length === 0) return <div className="loading-message">Cargando historial...</div>;
    if (error) return <div className="error-message">{error}</div>;

    return (
        <div className="table-container">
            <h2>Historial de Activos</h2>
            
            <div className="filter-bar">
                <div className="form-group" style={{minWidth: '150px'}}>
                    <label>Desde:</label>
                    <input type="date" name="fecha_desde" value={filtros.fecha_desde} onChange={handleFiltroChange} />
                </div>
                <div className="form-group" style={{minWidth: '150px'}}>
                    <label>Hasta:</label>
                    <input type="date" name="fecha_hasta" value={filtros.fecha_hasta} onChange={handleFiltroChange} />
                </div>
                <div className="form-actions" style={{ marginTop: 'auto', marginBottom: '5px' }}>
                    <button className="btn-save" onClick={handleFiltrar}>
                        <FaFilter /> Filtrar
                    </button>
                </div>
            </div>
            
            <p style={{ margin: '10px 0', fontWeight: 'bold', color: '#666' }}>
                Total registros: {totalItems}
            </p>

            <table className="inventory-table">
                <thead>
                    <tr>
                        <th>Fecha</th>
                        <th>Activo</th>
                        <th>Acción</th>
                        <th>Detalles</th>
                        <th>Usuario</th>
                    </tr>
                </thead>
                <tbody>
                    {historial.map(item => (
                        <tr key={item.id}>
                            <td>{formatFecha(item.fecha)}</td>
                            <td>{item.activo}</td>
                            <td>
                                <span className={`status-badge status-${item.accion}`}>
                                    {item.accion}
                                </span>
                            </td>
                            <td>{item.detalles}</td>
                            <td>{item.responsable_user || 'Sistema'}</td>
                        </tr>
                    ))}
                    {historial.length === 0 && (
                        <tr><td colSpan="5" style={{textAlign:'center', padding:'20px'}}>No hay registros.</td></tr>
                    )}
                </tbody>
            </table>

            {/* Controles de Paginación */}
            <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', marginTop: '20px' }}>
                <button 
                    className="btn-cancel" 
                    onClick={() => fetchHistorial(prevPage)} 
                    disabled={!prevPage} 
                    style={{ opacity: !prevPage ? 0.5 : 1 }}
                >
                    <FaChevronLeft /> Anterior
                </button>
                <button 
                    className="btn-cancel" 
                    onClick={() => fetchHistorial(nextPage)} 
                    disabled={!nextPage} 
                    style={{ opacity: !nextPage ? 0.5 : 1 }}
                >
                    Siguiente <FaChevronRight />
                </button>
            </div>
        </div>
    );
};

export default HistorialList;