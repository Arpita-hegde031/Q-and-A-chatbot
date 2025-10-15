// src/App.js
import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import QnAApp from './components/QnAApp';

const API_BASE_URL = 'http://127.0.0.1:8000';

function App() {
    // Stores the authentication token (username)
    const [authToken, setAuthToken] = useState(null); 
    // Stores the current username
    const [currentUser, setCurrentUser] = useState(null); 

    useEffect(() => {
        // Check local storage for an existing token on mount
        const token = localStorage.getItem('authToken');
        if (token) {
            setAuthToken(token);
            setCurrentUser(token); 
        }
    }, []);

    const handleLogin = (token) => {
        setAuthToken(token);
        setCurrentUser(token);
        localStorage.setItem('authToken', token);
    };

    const handleLogout = () => {
        setAuthToken(null);
        setCurrentUser(null);
        localStorage.removeItem('authToken');
    };

    if (!authToken) {
        return (
            <div className="App-container" style={{ textAlign: 'center' }}>
                <h1 style={{ color: '#333' }}>Mini AI Q&A Web App</h1>
                <Login onLogin={handleLogin} />
            </div>
        );
    }

    return (
        <div className="App-container">
            <div style={{ padding: '10px 20px', backgroundColor: '#f4f4f4', borderBottom: '1px solid #ddd', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h1 style={{ margin: 0, fontSize: '24px' }}>Mini AI Q&A Web App</h1>
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <p style={{ margin: 0 }}>Logged in as: <strong>{currentUser}</strong></p>
                    <button onClick={handleLogout} style={{ padding: '8px 15px', backgroundColor: '#dc3545', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
                        Logout
                    </button>
                </div>
            </div>
            <QnAApp authToken={authToken} apiBaseUrl={API_BASE_URL} /> 
        </div>
    );
}

export default App;