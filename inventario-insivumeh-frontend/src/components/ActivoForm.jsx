// src/components/ActivoForm.jsx (TODOS LOS CAMPOS OBLIGATORIOS)

import React, { useState, useEffect } from 'react';
import { FaSave, FaTimes } from 'react-icons/fa';
import ConfirmarCancelarModal from './ConfirmarCancelarModal';

const API_URL = 'http://127.0.0.1:8000/api/';

const ActivoForm = () => {
    // Estado inicial limpio
    const initialState = {
        codigo_insivumeh: '',
        numero_serie: '',
        descripcion: '',
        marca: '',
        modelo: '',
        categoria: '',
        estado: 'OPERATIVO',
        fecha_compra: '',
        valor_adquisicion: '',
        metodo_adquisicion: 'COMPRA',
        tipo_documento: 'FACTURA',
        numero_documento: '',
    };

    const [formData, setFormData] = useState(initialState);
    const [categorias, setCategorias] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [showCancelModal, setShowCancelModal] = useState(false);
    
    const token = localStorage.getItem('authToken');

    useEffect(() => {
        const fetchCategorias = async () => {
            try {
                const response = await fetch(`${API_URL}categorias/`, {
                    headers: { 'Authorization': `Token ${token}` },
                });
                const data = await response.json();
                const cats = Array.isArray(data) ? data : data.results || [];
                setCategorias(cats);
                setLoading(false);
            } catch (error) {
                setMessage('Error cargando categorías.');
                setLoading(false);
            }
        };
        fetchCategorias();
    }, [token]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setMessage('');
    };

    const handleCancelClick = () => {
        const hasData = Object.values(formData).some(val => val !== '' && val !== 'OPERATIVO' && val !== 'COMPRA' && val !== 'FACTURA');
        
        if (hasData) {
            setShowCancelModal(true); 
        } else {
            setFormData(initialState);
            setMessage('');
        }
    };

    const confirmCancel = () => {
        setFormData(initialState); 
        setMessage(''); 
        setShowCancelModal(false); 
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const dataToSend = {
            ...formData,
            categoria: parseInt(formData.categoria),
            // Como ahora son obligatorios, ya no enviamos null
            valor_adquisicion: formData.valor_adquisicion,
            numero_documento: formData.numero_documento,
            fecha_compra: formData.fecha_compra,
        };

        try {
            const response = await fetch(`${API_URL}activos/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Token ${token}`,
                },
                body: JSON.stringify(dataToSend),
            });

            if (response.ok) {
                setMessage('✅ Activo registrado con éxito!');
                setFormData(initialState); 
            } else {
                const errorData = await response.json();
                setMessage(`❌ Error: ${JSON.stringify(errorData)}`);
            }
        } catch (error) {
            setMessage('Error de conexión.');
        }
    };
    
    if (loading) return <div>Cargando...</div>;

    return (
        <div className="form-container">
            {showCancelModal && (
                <ConfirmarCancelarModal 
                    onClose={() => setShowCancelModal(false)} 
                    onConfirm={confirmCancel} 
                />
            )}

            <h2>Registro de Nuevo Activo</h2>
            {message && <div className={`message ${message.startsWith('✅') ? 'success' : 'error'}`}>{message}</div>}
            
            <form onSubmit={handleSubmit} className="activo-form">
                <div className="form-group">
                    <label>Código INSIVUMEH (Único)*</label>
                    <input type="text" name="codigo_insivumeh" value={formData.codigo_insivumeh} onChange={handleChange} required />
                </div>
                
                <div className="form-group-row">
                    <div className="form-group">
                        <label>Categoría*</label>
                        <select name="categoria" value={formData.categoria} onChange={handleChange} required>
                            <option value="">-- Seleccionar --</option>
                            {categorias.map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.nombre}</option>
                            ))}
                        </select>
                    </div>
                     <div className="form-group">
                        <label>Estado Físico*</label>
                        <select name="estado" value={formData.estado} onChange={handleChange} required>
                            <option value="OPERATIVO">OPERATIVO</option>
                            <option value="REPARACION">EN REPARACIÓN</option>
                        </select>
                    </div>
                </div>

                <div className="form-group"><label>Descripción*</label><textarea name="descripcion" value={formData.descripcion} onChange={handleChange} required /></div>
                
                <div className="form-group-row">
                    <div className="form-group">
                        <label>Marca*</label>
                        {/* ¡AHORA REQUIRED! */}
                        <input type="text" name="marca" value={formData.marca} onChange={handleChange} required />
                    </div>
                    <div className="form-group">
                        <label>Modelo*</label>
                        {/* ¡AHORA REQUIRED! */}
                        <input type="text" name="modelo" value={formData.modelo} onChange={handleChange} required />
                    </div>
                </div>

                <div className="form-group">
                     <label>Número de Serie*</label>
                     {/* ¡AHORA REQUIRED! (Si aplica a todos los equipos) */}
                     <input type="text" name="numero_serie" value={formData.numero_serie} onChange={handleChange} required />
                </div>
                
                <hr style={{margin: '10px 0', border: '0', borderTop: '1px solid #eee'}} />
                
                <h4 style={{margin: '0 0 15px 0', color: '#0b2e4f'}}>Datos de Adquisición</h4>
                
                <div className="form-group-row">
                    <div className="form-group"><label>Método*</label><select name="metodo_adquisicion" value={formData.metodo_adquisicion} onChange={handleChange} required><option value="COMPRA">Compra</option><option value="DONACION">Donación</option></select></div>
                    <div className="form-group"><label>Tipo Documento*</label><select name="tipo_documento" value={formData.tipo_documento} onChange={handleChange} required><option value="FACTURA">Factura</option><option value="ACTA">Acta</option><option value="OFICIO">Oficio</option><option value="OTRO">Otro</option></select></div>
                </div>
                
                <div className="form-group-row">
                    <div className="form-group">
                        <label>No. Documento*</label>
                        {/* ¡AHORA REQUIRED! */}
                        <input type="text" name="numero_documento" value={formData.numero_documento} onChange={handleChange} required />
                    </div>
                    <div className="form-group">
                        <label>Valor (Q)*</label>
                        {/* ¡AHORA REQUIRED! */}
                        <input type="number" name="valor_adquisicion" value={formData.valor_adquisicion} onChange={handleChange} required min="0" step="0.01" />
                    </div>
                     <div className="form-group">
                        <label>Fecha Compra/Adquisición*</label>
                        {/* ¡AHORA REQUIRED! */}
                        <input type="date" name="fecha_compra" value={formData.fecha_compra} onChange={handleChange} required />
                    </div>
                </div>
                
                <div className="form-actions">
                    <button type="submit" className="btn-save"><FaSave /> Guardar</button>
                    <button type="button" className="btn-cancel" onClick={handleCancelClick}>
                        <FaTimes /> Cancelar
                    </button>
                </div>
            </form>
        </div>
    );
};
export default ActivoForm;