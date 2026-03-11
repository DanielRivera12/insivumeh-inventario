// src/components/Login.jsx (Versión CORREGIDA)

import React, { useState } from 'react';
// --- ¡ERROR 1 ARREGLADO! ---
// Faltaba importar FaInfoCircle
import { FaUser, FaLock, FaInfoCircle } from 'react-icons/fa'; 
import './Login.css';

const Login = ({ onLoginSuccess }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [showForgotMessage, setShowForgotMessage] = useState(false);

    const handleSubmit = async (e) => {
        // ... (Tu función handleSubmit, sin cambios) ...
        e.preventDefault();
        setError('');
        const loginData = { username, password };
        try {
            const response = await fetch('http://127.0.0.1:8000/api-auth/token/login/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(loginData),
            });
            const data = await response.json();
            if (!response.ok) {
                setError('Credenciales incorrectas o error de conexión.');
                return;
            }
            localStorage.setItem('authToken', data.auth_token);
            onLoginSuccess();
        } catch (err) {
            setError('No se pudo conectar al servidor.');
        }
    };

    // --- ¡ERROR 2 ARREGLADO! ---
    // Faltaba esta función
    const handleShowForgotMessage = (e) => {
        e.preventDefault(); // Evita el salto de página
        setShowForgotMessage(true); // Muestra el pop-up
    };

    return (
        <div className="login-wrapper"> 
            <div className="login-container"> 
                
                <div className="login-left-panel">
                    
                    {showForgotMessage && (
                        <div className="forgot-message-overlay">
                            <div className="forgot-message-box">
                                <h4><FaInfoCircle /> Contactar al Administrador</h4>
                                <p>Para recuperar tu contraseña, por favor contacta al administrador del sistema.</p>
                                <button 
                                    type="button" 
                                    className="login-button-ok" 
                                    onClick={() => setShowForgotMessage(false)} 
                                >
                                    Entendido
                                </button>
                            </div>
                        </div>
                    )}
                    
                    <div className="login-logo-small">
                        <img src="/images/gobierno.png" alt="Logo" />
                    </div>
                    
                    <h1 className="login-title">INICIAR SESIÓN</h1>
                    
                    <form onSubmit={handleSubmit} className="login-form">
                        {error && <p className="login-error-message">{error}</p>}

                        <div className="form-field">
                            <label htmlFor="username">USUARIO</label>
                            <input
                                type="text"
                                id="username"
                                placeholder="Ingresa tu usuario"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                            />
                        </div>
                        
                        <div className="form-field">
                            <label htmlFor="password">CONTRASEÑA</label>
                            <input
                                type="password"
                                id="password"
                                placeholder="********"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                            {/* --- ¡ERROR 3 ARREGLADO! --- */}
                            {/* Faltaba el onClick */}
                            <a 
                                href="#" 
                                className="forgot-password"
                                onClick={handleShowForgotMessage} 
                            >
                                Olvidé mi contraseña
                            </a>
                        </div>
                        
                        <button type="submit" className="login-button">INGRESAR</button>
                    </form>
                </div>

                {/* Panel Derecho (sin cambios) */}
                <div className="login-right-panel">
                    <div className="right-panel-content">
                        <div className="right-panel-circle">
                            <img 
                                src="/images/insivumeh_logo.png" 
                                alt="INSIVUMEH Logo" 
                                className="insivumeh-right-logo" 
                            />
                        </div>
                        <h2 className="company-name">INSIVUMEH</h2>
                    </div>
                </div>

            </div>
            <p className="designer-tag">hecho por <a href="https://github.com/DanielRivera12" target="_blank" rel="noopener noreferrer">Daniel Rivera</a>
            &nbsp;/&nbsp;
                <a href="https://altiplano.uvg.edu.gt/" target="_blank" rel="noopener noreferrer">UVG-Altiplano</a></p>
        </div>
    );
};

export default Login;