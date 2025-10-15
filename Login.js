// src/components/Login.js
import React, { useState } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000';

function Login({ onLogin }) {
    // --- View State ---
    const [isLoginView, setIsLoginView] = useState(false); // Default to Register
    const [mainMessage, setMainMessage] = useState("Please register a new account to get started.");
    
    // --- Login State ---
    const [loginUsername, setLoginUsername] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [loginError, setLoginError] = useState('');

    // --- Registration State ---
    const [regUsername, setRegUsername] = useState('');
    const [regPassword, setRegPassword] = useState('');
    const [regError, setRegError] = useState('');

    // --- Login Handler ---
    const handleLoginSubmit = async (e) => {
        e.preventDefault();
        setLoginError('');
        setMainMessage('');
        
        const formData = new URLSearchParams();
        formData.append('username', loginUsername);
        formData.append('password', loginPassword);

        try {
            const response = await axios.post(`${API_BASE_URL}/token`, formData, {
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
            });

            localStorage.setItem('authToken', response.data.access_token);
            onLogin(response.data.access_token);
        } catch (err) {
            if (err.response && err.response.data && err.response.data.detail) {
                 setLoginError(err.response.data.detail);
            } else {
                 setLoginError('Login failed. Ensure backend is running.');
            }
        }
    };

    // --- Registration Handler ---
    const handleRegisterSubmit = async (e) => {
        e.preventDefault();
        setRegError('');
        setMainMessage('');

        try {
            const response = await axios.post(`${API_BASE_URL}/register`, {
                username: regUsername,
                password: regPassword
            }, {
                headers: { 'Content-Type': 'application/json' }
            });

            // On success: switch to login view and pre-fill username
            setMainMessage(`Success! User '${regUsername}' created. Please log in.`);
            setLoginUsername(regUsername);
            setLoginPassword('');
            setIsLoginView(true);

        } catch (err) {
            if (err.response && err.response.data && err.response.data.detail) {
                setRegError(err.response.data.detail);
            } else {
                setRegError('Registration failed. Server error.');
            }
        }
    };

    // --- Component JSX and Styling ---

    const baseStyle = { 
        padding: '30px', 
        border: '1px solid #ccc', 
        borderRadius: '8px', 
        maxWidth: '380px', 
        margin: '50px auto', 
        boxShadow: '0 6px 12px rgba(0,0,0,0.15)' 
    };
    const inputStyle = { padding: '12px', marginBottom: '15px', borderRadius: '5px', border: '1px solid #ddd', width: 'calc(100% - 24px)' };
    const buttonStyle = { padding: '12px', backgroundColor: isLoginView ? '#007bff' : '#28a745', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', fontSize: '16px' };
    const toggleLinkStyle = { color: '#007bff', cursor: 'pointer', textDecoration: 'underline', marginTop: '20px', display: 'block', textAlign: 'center' };
    const messageStyle = { fontWeight: 'bold', marginBottom: '15px' };


    const LoginForm = (
        <div key="login-form">
            <h2>Log In</h2>
            {mainMessage && <p style={{...messageStyle, color: 'green'}}>{mainMessage}</p>}
            {loginError && <p style={{...messageStyle, color: 'red'}}>{loginError}</p>}
            <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column' }}>
                <input 
                    type="text" 
                    placeholder="Username" 
                    value={loginUsername} 
                    onChange={(e) => setLoginUsername(e.target.value)} 
                    required 
                    style={inputStyle}
                />
                <input 
                    type="password" 
                    placeholder="Password" 
                    value={loginPassword} 
                    onChange={(e) => setLoginPassword(e.target.value)} 
                    required 
                    style={inputStyle}
                />
                <button type="submit" style={buttonStyle}>
                    Login
                </button>
            </form>
            <span 
                onClick={() => { setIsLoginView(false); setLoginError(''); setMainMessage('Please register a new account.'); }} 
                style={toggleLinkStyle}
            >
                Don't have an account? Register here.
            </span>
        </div>
    );

    const RegisterForm = (
        <div key="register-form">
            <h2>Register New User</h2>
            {mainMessage && <p style={{...messageStyle, color: 'blue'}}>{mainMessage}</p>}
            {regError && <p style={{...messageStyle, color: 'red'}}>{regError}</p>}
            <form onSubmit={handleRegisterSubmit} style={{ display: 'flex', flexDirection: 'column' }}>
                <input 
                    type="text" 
                    placeholder="New Username" 
                    value={regUsername} 
                    onChange={(e) => setRegUsername(e.target.value)} 
                    required 
                    style={inputStyle}
                />
                <input 
                    type="password" 
                    placeholder="New Password" 
                    value={regPassword} 
                    onChange={(e) => setRegPassword(e.target.value)} 
                    required 
                    style={inputStyle}
                />
                <button type="submit" style={buttonStyle}>
                    Register
                </button>
            </form>
            <span 
                onClick={() => { setIsLoginView(true); setRegError(''); setMainMessage(''); }} 
                style={toggleLinkStyle}
            >
                Already registered? Go to Login.
            </span>
        </div>
    );

    return (
        <div style={baseStyle}>
            {isLoginView ? LoginForm : RegisterForm}
        </div>
    );
}

export default Login;