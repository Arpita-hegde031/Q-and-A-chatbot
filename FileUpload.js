// src/components/FileUpload.js
import React, { useState } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000';

function FileUpload({ authToken }) {
    const [file, setFile] = useState(null);
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleFileChange = (e) => {
        setFile(e.target.files[0]);
        setMessage('');
    };

    const handleUpload = async () => {
        if (!file) {
            setMessage('Please select a file first.');
            return;
        }

        const formData = new FormData();
        formData.append('file', file); // 'file' matches the FastAPI UploadFile parameter

        try {
            setIsLoading(true);
            setMessage(`Uploading and processing document: ${file.name}...`);
            
            const response = await axios.post(`${API_BASE_URL}/upload`, formData, {
                headers: {
                    // Send the token in the Authorization header
                    'Authorization': `Bearer ${authToken}`, 
                    'Content-Type': 'multipart/form-data',
                },
            });
            
            setMessage(`✅ Success: ${response.data.message} - Indexed ${response.data.filename}`);
            setFile(null); // Clear the input
        } catch (error) {
            setMessage(`❌ Error: ${error.response?.data?.detail || 'Upload failed. Check console for details.'}`);
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div style={{ border: '1px solid #ddd', padding: '15px', marginTop: '20px', borderRadius: '5px' }}>
            <h3>1. Document Upload (PDF/Image)</h3>
            <input 
                type="file" 
                accept=".pdf,image/jpeg,image/png" 
                onChange={handleFileChange} 
                disabled={isLoading}
                style={{ marginRight: '10px' }}
            />
            <button onClick={handleUpload} disabled={isLoading || !file} style={{ padding: '8px' }}>
                {isLoading ? 'Processing...' : 'Upload & Index'}
            </button>
            <p style={{ marginTop: '10px', color: message.startsWith('✅') ? 'green' : (message.startsWith('❌') ? 'red' : 'gray') }}>
                {message}
            </p>
        </div>
    );
}
export default FileUpload;