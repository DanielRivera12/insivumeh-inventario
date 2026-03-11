// src/components/ActivoDetailModal.jsx (CON DATOS DE ADQUISICIÓN)

import React, { useState, useEffect } from 'react';
import { FaSave, FaTimes, FaEdit, FaHistory } from 'react-icons/fa';

const API_URL = 'http://127.0.0.1:8000/api/';

// Función para formatear la fecha
const formatFecha = (fechaISO) => {
    if (!fechaISO) return 'N/A';
    const fecha = new Date(fechaISO);
    return fecha.toLocaleString('es-GT', {
        year: 'numeric', month: 'long', day: 'numeric',
        hour: '2-digit', minute: '2-digit'
    });
};

const ActivoDetailModal = ({ activo, onClose, onUpdateSuccess, initialMode = 'view' }) => {
    // Estado para los datos del formulario
    const [formData, setFormData] = useState({
        ...activo, 
        fecha_compra: activo.fecha_compra || '', 
        valor_adquisicion: activo.valor_adquisicion || '',
        numero_serie: activo.numero_serie || '',
        marca: activo.marca || '',
        modelo: activo.modelo || '',
        categoria: '', 
        // --- ¡NUEVOS CAMPOS INICIALIZADOS! ---
        metodo_adquisicion: activo.metodo_adquisicion || 'COMPRA',
        tipo_documento: activo.tipo_documento || 'FACTURA',
        numero_documento: activo.numero_documento || '',
    });
    
    const [categorias, setCategorias] = useState([]);
    const [message, setMessage] = useState('');
    const [isEditing, setIsEditing] = useState(initialMode === 'edit');
    const [loading, setLoading] = useState(true); 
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
                
                const currentCategory = cats.find(c => c.nombre === activo.categoria_nombre);
                
                setFormData(prevData => ({
                    ...prevData,
                    categoria: currentCategory ? currentCategory.id : '', 
                }));
                
                setLoading(false); 

            } catch (error) {
                setMessage('Error cargando categorías.');
                setLoading(false);
            }
        };
        fetchCategorias();
    }, [activo, token]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setMessage('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        
        const dataToSend = {
            codigo_insivumeh: formData.codigo_insivumeh,
            descripcion: formData.descripcion,
            marca: formData.marca,
            modelo: formData.modelo,
            categoria: parseInt(formData.categoria), 
            estado: formData.estado,
            fecha_compra: formData.fecha_compra || null, 
            valor_adquisicion: formData.valor_adquisicion || null,
            numero_serie: formData.numero_serie,
            // --- ¡ENVIAMOS LOS NUEVOS CAMPOS! ---
            metodo_adquisicion: formData.metodo_adquisicion,
            tipo_documento: formData.tipo_documento,
            numero_documento: formData.numero_documento,
        };

        try {
            const response = await fetch(`${API_URL}activos/${activo.id}/`, {
                method: 'PUT', 
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Token ${token}`,
                },
                body: JSON.stringify(dataToSend),
            });

            if (response.ok) {
                setMessage('✅ Activo actualizado con éxito!');
                setIsEditing(false); 
                onUpdateSuccess(); 
            } else {
                const errorData = await response.json();
                setMessage(`❌ Error: ${JSON.stringify(errorData)}`);
            }
        } catch (error) {
            setMessage('Error de conexión.');
        }
    };
    
    const renderField = (name, label, type = 'text', options = []) => {
        const isSelect = options.length > 0;
        const isDisabled = !isEditing;
        let value = formData[name] || '';
        return (
            <div className="form-group">
                <label>{label}</label>
                {isSelect ? (
                    <select name={name} value={value} onChange={handleChange} disabled={isDisabled}>
                         <option value="">{isDisabled ? activo.categoria_nombre : '-- Seleccionar --'}</option> 
                        {options.map(opt => (<option key={opt.id} value={opt.id}>{opt.nombre || opt.value}</option>))}
                    </select>
                ) : type === 'textarea' ? (
                    <textarea name={name} value={value} onChange={handleChange} disabled={isDisabled} />
                ) : (
                    <input type={type} name={name} value={value} onChange={handleChange} disabled={isDisabled} readOnly={name === 'codigo_insivumeh'} />
                )}
            </div>
        );
    };

    const UltimoMovimientoInfo = () => {
        const movimiento = activo.ultimo_movimiento; 
        if (!movimiento) return null; 
        let titulo = 'Último Movimiento', color = '#6c757d';
        if (movimiento.accion === 'BAJA') { titulo = 'Detalles de Baja'; color = '#dc3545'; }
        else if (movimiento.accion === 'ASIGNACIÓN') { titulo = 'Detalles de Asignación'; color = '#0b2e4f'; }
        else if (movimiento.accion === 'REPARACION') { titulo = 'Detalles Mantenimiento'; color = '#ffc107'; }
        else if (movimiento.accion === 'CREACIÓN') { titulo = 'Registro Inicial'; color = '#007bff'; }

        return (
            <div className="history-info-box" style={{ borderColor: color }}>
                <h4><FaHistory /> {titulo}</h4>
                <p><strong>Fecha:</strong> {formatFecha(movimiento.fecha)}</p>
                <p><strong>Detalles:</strong> {movimiento.detalles || 'N/A'}</p>
                <hr style={{margin: '10px 0'}} />
                <p style={{fontSize: '12px', color: '#555', margin: 0}}><strong>Registrado en DB:</strong> {formatFecha(activo.created_at)}</p>
                <p style={{fontSize: '12px', color: '#555', margin: 0}}><strong>Última Act.:</strong> {formatFecha(activo.updated_at)}</p>
            </div>
        );
    };

    return (
        <div className="modal-backdrop">
            <div className="modal-content">
                <h2>{isEditing ? 'Editar Activo' : 'Detalles'}</h2>
                <p>Código: **{activo.codigo_insivumeh}**</p>
                <hr />

                {message && <div className={`message ${message.startsWith('✅') ? 'success' : 'error'}`}>{message}</div>}

                {loading ? <div className="loading-message">Cargando...</div> : (
                    <form onSubmit={handleSubmit} className="activo-form" key={isEditing ? 'editing' : 'viewing'}>
                        
                        {!isEditing && <UltimoMovimientoInfo />}

                        {activo.estado_asignacion === 'Asignado' && (
                            <div className="form-group">
                                <label>Asignado Actualmente A:</label>
                                <input type="text" value={activo.asignado_a || 'Cargando...'} disabled />
                            </div>
                        )}
                        
                        {renderField('descripcion', 'Descripción', 'textarea')}
                        {renderField('marca', 'Marca')}
                        {renderField('modelo', 'Modelo')}
                        {renderField('categoria', 'Categoría', 'select', categorias)}
                        {renderField('estado', 'Estado Físico', 'select', [
                             {id: 'OPERATIVO', nombre: 'OPERATIVO'},
                             {id: 'REPARACION', nombre: 'EN REPARACIÓN'},
                             {id: 'BAJA', nombre: 'DADO DE BAJA'},
                        ])}
                        
                        {/* --- ¡SECCIÓN DE ADQUISICIÓN AGREGADA! --- */}
                        <hr style={{margin: '10px 0', border: '0', borderTop: '1px solid #eee'}} />
                        <h4 style={{margin: '0 0 15px 0', color: '#0b2e4f'}}>Datos de Adquisición</h4>
                        
                        <div className="form-group-row">
                            <div className="form-group">
                                <label>Método</label>
                                <select name="metodo_adquisicion" value={formData.metodo_adquisicion} onChange={handleChange} disabled={!isEditing}>
                                    <option value="COMPRA">Compra</option>
                                    <option value="DONACION">Donación</option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label>Tipo Documento</label>
                                <select name="tipo_documento" value={formData.tipo_documento} onChange={handleChange} disabled={!isEditing}>
                                    <option value="FACTURA">Factura</option>
                                    <option value="ACTA">Acta</option>
                                    <option value="OFICIO">Oficio</option>
                                    <option value="OTRO">Otro</option>
                                </select>
                            </div>
                        </div>
                        
                        <div className="form-group-row">
                             {renderField('numero_documento', 'No. Documento')}
                             {renderField('valor_adquisicion', 'Valor (Q)', 'number')}
                        </div>
                        
                        {renderField('fecha_compra', 'Fecha de Compra', 'date')}
                        <div className="form-group">{renderField('numero_serie', 'Número de Serie')}</div>
                        
                        <div className="form-actions" style={{ marginTop: '30px', justifyContent: 'space-between' }}>
                            <div>
                                {isEditing ? (
                                    <button type="submit" className="btn-save"><FaSave /> Guardar Cambios</button>
                                ) : (
                                    null 
                                )}
                            </div>
                            
                            <button type="button" className="btn-cancel" onClick={onClose}>
                                <FaTimes /> {isEditing ? 'Descartar' : 'Cerrar'}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export default ActivoDetailModal;