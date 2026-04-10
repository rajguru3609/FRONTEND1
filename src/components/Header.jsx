import React from 'react'
import './Header.css'
import { Link, useNavigate } from 'react-router-dom'
import { HiSearch } from "react-icons/hi";
import { IoChatbubbleEllipsesOutline, IoClose, IoSend } from "react-icons/io5";
import { useState, useRef, useEffect } from 'react';

const GROQ_API_KEY = process.env.REACT_APP_GROQ_API_KEY;
const GROQ_API_URL = 'https://api.groq.com/openai/v1/chat/completions';

const Header = (props) => {
  const navigate = useNavigate();
  const uFirst = localStorage.getItem('userName').at(0).toUpperCase();
  const [showOver, setShowOver] = useState(false);

  // --- Chatbot state ---
  const [showChat, setShowChat] = useState(false);
  const [messages, setMessages] = useState([
    { role: 'bot', text: "Hi! I'm your campus marketplace assistant 🎓 Ask me anything!" }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  // --- Product context for chatbot ---
  const [productContext, setProductContext] = useState('');

  useEffect(() => {
    if (!showChat || productContext) return; // fetch once, only when chat opens
    fetch(`${process.env.REACT_APP_API_URL}/get-products`)                   // adjust to your actual endpoint
      .then(r => r.json())
      .then(data => {
        const products = Array.isArray(data) ? data : data.products ?? [];
        const summary = products.slice(0, 80).map(p =>   // cap at 80 to stay within token budget
          `- ${p.name} | ₹${p.price} | ${p.category ?? 'misc'} | ${p.description?.slice(0, 60) ?? ''}`
        ).join('\n');
        setProductContext(summary);
      })
      .catch(() => { }); // silently fail — chatbot still works without context
  }, [showChat]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    setMessages(prev => [...prev, { role: 'user', text: trimmed }]);
    setInput('');
    setLoading(true);

    const history = messages
      .filter(m => m.role !== 'error')
      .map(m => ({
        role: m.role === 'user' ? 'user' : 'assistant',  // ✅
        content: m.text                                    // ✅
      }));

    try {
      const res = await fetch(GROQ_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${GROQ_API_KEY}`
        },
        body: JSON.stringify({
          model: 'groq/compound-mini',  // or any model from Groq's list
          messages: [
            {
              role: 'system',
              content: `You are a helpful assistant for a college campus marketplace.
Answer questions about product availability, pricing, and categories based on the listings below.
If an item isn't listed, say you don't see it currently available.

Current listings:
${productContext || '(listings loading…)'}`,
            },
            ...history,
            { role: 'user', content: trimmed }   // ✅ not parts: [{text}]
          ],
          max_tokens: 400,
          temperature: 0.7
        })
      });
      if (!res.ok) throw new Error((await res.json())?.error?.message || 'API error');
      const data = await res.json();
      const botText = data?.choices?.[0]?.message?.content || "Sorry, I couldn't respond.";
      setMessages(prev => [...prev, { role: 'bot', text: botText }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'error', text: `⚠️ ${err.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    navigate("/login");
  }

  return (
    <div className='header-container d-flex justify-content-between'>
      <div className="header">
        <Link to="/" className="links edu-nsw-act-cursive-1">Home</Link>

        <input type="text" className='search' value={props && props.search} onChange={(e) => props.handlesearch && props.handlesearch(e.target.value)}></input>
        <button className='search-btn' onClick={() => props.handleClick && props.handleClick()}><HiSearch /></button>

        {/* ── AI Chat Button (added after search bar) ── */}
        <div style={{ position: 'relative', display: 'inline-block', marginLeft: '10px' }}>
          <button
            onClick={() => setShowChat(!showChat)}
            title="AI Assistant"
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              width: '36px', height: '36px', borderRadius: '50%',
              background: 'linear-gradient(135deg, #4285f4, #0f9d58)',
              border: 'none', cursor: 'pointer', color: 'white',
              fontSize: '17px', verticalAlign: 'middle',
              boxShadow: '0 2px 6px rgba(66,133,244,0.4)',
            }}
          >
            {showChat ? <IoClose /> : <IoChatbubbleEllipsesOutline />}
          </button>

          {showChat && (
            <div style={{
              position: 'absolute', top: '46px', left: '0',
              width: '320px', height: '420px',
              background: '#fff', borderRadius: '14px',
              boxShadow: '0 8px 28px rgba(0,0,0,0.16)',
              display: 'flex', flexDirection: 'column',
              overflow: 'hidden', zIndex: 100,
              border: '1px solid #e8eaed',
              animation: 'chatSlideIn 0.18s ease',
            }}>
              {/* Chat header */}
              <div style={{
                background: 'linear-gradient(135deg, #4285f4, #0f9d58)',
                padding: '12px 14px', display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0
              }}>
                <span style={{ fontSize: '16px' }}>✦</span>
                <div>
                  <div style={{ color: '#fff', fontWeight: '600', fontSize: '13px' }}>Campus AI Assistant</div>
                  <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: '10px' }}>Powered by Gemini</div>
                </div>
                <button onClick={() => setShowChat(false)} style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: '17px', display: 'flex' }}>
                  <IoClose />
                </button>
              </div>

              {/* Messages */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '10px', display: 'flex', flexDirection: 'column', gap: '7px', background: '#f8f9fa' }}>
                {messages.map((msg, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: msg.role === 'user' ? 'flex-end' : 'flex-start' }}>
                    <div style={{
                      maxWidth: '82%', padding: '8px 12px',
                      borderRadius: msg.role === 'user' ? '14px 14px 3px 14px' : '14px 14px 14px 3px',
                      background: msg.role === 'user' ? '#001333' : msg.role === 'error' ? '#fff3cd' : '#fff',
                      color: msg.role === 'user' ? '#fff' : '#333',
                      fontSize: '12.5px', lineHeight: '1.5',
                      boxShadow: '0 1px 3px rgba(0,0,0,0.07)',
                      whiteSpace: 'pre-wrap', wordBreak: 'break-word'
                    }}>{msg.text}</div>
                  </div>
                ))}
                {loading && (
                  <div style={{ display: 'flex' }}>
                    <div style={{ padding: '10px 14px', borderRadius: '14px', background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.07)', display: 'flex', gap: '4px', alignItems: 'center' }}>
                      {[0, 1, 2].map(i => (
                        <div key={i} style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#4285f4', animation: `bounce 1.2s ease-in-out ${i * 0.2}s infinite` }} />
                      ))}
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Input */}
              <div style={{ padding: '8px 10px', background: '#fff', borderTop: '1px solid #e8eaed', display: 'flex', gap: '7px', alignItems: 'center', flexShrink: 0 }}>
                <input
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') sendMessage(); }}
                  placeholder="Ask something..."
                  style={{
                    flex: 1, border: '1px solid #e0e0e0', borderRadius: '20px',
                    padding: '7px 13px', fontSize: '12.5px', outline: 'none',
                    fontFamily: 'inherit', background: '#f8f9fa'
                  }}
                />
                <button
                  onClick={sendMessage}
                  disabled={loading || !input.trim()}
                  style={{
                    width: '32px', height: '32px', borderRadius: '50%', flexShrink: 0,
                    background: loading || !input.trim() ? '#ccc' : 'linear-gradient(135deg, #4285f4, #0f9d58)',
                    border: 'none', cursor: loading || !input.trim() ? 'default' : 'pointer',
                    color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px'
                  }}
                ><IoSend /></button>
              </div>
            </div>
          )}
        </div>
        {/* ── End AI Chat ── */}

      </div>
      <div>

        <div onClick={() => setShowOver(!showOver)} className="jersey-10-regular" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', backgroundColor: '#001333', width: '40px', height: '40px', borderRadius: '50%', color: '#e4e4e4', fontWeight: 'bold', cursor: 'pointer', fontSize: '30px' }}>{uFirst}</div>

        {showOver && <div className="dp" style={{ minHeight: '100px', backgroundColor: '#f2f2f2d2', position: 'absolute', top: '0', right: '0', marginTop: '50px', zIndex: '2', borderRadius: '5px' }}>
          <div>{!!localStorage.getItem('token') && <Link to="/liked-product"><button className='logout-btn'>LIKED</button></Link>}</div>
          <div>{!!localStorage.getItem('token') && <Link to="/my-products"><button className='logout-btn'>MY PRODUCTS</button></Link>}</div>
          <div>{!localStorage.getItem('token') ? <div className="links2"><Link className='login-link' to="/login">Login</Link></div> : <button onClick={handleLogout} className='logout-btn'>LOGOUT</button>}</div>
          <div>{!!localStorage.getItem('token') && <Link to="/add-product"><button className='logout-btn'>ADD PRODUCT</button></Link>}</div>

        </div>}
      </div>

      <style>{`
        @keyframes chatSlideIn {
          from { opacity: 0; transform: translateY(-8px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes bounce {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.5; }
          40%           { transform: scale(1);   opacity: 1; }
        }
      `}</style>
    </div>
  )
}

export default Header
