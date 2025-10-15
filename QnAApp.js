// src/components/QnAApp.js

import React, { useState } from 'react';
import axios from 'axios';

function QnAApp({ authToken, apiBaseUrl }) {
    const username = authToken; // The token is the user ID in our setup

    // --- State for File Upload ---
    const [file, setFile] = useState(null);
    const [uploadMessage, setUploadMessage] = useState('');
    const [uploadError, setUploadError] = useState('');

    // --- State for Chat ---
    const [question, setQuestion] = useState('');
    const [response, setResponse] = useState(null);
    const [chatError, setChatError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // --- Handlers ---

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
        setUploadMessage('');
        setUploadError('');
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!file) {
            setUploadError('Please select a file first.');
            return;
        }

        setUploadMessage('Processing...');
        setUploadError('');

        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await axios.post(`${apiBaseUrl}/upload`, formData, {
                headers: { 
                    'Content-Type': 'multipart/form-data',
                    // CRITICAL: Pass the token for authentication
                    'Authorization': `Bearer ${authToken}` 
                }
            });

            setUploadMessage(`Success! ${response.data.message} Chunks indexed: ${response.data.chunks_count || 'N/A'}`);
            setFile(null); 
            // Reset file input display (if needed, though setting file=null should suffice)
            if (e.target.querySelector('input[type="file"]')) {
                 e.target.querySelector('input[type="file"]').value = '';
            }
        } catch (error) {
            const errorMessage = error.response?.data?.detail || 'File upload and indexing failed.';
            setUploadError(errorMessage);
            console.error('Upload Error:', error);
        }
    };

    const handleChat = async (e) => {
        e.preventDefault();
        if (!question.trim()) return;

        setResponse(null);
        setChatError('');
        setIsLoading(true);

        try {
            const result = await axios.post(`${apiBaseUrl}/chat`, 
                { question: question }, 
                {
                    headers: {
                        'Content-Type': 'application/json',
                        // CRITICAL: Pass the token for authentication
                        'Authorization': `Bearer ${authToken}` 
                    }
                }
            );

            setResponse(result.data);
            setChatError('');
        } catch (error) {
            const errorMessage = error.response?.data?.detail || 'An error occurred during the chat request.';
            
            // Specifically handle the 401 Unauthorized error
            if (error.response && error.response.status === 401) {
                setChatError("401 Unauthorized: Your user session is invalid. Did you restart the server? Please log out and re-register/re-login.");
            } else {
                setChatError(errorMessage);
            }
            console.error('Chat Error:', error);
        } finally {
            setIsLoading(false);
        }
    };

    // --- Component JSX ---

    const style = {
        container: { maxWidth: '800px', margin: '40px auto', padding: '20px', border: '1px solid #ddd', borderRadius: '8px', boxShadow: '0 4px 10px rgba(0,0,0,0.05)' },
        section: { marginBottom: '30px', padding: '15px', border: '1px solid #f0f0f0', borderRadius: '6px' },
        input: { padding: '10px', width: '70%', marginRight: '10px', borderRadius: '4px', border: '1px solid #ccc' },
        button: { padding: '10px 15px', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' },
        uploadButton: { backgroundColor: '#007bff', color: 'white' },
        chatButton: { backgroundColor: '#28a745', color: 'white' },
        message: (type) => ({ 
            padding: '10px', 
            borderRadius: '4px', 
            marginTop: '15px', 
            backgroundColor: type === 'success' ? '#d4edda' : '#f8d7da', 
            color: type === 'success' ? '#155724' : '#721c24' 
        }),
        responseBox: { marginTop: '20px', padding: '15px', border: '1px solid #007bff', borderRadius: '5px', backgroundColor: '#e6f7ff', textAlign: 'left' }
    };

    return (
        <div style={style.container}>
            <h2 style={{ textAlign: 'center' }}>Welcome, {username}!</h2>
            <p style={{ textAlign: 'center', color: '#555' }}>Start by uploading a document.</p>

            <hr style={{ margin: '30px 0' }} />

            {/* --- 1. File Upload Section --- */}
            <div style={style.section}>
                <h3>1. Upload Document (PDF or Image)</h3>
                <form onSubmit={handleUpload} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <input 
                        type="file" 
                        onChange={handleFileChange} 
                        required 
                    />
                    <button 
                        type="submit" 
                        style={{ ...style.button, ...style.uploadButton }} 
                        disabled={!file}
                    >
                        Upload & Index
                    </button>
                </form>

                {uploadMessage && <div style={style.message('success')}>{uploadMessage}</div>}
                {uploadError && <div style={style.message('error')}>{uploadError}</div>}
            </div>

            <hr style={{ margin: '30px 0' }} />

            {/* --- 2. Chat Interface Section --- */}
            <div style={style.section}>
                <h3>2. Ask a Question</h3>
                <form onSubmit={handleChat}>
                    <div style={{ display: 'flex' }}>
                        <input 
                            type="text" 
                            value={question} 
                            onChange={(e) => setQuestion(e.target.value)} 
                            placeholder="Ask a question about the documents or general knowledge..."
                            style={style.input}
                            disabled={isLoading}
                            required
                        />
                        <button 
                            type="submit" 
                            style={{ ...style.button, ...style.chatButton, width: 'calc(30% - 10px)' }}
                            disabled={isLoading}
                        >
                            {isLoading ? 'Loading...' : 'Ask RAG'}
                        </button>
                    </div>
                </form>

                {chatError && <div style={style.message('error')}>{chatError}</div>}

                {response && (
                    <div style={style.responseBox}>
                        <strong>Answer:</strong>
                        <p>{response.answer}</p>
                        <small>
                            Source: {response.citation}
                        </small>
                    </div>
                )}
            </div>
        </div>
    );
}

export default QnAApp;