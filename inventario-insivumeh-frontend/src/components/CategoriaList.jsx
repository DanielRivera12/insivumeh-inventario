import React, { useState, useEffect } from 'react';
import { FaBox } from 'react-icons/fa'; 

const API_URL = 'http://127.0.0.1:8000/api/';

const CategoriaList = ({ onSelectCategoria }) => {
    const [categorias, setCategorias] = useState([]);
    const [loading, setLoading] = useState(true);
    const token = localStorage.getItem('authToken');

    useEffect(() => {
        const fetchCategorias = async () => {
            try {
                const response = await fetch(`${API_URL}categorias/`, {
                    headers: { 'Authorization': `Token ${token}` },
                });
                if (!response.ok) throw new Error('Error al cargar');
                
                const data = await response.json();
                
                // --- CORRECCIÓN: Leer .results si existe ---
                setCategorias(Array.isArray(data) ? data : data.results || []);
                
                setLoading(false);
            } catch (error) {
                console.error("Error categorías:", error);
                setLoading(false);
            }
        };
        fetchCategorias();
    }, [token]);

    if (loading) return <div className="loading-message">Cargando categorías...</div>;

    return (
        <div className="dashboard-layout"> 
            <h2>Seleccionar Categoría de Activos</h2>
            <div className="stat-grid"> 
                {categorias.map(cat => (
                    <div 
                        key={cat.id} 
                        className="stat-card category-card" 
                        onClick={() => onSelectCategoria(cat.id, cat.nombre)}
                    >
                        <div className="stat-info">
                            <span className="stat-title">{cat.nombre}</span>
                            <span className="stat-value">Ver Activos</span>
                        </div>
                        <FaBox className="stat-icon" />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default CategoriaList;