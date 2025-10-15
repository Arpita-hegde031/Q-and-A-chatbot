// src/components/ChatInterface.js

import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';

const API_BASE_URL = 'http://127.0.0.1:8000';

function ChatInterface({ authToken }) {
    const [messages, setMessages] = useState([]); 
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(scrollToBottom, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage = { text: input, sender: 'user' };
        setMessages((prev) => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const response = await axios.post(`${API_BASE_URL}/chat`, { question: input }, {
                headers: { 
                    'Authorization': `Bearer ${authToken}`,
                    'Content-Type': 'application/json' 
                },
            });

            // Extract both answer and citation from the response structure
            const aiMessage = { 
                text: response.data.answer, 
                sender: 'ai',
                citation: response.data.citation 
            };
            setMessages((prev) => [...prev, aiMessage]);
        } catch (error) {
            let errorMessageText = `❌ Error: Could not get an answer. Server issue.`;
            if (error.response && error.response.data && error.response.data.detail) {
                errorMessageText = `❌ Error: ${error.response.data.detail}`;
            }
            const errorMessage = { text: errorMessageText, sender: 'ai' };
            setMessages((prev) => [...prev, errorMessage]);
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div style={{ 
            border: '1px solid #ccc', 
            height: '500px', 
            display: 'flex', 
            flexDirection: 'column', 
            borderRadius: '5px',
            marginTop: '20px'
        }}>
            {/* Message List */}
            <div style={{ flexGrow: 1, overflowY: 'auto', padding: '15px', background: '#f9f9f9' }}>
                {messages.length === 0 && <p style={{ color: 'gray', textAlign: 'center' }}>Ask a question about your uploaded documents...</p>}
                {messages.map((msg, index) => (
                    <div key={index} style={{ 
                        display: 'flex', 
                        justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start', 
                        margin: '8px 0' 
                    }}>
                        <div style={{ 
                            maxWidth: '70%',
                            boxShadow: '0 1px 1px rgba(0,0,0,0.05)',
                            display: 'flex',
                            flexDirection: 'column'
                        }}>
                            <span style={{
                                padding: '10px', 
                                borderRadius: '15px', 
                                borderBottomLeftRadius: msg.sender === 'ai' ? '0' : '15px',
                                borderBottomRightRadius: msg.sender === 'user' ? '0' : '15px',
                                backgroundColor: msg.sender === 'user' ? '#007bff' : '#ffffff', 
                                color: msg.sender === 'user' ? 'white' : 'black',
                                border: msg.sender === 'ai' ? '1px solid #eee' : 'none',
                                wordBreak: 'break-word',
                            }}>
                                {msg.text}
                            </span>
                            {/* Citation Display */}
                            {msg.sender === 'ai' && msg.citation && (
                                <span style={{
                                    fontSize: '0.7em',
                                    color: '#6c757d',
                                    marginTop: '2px',
                                    padding: '5px 8px',
                                    backgroundColor: '#e9ecef',
                                    borderRadius: '0 0 15px 15px',
                                    alignSelf: 'flex-start',
                                }}>
                                    Source: {msg.citation}
                                </span>
                            )}
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div style={{ display: 'flex', justifyContent: 'flex-start', margin: '8px 0' }}>
                        <span style={{ padding: '10px', borderRadius: '15px', backgroundColor: '#ffffff', color: 'gray' }}>
                            ...Thinking...
                        </span>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>
            
            {/* Input Form */}
            <form onSubmit={handleSend} style={{ 
                padding: '15px', 
                borderTop: '1px solid #ccc', 
                display: 'flex', 
                background: '#fff' 
            }}>
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Type your question..."
                    disabled={isLoading}
                    style={{ flexGrow: 1, padding: '10px', marginRight: '10px', borderRadius: '5px', border: '1px solid #ccc' }}
                />
                <button 
                    type="submit" 
                    disabled={isLoading || !input.trim()}
                    style={{ padding: '10px 15px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
                >
                    Send
                </button>
            </form>
        </div>
    );
}
export default ChatInterface;