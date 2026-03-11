// src/App.jsx
import React, { useState } from 'react';
import Login from './components/Login'; 
import ActivoForm from './components/ActivoForm';
import InventarioList from './components/InventarioList';
import CategoriaList from './components/CategoriaList';
import EmpleadoManager from './components/EmpleadoManager';
import HistorialList from './components/HistorialList';
import HistorialEmpleadoList from './components/HistorialEmpleadoList';
import Dashboard from './components/Dashboard'; 
// Importamos los iconos
import { FaHome, FaUserTie, FaBoxes, FaPlusCircle, FaHistory, FaSignOutAlt, FaClipboardList } from 'react-icons/fa'; 
import './index.css';

const Sidebar = ({ setVistaActual, handleLogout, onInventarioClick, vistaActual }) => {
  
  const NavItem = ({ icon: Icon, text, view, action }) => {
    const isActive = vistaActual === view;
    return (
      <div 
        className={`nav-item ${isActive ? 'active' : ''}`}
        onClick={action ? action : () => setVistaActual(view)}
      >
        <div className="nav-icon-container">
            <Icon className="nav-icon" />
        </div>
        <span className="nav-text">{text}</span>
      </div>
    );
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        {/* Asegúrate de tener el logo en public/images/insivumeh_logo.png */}
        <img src="/images/insivumeh_logo.png" alt="INSIVUMEH" className="sidebar-logo" />
      </div>
      
      <nav className="sidebar-nav">
        <NavItem icon={FaHome} text="Inicio" view="Dashboard" />
        <NavItem icon={FaPlusCircle} text="Registrar" view="Activo_Nuevo" />
        <NavItem icon={FaBoxes} text="Inventario" action={onInventarioClick} view="Inventario" />
        <NavItem icon={FaUserTie} text="Personal" view="Empleados" />
        <NavItem icon={FaClipboardList} text="H. Activos" view="Historial" />
        <NavItem icon={FaHistory} text="H. Personal" view="HistorialEmpleados" />
      </nav>

      <div className="sidebar-footer">
        <NavItem icon={FaSignOutAlt} text="Salir" action={handleLogout} view="Logout" />
      </div>
    </aside>
  );
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('authToken'));
  const [vistaActual, setVistaActual] = useState('Dashboard');
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState({ id: null, nombre: '' });

  const handleLoginSuccess = () => { setIsAuthenticated(true); };
  const handleLogout = () => {
    localStorage.removeItem('authToken'); 
    setIsAuthenticated(false);
    setVistaActual('Dashboard'); 
    setCategoriaSeleccionada({ id: null, nombre: '' });
  };

  const handleInventarioClick = () => {
    setVistaActual('Inventario'); 
    setCategoriaSeleccionada({ id: null, nombre: '' }); 
  };
  
  const handleCategoriaSelect = (id, nombre) => {
    setCategoriaSeleccionada({ id: id, nombre: nombre });
  };
  
  const handleVolverACategorias = () => {
    setCategoriaSeleccionada({ id: null, nombre: '' });
  };

  const renderContent = () => {
    switch (vistaActual) {
        case 'Dashboard': return <Dashboard />;
        case 'Activo_Nuevo': return <ActivoForm />;
        case 'Empleados': return <EmpleadoManager />;
        case 'Historial': return <HistorialList />;
        case 'HistorialEmpleados': return <HistorialEmpleadoList />;
        case 'Inventario':
            if (categoriaSeleccionada.id === null) {
                return <CategoriaList onSelectCategoria={handleCategoriaSelect} />;
            } else {
                return (
                    <InventarioList 
                        categoriaId={categoriaSeleccionada.id}
                        categoriaNombre={categoriaSeleccionada.nombre}
                        onVolver={handleVolverACategorias}
                    />
                );
            }
        default: return <h1>404</h1>;
    }
  };

  if (!isAuthenticated) return <Login onLoginSuccess={handleLoginSuccess} />;

  return (
    <div className="app-layout">
      <Sidebar 
        setVistaActual={setVistaActual} 
        handleLogout={handleLogout} 
        onInventarioClick={handleInventarioClick}
        vistaActual={vistaActual}
      />
      <main className="content">
        {renderContent()}
      </main>
    </div>
  );
}

export default App;