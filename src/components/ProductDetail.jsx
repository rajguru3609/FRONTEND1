import React from 'react'
import { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import Header from './Header';
import io from 'socket.io-client'

let socket;

// ─── Transaction Modal ───────────────────────────────────────────────────────
const TransactionModal = ({ product, onClose, onSuccess }) => {
  const [step, setStep] = useState('confirm'); // 'confirm' | 'payment' | 'success'
  const [payMethod, setPayMethod] = useState('upi');
  const [upiId, setUpiId] = useState('');
  const [cardNo, setCardNo] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleProceedToPayment = () => setStep('payment');

  const handlePay = async () => {
    setError('');
    if (payMethod === 'upi' && !upiId.trim()) {
      setError('Please enter a valid UPI ID.');
      return;
    }
    if (payMethod === 'card') {
      if (cardNo.replace(/\s/g, '').length < 16) { setError('Enter a valid 16-digit card number.'); return; }
      if (!cardExpiry.trim()) { setError('Enter card expiry.'); return; }
      if (cardCvv.length < 3) { setError('Enter valid CVV.'); return; }
    }
    setLoading(true);
    // Simulate API call
    await new Promise(r => setTimeout(r, 1800));
    setLoading(false);

    // POST transaction to backend
    try {
      await axios.post(`${process.env.REACT_APP_API_URL}/create-transaction`, {
        productId: product._id,
        buyerUsername: localStorage.getItem('userName'),
        amount: product.price,
        payMethod,
      });
    } catch (_) {
      // fail silently for now — you can add error handling here
    }
    setStep('success');
    onSuccess();
  };

  const formatCard = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(.{4})/g, '$1 ').trim();
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        {/* Header */}
        <div style={styles.modalHeader}>
          <span style={styles.modalTitle}>
            {step === 'confirm' ? 'Order Summary' : step === 'payment' ? 'Payment' : 'Order Placed!'}
          </span>
          {step !== 'success' && (
            <button onClick={onClose} style={styles.closeBtn}>✕</button>
          )}
        </div>

        {/* STEP 1 — Confirm */}
        {step === 'confirm' && (
          <div>
            <div style={styles.productRow}>
              <img
                src={`${process.env.REACT_APP_API_URL}/` + product.pimage}
                alt={product.pname}
                style={styles.thumbImg}
              />
              <div style={{ flex: 1 }}>
                <p style={styles.productName}>{product.pname}</p>
                <p style={styles.productCat}>{product.category}</p>
                <p style={styles.productPrice}>₹{product.price}/-</p>
              </div>
            </div>
            <div style={styles.divider} />
            <div style={styles.summaryRow}>
              <span style={styles.summaryLabel}>Item total</span>
              <span style={styles.summaryValue}>₹{product.price}</span>
            </div>
            <div style={styles.summaryRow}>
              <span style={styles.summaryLabel}>Platform fee</span>
              <span style={{ ...styles.summaryValue, color: '#22c55e' }}>FREE</span>
            </div>
            <div style={{ ...styles.summaryRow, fontWeight: 600, marginTop: 8 }}>
              <span>Total</span>
              <span>₹{product.price}</span>
            </div>
            <button style={styles.primaryBtn} onClick={handleProceedToPayment}>
              Proceed to Pay ₹{product.price}
            </button>
          </div>
        )}

        {/* STEP 2 — Payment */}
        {step === 'payment' && (
          <div>
            <div style={styles.tabRow}>
              {['upi', 'card', 'cod'].map(m => (
                <button
                  key={m}
                  onClick={() => setPayMethod(m)}
                  style={{ ...styles.tab, ...(payMethod === m ? styles.tabActive : {}) }}
                >
                  {m === 'upi' ? 'UPI' : m === 'card' ? 'Card' : 'Cash on Delivery'}
                </button>
              ))}
            </div>

            {payMethod === 'upi' && (
              <div style={{ marginTop: 16 }}>
                <label style={styles.inputLabel}>UPI ID</label>
                <input
                  value={upiId}
                  onChange={e => setUpiId(e.target.value)}
                  placeholder="yourname@upi"
                  style={styles.input}
                />
              </div>
            )}

            {payMethod === 'card' && (
              <div style={{ marginTop: 16 }}>
                <label style={styles.inputLabel}>Card Number</label>
                <input
                  value={cardNo}
                  onChange={e => setCardNo(formatCard(e.target.value))}
                  placeholder="0000 0000 0000 0000"
                  style={styles.input}
                  maxLength={19}
                />
                <div style={{ display: 'flex', gap: 10, marginTop: 10 }}>
                  <div style={{ flex: 1 }}>
                    <label style={styles.inputLabel}>Expiry (MM/YY)</label>
                    <input
                      value={cardExpiry}
                      onChange={e => setCardExpiry(e.target.value)}
                      placeholder="MM/YY"
                      style={styles.input}
                      maxLength={5}
                    />
                  </div>
                  <div style={{ flex: 1 }}>
                    <label style={styles.inputLabel}>CVV</label>
                    <input
                      value={cardCvv}
                      onChange={e => setCardCvv(e.target.value)}
                      placeholder="•••"
                      type="password"
                      style={styles.input}
                      maxLength={4}
                    />
                  </div>
                </div>
              </div>
            )}

            {payMethod === 'cod' && (
              <p style={{ marginTop: 16, color: '#6b7280', fontSize: 14 }}>
                Pay ₹{product.price} in cash when the seller hands over the item.
              </p>
            )}

            {error && <p style={styles.errorText}>{error}</p>}

            <button
              style={{ ...styles.primaryBtn, marginTop: 20, opacity: loading ? 0.7 : 1 }}
              onClick={handlePay}
              disabled={loading}
            >
              {loading ? 'Processing...' : `Pay ₹${product.price}`}
            </button>
          </div>
        )}

        {/* STEP 3 — Success */}
        {step === 'success' && (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <div style={styles.successIcon}>✓</div>
            <h3 style={{ margin: '16px 0 8px', color: '#111827' }}>Payment Successful!</h3>
            <p style={{ color: '#6b7280', fontSize: 14, marginBottom: 24 }}>
              Your order for <strong>{product.pname}</strong> has been placed. The seller will contact you soon.
            </p>
            <button style={styles.primaryBtn} onClick={onClose}>Done</button>
          </div>
        )}
      </div>
    </div>
  );
};

