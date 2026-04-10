import React, { useState, useRef, useEffect } from 'react'
import './Header.css'
import { Link, useNavigate } from 'react-router-dom'
import { HiSearch } from "react-icons/hi";
import { IoChatbubbleEllipsesOutline, IoClose, IoSend } from "react-icons/io5";

const GEMINI_API_KEY = process.env.REACT_APP_GEMINI_API_KEY;
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`;

const Header = (props) => {
    const navigate = useNavigate();
    const userName = localStorage.getItem('userName') || 'U';
    const uFirst = userName.at(0).toUpperCase();

    const [showOver, setShowOver] = useState(false);
    const [showChat, setShowChat] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'bot', text: 'Hi! I\'m your campus marketplace assistant. Ask me anything about buying, selling, or navigating the platform 🎓' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);

    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    useEffect(() => {
        if (showChat && inputRef.current) {
            inputRef.current.focus();
        }
    }, [showChat]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('userId');
        navigate("/login");
    }

    const sendMessage = async () => {
        const trimmed = input.trim();
        if (!trimmed || loading) return;

        const userMsg = { role: 'user', text: trimmed };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        // Build conversation history for context
        const history = messages
            .filter(m => m.role !== 'error')
            .map(m => ({
                role: m.role === 'user' ? 'user' : 'model',
                parts: [{ text: m.text }]
            }));

        try {
            const response = await fetch(GEMINI_API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    system_instruction: {
                        parts: [{
                            text: `You are a helpful assistant for a college marketplace platform (like OLX but for students). 
                            Help users with: finding/listing products, negotiating prices, platform usage tips, college-related buying/selling advice.
                            Keep responses concise and friendly. Use emojis occasionally. 
                            If asked about unrelated topics, gently redirect to marketplace topics.`
                        }]
                    },
                    contents: [
                        ...history,
                        { role: 'user', parts: [{ text: trimmed }] }
                    ],
                    generationConfig: {
                        maxOutputTokens: 400,
                        temperature: 0.7,
                    }
                })
            });

            if (!response.ok) {
                const err = await response.json();
                throw new Error(err?.error?.message || 'API error');
            }

            const data = await response.json();
            const botText = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Sorry, I couldn\'t get a response.';
            setMessages(prev => [...prev, { role: 'bot', text: botText }]);
        } catch (err) {
            setMessages(prev => [...prev, {
                role: 'error',
                text: `⚠️ ${err.message === 'Failed to fetch' ? 'Network error. Check your API key or connection.' : err.message}`
            }]);
        } finally {
            setLoading(false);
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    };

    return (
        <div className='header-container d-flex justify-content-between'>
            <div className="header">
                <Link to="/" className="links edu-nsw-act-cursive-1">Home</Link>
                <input
                    type="text"
                    className='search'
                    value={props && props.search}
                    onChange={(e) => props.handlesearch && props.handlesearch(e.target.value)}
                />
                <button className='search-btn' onClick={() => props.handleClick && props.handleClick()}>
                    <HiSearch />
                </button>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>

                {/* ── AI Chat Button ── */}
                <div style={{ position: 'relative' }}>
                    <button
                        onClick={() => { setShowChat(!showChat); setShowOver(false); }}
                        title="AI Assistant"
                        style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            width: '40px', height: '40px', borderRadius: '50%',
                            background: showChat ? '#001333' : 'linear-gradient(135deg, #4285f4, #0f9d58)',
                            border: 'none', cursor: 'pointer', color: 'white',
                            fontSize: '18px', boxShadow: '0 2px 8px rgba(66,133,244,0.4)',
                            transition: 'all 0.2s ease',
                            flexShrink: 0,
                        }}
                    >
                        {showChat ? <IoClose /> : <IoChatbubbleEllipsesOutline />}
                    </button>

                    {/* ── Chatbot Panel ── */}
                    {showChat && (
                        <div style={{
                            position: 'absolute', top: '50px', right: '0',
                            width: '340px', height: '460px',
                            background: '#ffffff',
                            borderRadius: '16px',
                            boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
                            display: 'flex', flexDirection: 'column',
                            overflow: 'hidden',
                            zIndex: 100,
                            border: '1px solid #e8eaed',
                            animation: 'chatSlideIn 0.2s ease',
                        }}>
                            {/* Header */}
                            <div style={{
                                background: 'linear-gradient(135deg, #4285f4, #0f9d58)',
                                padding: '14px 16px',
                                display: 'flex', alignItems: 'center', gap: '10px',
                                flexShrink: 0,
                            }}>
                                <div style={{
                                    width: '32px', height: '32px', borderRadius: '50%',
                                    background: 'rgba(255,255,255,0.2)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontSize: '16px'
                                }}>✦</div>
                                <div>
                                    <div style={{ color: '#fff', fontWeight: '600', fontSize: '14px', lineHeight: 1.2 }}>
                                        Campus AI Assistant
                                    </div>
                                    <div style={{ color: 'rgba(255,255,255,0.8)', fontSize: '11px' }}>
                                        Powered by Gemini
                                    </div>
                                </div>
                                <button
                                    onClick={() => setShowChat(false)}
                                    style={{
                                        marginLeft: 'auto', background: 'none', border: 'none',
                                        color: 'rgba(255,255,255,0.8)', cursor: 'pointer',
                                        fontSize: '18px', display: 'flex', alignItems: 'center',
                                        padding: '2px',
                                    }}
                                ><IoClose /></button>
                            </div>

                            {/* Messages */}
                            <div style={{
                                flex: 1, overflowY: 'auto', padding: '12px',
                                display: 'flex', flexDirection: 'column', gap: '8px',
                                background: '#f8f9fa',
                            }}>
                                {messages.map((msg, i) => (
                                    <div key={i} style={{
                                        display: 'flex',
                                        justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start',
                                    }}>
                                        <div style={{
                                            maxWidth: '82%',
                                            padding: '9px 13px',
                                            borderRadius: msg.role === 'user'
                                                ? '16px 16px 4px 16px'
                                                : '16px 16px 16px 4px',
                                            background: msg.role === 'user'
                                                ? '#001333'
                                                : msg.role === 'error'
                                                    ? '#fff3cd'
                                                    : '#ffffff',
                                            color: msg.role === 'user' ? '#fff' : '#333',
                                            fontSize: '13px',
                                            lineHeight: '1.5',
                                            boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                                            whiteSpace: 'pre-wrap',
                                            wordBreak: 'break-word',
                                        }}>
                                            {msg.text}
                                        </div>
                                    </div>
                                ))}

                                {loading && (
                                    <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                                        <div style={{
                                            padding: '10px 14px', borderRadius: '16px 16px 16px 4px',
                                            background: '#ffffff', boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
                                            display: 'flex', gap: '4px', alignItems: 'center',
                                        }}>
                                            {[0, 1, 2].map(i => (
                                                <div key={i} style={{
                                                    width: '7px', height: '7px', borderRadius: '50%',
                                                    background: '#4285f4',
                                                    animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite`,
                                                }} />
                                            ))}
                                        </div>
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            {/* Input */}
                            <div style={{
                                padding: '10px 12px',
                                background: '#fff',
                                borderTop: '1px solid #e8eaed',
                                display: 'flex', gap: '8px', alignItems: 'flex-end',
                                flexShrink: 0,
                            }}>
                                <textarea
                                    ref={inputRef}
                                    value={input}
                                    onChange={e => setInput(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    placeholder="Ask about the marketplace..."
                                    rows={1}
                                    style={{
                                        flex: 1, border: '1px solid #e0e0e0',
                                        borderRadius: '20px', padding: '8px 14px',
                                        fontSize: '13px', outline: 'none',
                                        resize: 'none', fontFamily: 'inherit',
                                        lineHeight: '1.4',
                                        maxHeight: '80px', overflowY: 'auto',
                                        background: '#f8f9fa',
                                        transition: 'border-color 0.2s',
                                    }}
                                    onFocus={e => e.target.style.borderColor = '#4285f4'}
                                    onBlur={e => e.target.style.borderColor = '#e0e0e0'}
                                />
                                <button
                                    onClick={sendMessage}
                                    disabled={loading || !input.trim()}
                                    style={{
                                        width: '36px', height: '36px', borderRadius: '50%',
                                        background: loading || !input.trim()
                                            ? '#ccc'
                                            : 'linear-gradient(135deg, #4285f4, #0f9d58)',
                                        border: 'none', cursor: loading || !input.trim() ? 'default' : 'pointer',
                                        color: 'white', display: 'flex',
                                        alignItems: 'center', justifyContent: 'center',
                                        fontSize: '16px', flexShrink: 0,
                                        transition: 'all 0.2s',
                                    }}
                                ><IoSend /></button>
                            </div>
                        </div>
                    )}
                </div>

                {/* ── User Avatar ── */}
                <div style={{ position: 'relative' }}>
                    <div
                        onClick={() => { setShowOver(!showOver); setShowChat(false); }}
                        className="jersey-10-regular"
                        style={{
                            display: 'flex', justifyContent: 'center', alignItems: 'center',
                            backgroundColor: '#001333', width: '40px', height: '40px',
                            borderRadius: '50%', color: '#e4e4e4', fontWeight: 'bold',
                            cursor: 'pointer', fontSize: '30px',
                        }}
                    >{uFirst}</div>

                    {showOver && (
                        <div className="dp" style={{
                            minHeight: '100px', backgroundColor: '#f2f2f2d2',
                            position: 'absolute', top: '50px', right: '0',
                            zIndex: 2, borderRadius: '5px',
                        }}>
                            <div>{!!localStorage.getItem('token') && <Link to="/liked-product"><button className='logout-btn'>LIKED</button></Link>}</div>
                            <div>{!!localStorage.getItem('token') && <Link to="/my-products"><button className='logout-btn'>MY PRODUCTS</button></Link>}</div>
                            <div>{!localStorage.getItem('token')
                                ? <div className="links2"><Link className='login-link' to="/login">Login</Link></div>
                                : <button onClick={handleLogout} className='logout-btn'>LOGOUT</button>}
                            </div>
                            <div>{!!localStorage.getItem('token') && <Link to="/add-product"><button className='logout-btn'>ADD PRODUCT</button></Link>}</div>
                        </div>
                    )}
                </div>
            </div>

            {/* Animations */}
            <style>{`
                @keyframes chatSlideIn {
                    from { opacity: 0; transform: translateY(-10px) scale(0.97); }
                    to   { opacity: 1; transform: translateY(0)   scale(1); }
                }
                @keyframes bounce {
                    0%, 80%, 100% { transform: scale(0.6); opacity: 0.5; }
                    40%           { transform: scale(1);   opacity: 1; }
                }
            `}</style>
        </div>
    );
}

export default Header;
