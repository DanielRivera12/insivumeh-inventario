// src/components/Dashboard.jsx (CORREGIDO: PAGINACIÓN + CARGA TOTAL)

import React, { useState, useEffect } from 'react';
import { FaBoxes, FaUserCheck, FaTools, FaTrash, FaUsers, FaBoxOpen } from 'react-icons/fa';

const API_URL = 'http://127.0.0.1:8000/api/';

const Dashboard = () => {
    const [stats, setStats] = useState({
        total: 0,
        asignados: 0,
        disponibles: 0, 
        mantenimiento: 0, 
        baja: 0,
        empleados: 0,
        operativos: 0, 
    });
    const [loading, setLoading] = useState(true);
    const token = localStorage.getItem('authToken');

    useEffect(() => {
        const fetchStats = async () => {
            try {
                // 1. Obtener Activos (Pedimos ?page_size=1000 para obtener TODOS y calcular bien)
                const activosRes = await fetch(`${API_URL}activos/?page_size=1000`, {
                    headers: { 'Authorization': `Token ${token}` },
                });
                const activosData = await activosRes.json();
                
                // 2. Obtener Empleados (También pedimos todos)
                const empleadosRes = await fetch(`${API_URL}empleados/?page_size=1000`, {
                    headers: { 'Authorization': `Token ${token}` },
                });
                const empleadosData = await empleadosRes.json();
                
                // --- CORRECCIÓN DE PAGINACIÓN ---
                // Extraemos la lista real (.results) o usamos el array directo si no hay paginación
                const listaActivos = activosData.results || activosData;
                const listaEmpleados = empleadosData.results || empleadosData;

                // 3. Cálculos (Ahora sí tenemos la lista correcta)
                const asignadosCount = listaActivos.filter(
                    a => a.estado_asignacion === 'Asignado'
                ).length;
                
                const disponiblesCount = listaActivos.filter(
                    a => a.estado_asignacion === 'Disponible' && a.estado === 'OPERATIVO'
                ).length;

                const mantenimientoCount = listaActivos.filter(
                    a => a.estado === 'REPARACION'
                ).length;
                
                const operativosCount = asignadosCount + disponiblesCount;

                // 4. Calcular Métricas Finales
                setStats({
                    total: activosData.count || listaActivos.length, // Usamos el contador total de la API si existe
                    asignados: asignadosCount,
                    disponibles: disponiblesCount, 
                    mantenimiento: mantenimientoCount, 
                    operativos: operativosCount,
                    baja: listaActivos.filter(a => a.estado === 'BAJA').length,
                    empleados: empleadosData.count || listaEmpleados.length,
                });

                setLoading(false);
            } catch (error) {
                console.error("Error al cargar dashboard:", error);
                setLoading(false);
            }
        };
        fetchStats();
    }, [token]);


    const StatCard = ({ title, value, icon: Icon, color }) => (
        <div className="stat-card" style={{ borderLeft: `5px solid ${color}` }}>
            <div className="stat-info">
                <span className="stat-title">{title}</span>
                <span className="stat-value">{value}</span>
            </div>
            <Icon className="stat-icon" style={{ color: color }} />
        </div>
    );

    if (loading) return <div className="loading-message">Cargando Dashboard...</div>;

    return (
        <div className="dashboard-layout">
            <h2>Resumen General de Inventario</h2>
            <div className="stat-grid">
                <StatCard 
                    title="Activos Totales" 
                    value={stats.total} 
                    icon={FaBoxes} 
                    color="#0b2e4f" 
                />
                <StatCard 
                    title="Total Operativos" 
                    value={stats.operativos} 
                    icon={FaTools} 
                    color="#007bff" 
                />
                 <StatCard 
                    title="Asignados" 
                    value={stats.asignados} 
                    icon={FaUserCheck} 
                    color="#28a745" 
                />
                <StatCard 
                    title="Disponibles (Bodega)" 
                    value={stats.disponibles} 
                    icon={FaBoxOpen} 
                    color="#17a2b8" 
                />
                <StatCard 
                    title="En Mantenimiento" 
                    value={stats.mantenimiento} 
                    icon={FaTools} 
                    color="#ffc107" 
                />
                <StatCard 
                    title="Dados de Baja" 
                    value={stats.baja} 
                    icon={FaTrash} 
                    color="#dc3545" 
                />
                <StatCard 
                    title="Personal Registrado" 
                    value={stats.empleados} 
                    icon={FaUsers} 
                    color="#6f42c1" 
                />
            </div>
        </div>
    );
};

export default Dashboard;