// ─── Chat with Seller Panel ───────────────────────────────────────────────────
const SellerChat = ({ productId, sellerUsername, buyerUsername, socket }) => {
  const [dmMsg, setDmMsg] = useState('');
  const [dmMsgs, setDmMsgs] = useState([]);

  // Deterministic room key so both sides join the same room
  const roomId = [productId, sellerUsername, buyerUsername].sort().join('__');

  useEffect(() => {
    if (!socket || !sellerUsername) return;

    socket.emit('joinDmRoom', { roomId });

    const handleDm = (data) => {
      setDmMsgs(prev => [...prev, data]);
    };

    socket.on('dmMsg', handleDm);
    return () => socket.off('dmMsg', handleDm);
  }, [socket, sellerUsername, roomId]);

  const handleSendDm = () => {
    if (!dmMsg.trim()) return;
    const data = { roomId, username: buyerUsername, msg: dmMsg, productId };
    socket.emit('sendDmMsg', data);
    setDmMsg('');
  };

  if (!sellerUsername) {
    return (
      <p style={{ color: '#9ca3af', fontSize: 13, padding: '10px 0' }}>
        Click "Show Contact Details" above to unlock the seller chat.
      </p>
    );
  }

  return (
    <div style={styles.dmContainer}>
      <div style={styles.dmHeader}>
        <div style={styles.dmAvatar}>{sellerUsername[0].toUpperCase()}</div>
        <div>
          <p style={{ margin: 0, fontWeight: 600, fontSize: 14 }}>{sellerUsername}</p>
          <p style={{ margin: 0, fontSize: 12, color: '#22c55e' }}>● Online</p>
        </div>
      </div>

      <div style={styles.dmMessages}>
        {dmMsgs.length === 0 && (
          <p style={{ color: '#9ca3af', fontSize: 13, textAlign: 'center', marginTop: 20 }}>
            No messages yet. Say hi!
          </p>
        )}
        {dmMsgs.map((item, idx) => {
          const isMine = item.username === buyerUsername;
          return (
            <div key={idx} style={{ display: 'flex', justifyContent: isMine ? 'flex-end' : 'flex-start', marginBottom: 8 }}>
              <div style={{ ...styles.dmBubble, ...(isMine ? styles.dmBubbleMine : styles.dmBubbleTheirs) }}>
                <p style={{ margin: 0, fontSize: 13 }}>{item.msg}</p>
              </div>
            </div>
          );
        })}
      </div>

      <div style={styles.dmInputRow}>
        <input
          value={dmMsg}
          onChange={e => setDmMsg(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSendDm()}
          placeholder="Message seller..."
          style={{ ...styles.input, flex: 1, margin: 0 }}
        />
        <button onClick={handleSendDm} style={styles.sendBtn}>Send</button>
      </div>
    </div>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────
const ProductDetail = () => {
  const [product, setProduct] = useState({});
  const [user, setUser] = useState({});
  const [msg, setMsg] = useState('');
  const [msgs, setMsgs] = useState([]);
  const [showTransaction, setShowTransaction] = useState(false);
  const [purchased, setPurchased] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const p = useParams();

  const buyerUsername = localStorage.getItem('userName');

  useEffect(() => {
    socket = io(`${process.env.REACT_APP_API_URL}`);
    socket.on('connect', () => console.log('Socket connected'));
  }, []);

  useEffect(() => {
    const handleGetMsg = (data) => {
      const filtered = data.filter((item) => item.productId === p.productId);
      setMsgs(filtered);
    };
    socket.on('getMsg', handleGetMsg);
    return () => socket.off('getMsg', handleGetMsg);
  }, [p.productId]);

  const handleSend = () => {
    const data = { username: buyerUsername, msg, productId: p.productId };
    socket.emit('sendMsg', data);
    setMsg('');
  };

  useEffect(() => {
    axios.get(`${process.env.REACT_APP_API_URL}/get-product/` + p.productId)
      .then(res => { if (res.data.product) setProduct(res.data.product); })
      .catch(() => alert('Server err'));
  }, []);

  const handleContact = (addedBy) => {
    axios.get(`${process.env.REACT_APP_API_URL}/get-user/` + addedBy)
      .then(res => { if (res.data.user) setUser(res.data.user); })
      .catch(() => alert('Server err'));
  };

  const isSeller = buyerUsername === product.addedBy;

  return (
    <div>
      <Header />
      <div>
        {product && (
          <div className="d-flex justify-content-center flex-wrap">

            {/* ── Left: Product Info ── */}
            <div style={{ backgroundColor: 'white', borderRadius: '10px', textAlign: 'center', marginRight: '100px' }}>
              <img height="350px" src={`${process.env.REACT_APP_API_URL}/` + product.pimage} style={{ paddingTop: '10px' }} />
              <h6 className="edu-nsw-act-cursive-1">Product Details:</h6>
              <h3 className="m-2 price-text">₹{product.price}/-</h3>
              <p className="m-2">{product.pname} | {product.category}</p>
              <p className="m-2 text-success">{product.pdesc}</p>

              {product.addedBy && (
                <button onClick={() => handleContact(product.addedBy)}>
                  SHOW CONTACT DETAILS
                </button>
              )}

              {user && (
                <div>
                  <h4>{user.username}</h4>
                  <h4>{user.email}</h4>
                  <h4>{user.mobile}</h4>
                </div>
              )}

              {/* ── Buy Now / Chat with Seller ── */}
              {!isSeller && (
                <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
                  {purchased ? (
                    <div style={styles.purchasedBadge}>✓ Purchased</div>
                  ) : (
                    <button style={styles.buyBtn} onClick={() => setShowTransaction(true)}>
                      🛒  Buy Now
                    </button>
                  )}
                  <button
                    style={styles.chatWithSellerBtn}
                    onClick={() => {
                      if (!user.username) {
                        handleContact(product.addedBy);
                      }
                      setShowChat(v => !v);
                    }}
                  >
                    💬  {showChat ? 'Close Chat' : 'Chat with Seller'}
                  </button>
                </div>
              )}

              {/* ── Private DM Panel ── */}
              {showChat && !isSeller && (
                <div style={{ marginTop: 16, width: '320px' }}>
                  <SellerChat
                    productId={p.productId}
                    sellerUsername={user.username}
                    buyerUsername={buyerUsername}
                    socket={socket}
                  />
                </div>
              )}
            </div>

            {/* ── Right: Reviews ── */}
            <div style={{ width: '30%', backgroundColor: 'white', borderRadius: '10px' }}>
              <p className="jersey-10-regular" style={{ fontSize: '40px', paddingLeft: '40%' }}>REVIEWS</p>
              {msgs && msgs.length > 0 && msgs.map((item, index) => {
                if (item.username === buyerUsername) {
                  return (
                    <p style={{ marginLeft: '100px', backgroundColor: '#001333', color: 'white', borderRadius: '5px' }} key={index}>
                      {item.username} : {item.msg}
                    </p>
                  );
                }
                return (
                  <p style={{ marginRight: '100px', backgroundColor: '#A0A7B3', borderRadius: '5px' }} key={index}>
                    {item.username} : {item.msg}
                  </p>
                );
              })}
              <input value={msg} type="text" className="form-control" onChange={e => setMsg(e.target.value)} />
              <button onClick={handleSend} className="btn btn-primary" style={{ position: 'absolute', right: '32%' }}>SEND</button>
            </div>

          </div>
        )}
      </div>

      {/* ── Transaction Modal ── */}
      {showTransaction && (
        <TransactionModal
          product={product}
          onClose={() => setShowTransaction(false)}
          onSuccess={() => setPurchased(true)}
        />
      )}
    </div>
  );
};

// ─── Inline styles ────────────────────────────────────────────────────────────
const styles = {
  overlay: {
    position: 'fixed', inset: 0,
    background: 'rgba(0,0,0,0.55)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 1000,
  },
  modal: {
    background: '#fff',
    borderRadius: 16,
    padding: '24px 28px',
    width: '100%', maxWidth: 420,
    boxShadow: '0 20px 60px rgba(0,0,0,0.18)',
    fontFamily: 'sans-serif',
  },
  modalHeader: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20,
  },
  modalTitle: { fontSize: 18, fontWeight: 700, color: '#111827' },
  closeBtn: {
    background: 'none', border: 'none', fontSize: 18,
    cursor: 'pointer', color: '#6b7280',
  },
  productRow: {
    display: 'flex', gap: 14, alignItems: 'center', marginBottom: 16,
  },
  thumbImg: {
    width: 70, height: 70, objectFit: 'cover', borderRadius: 10, border: '1px solid #e5e7eb',
  },
  productName: { margin: 0, fontWeight: 600, fontSize: 15, color: '#111827' },
  productCat: { margin: '2px 0', fontSize: 12, color: '#9ca3af' },
  productPrice: { margin: 0, fontWeight: 700, fontSize: 16, color: '#2563eb' },
  divider: { height: 1, background: '#f3f4f6', margin: '12px 0' },
  summaryRow: {
    display: 'flex', justifyContent: 'space-between',
    fontSize: 14, color: '#374151', marginBottom: 6,
  },
  summaryLabel: { color: '#6b7280' },
  summaryValue: { fontWeight: 500 },
  primaryBtn: {
    width: '100%', padding: '13px 0',
    background: '#2563eb', color: '#fff',
    border: 'none', borderRadius: 10,
    fontWeight: 700, fontSize: 15, cursor: 'pointer',
    marginTop: 16,
    transition: 'background 0.2s',
  },
  tabRow: { display: 'flex', gap: 8, marginTop: 4 },
  tab: {
    flex: 1, padding: '8px 0', borderRadius: 8,
    border: '1.5px solid #e5e7eb', background: '#f9fafb',
    fontSize: 13, cursor: 'pointer', color: '#374151',
  },
  tabActive: {
    border: '1.5px solid #2563eb', background: '#eff6ff', color: '#2563eb', fontWeight: 600,
  },
  inputLabel: { fontSize: 12, color: '#6b7280', display: 'block', marginBottom: 4 },
  input: {
    width: '100%', padding: '10px 12px',
    border: '1.5px solid #e5e7eb', borderRadius: 8,
    fontSize: 14, outline: 'none', boxSizing: 'border-box',
  },
  errorText: { color: '#ef4444', fontSize: 13, marginTop: 8 },
  successIcon: {
    width: 64, height: 64, borderRadius: '50%',
    background: '#dcfce7', color: '#16a34a',
    fontSize: 30, display: 'flex', alignItems: 'center',
    justifyContent: 'center', margin: '0 auto',
  },
  // Buy Now / Chat buttons
  buyBtn: {
    padding: '11px 28px', background: '#2563eb', color: '#fff',
    border: 'none', borderRadius: 10, fontWeight: 700, fontSize: 15,
    cursor: 'pointer', width: '90%',
  },
  chatWithSellerBtn: {
    padding: '10px 28px', background: '#fff', color: '#2563eb',
    border: '2px solid #2563eb', borderRadius: 10, fontWeight: 600, fontSize: 14,
    cursor: 'pointer', width: '90%',
  },
  purchasedBadge: {
    padding: '10px 28px', background: '#dcfce7', color: '#16a34a',
    borderRadius: 10, fontWeight: 700, fontSize: 15, width: '90%', textAlign: 'center',
  },
  // DM Chat panel
  dmContainer: {
    border: '1.5px solid #e5e7eb', borderRadius: 14, overflow: 'hidden',
    background: '#f9fafb', fontFamily: 'sans-serif',
  },
  dmHeader: {
    display: 'flex', alignItems: 'center', gap: 10,
    padding: '12px 14px', background: '#fff', borderBottom: '1px solid #e5e7eb',
  },
  dmAvatar: {
    width: 36, height: 36, borderRadius: '50%',
    background: '#2563eb', color: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 700, fontSize: 16,
  },
  dmMessages: {
    minHeight: 160, maxHeight: 240, overflowY: 'auto', padding: '12px 14px',
  },
  dmBubble: {
    maxWidth: '75%', padding: '8px 12px', borderRadius: 12,
  },
  dmBubbleMine: {
    background: '#2563eb', color: '#fff', borderBottomRightRadius: 2,
  },
  dmBubbleTheirs: {
    background: '#e5e7eb', color: '#111827', borderBottomLeftRadius: 2,
  },
  dmInputRow: {
    display: 'flex', gap: 8, padding: '10px 12px',
    borderTop: '1px solid #e5e7eb', background: '#fff',
  },
  sendBtn: {
    padding: '8px 16px', background: '#2563eb', color: '#fff',
    border: 'none', borderRadius: 8, fontWeight: 600, cursor: 'pointer',
  },
};

export default ProductDetail;
