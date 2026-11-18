import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { getErrorMessage } from '../../api/axios';
import {
    FiX,
    FiCheckCircle,
    FiLock,
    FiCreditCard,
    FiTag,
    FiShield,
    FiArrowRight,
    FiPercent,
    FiInfo
} from 'react-icons/fi';

const DemoCheckoutModal = ({ course, isOpen, onClose, onSuccess }) => {
    const navigate = useNavigate();

    const [couponInput, setCouponInput] = useState('');
    const [couponLoading, setCouponLoading] = useState(false);
    const [couponMsg, setCouponMsg] = useState({ type: '', text: '' });
    const [appliedCoupon, setAppliedCoupon] = useState(null);

    const [paymentMethod, setPaymentMethod] = useState('card');
    const [cardHolder, setCardHolder] = useState('Demo Learner');
    const [processing, setProcessing] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [orderReceipt, setOrderReceipt] = useState(null);

    if (!isOpen || !course) return null;

    const basePrice = Number(course.discount_price || course.price || 49.99);
    const discountAmount = appliedCoupon
        ? Number(((basePrice * appliedCoupon.discount_percent) / 100).toFixed(2))
        : 0;
    const finalPrice = Math.max(0, Number((basePrice - discountAmount).toFixed(2)));

    const handleApplyCoupon = async (codeToUse) => {
        const code = (codeToUse || couponInput).trim().toUpperCase();
        if (!code) return;

        setCouponLoading(true);
        setCouponMsg({ type: '', text: '' });
        setErrorMsg('');

        try {
            const res = await api.post('/orders/validate-coupon', {
                code,
                course_id: course.id
            });
            if (res.data.valid) {
                setAppliedCoupon(res.data.coupon);
                setCouponMsg({
                    type: 'success',
                    text: `Coupon "${code}" applied! ${res.data.coupon.discount_percent}% off`
                });
            } else {
                setAppliedCoupon(null);
                setCouponMsg({ type: 'error', text: res.data.message || 'Invalid coupon code' });
            }
        } catch (err) {
            setAppliedCoupon(null);
            setCouponMsg({ type: 'error', text: getErrorMessage(err) || 'Coupon could not be applied' });
        } finally {
            setCouponLoading(false);
        }
    };

    const handleRemoveCoupon = () => {
        setAppliedCoupon(null);
        setCouponInput('');
        setCouponMsg({ type: '', text: '' });
    };

    const handleCheckout = async (e) => {
        e.preventDefault();
        setProcessing(true);
        setErrorMsg('');

        try {
            // Simulated 800ms payment gateway handshake for realistic buttery feel
            await new Promise(r => setTimeout(r, 600));

            const res = await api.post('/orders/checkout-demo', {
                course_id: course.id,
                coupon_code: appliedCoupon?.code || null,
                payment_method: paymentMethod,
                simulated_card: '•••• •••• •••• 4242'
            });

            if (res.data.success) {
                setOrderReceipt(res.data.order);
                if (onSuccess) {
                    onSuccess(res.data.order);
                }
            } else {
                setErrorMsg(res.data.message || 'Payment simulation failed.');
            }
        } catch (err) {
            setErrorMsg(getErrorMessage(err) || 'Failed to complete transaction.');
        } finally {
            setProcessing(false);
        }
    };

    const handleStartCourse = () => {
        onClose();
        navigate(`/watch/${course.id}`);
    };

    return (
        <div style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9999,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            animation: 'fadeIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
        }}>
            <div style={{
                background: '#ffffff',
                borderRadius: '16px',
                width: '100%',
                maxWidth: orderReceipt ? '560px' : '720px',
                boxShadow: '0 24px 60px -12px rgba(15, 23, 42, 0.25)',
                overflow: 'hidden',
                position: 'relative',
                border: '1px solid #e2e8f0',
                transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
            }}>
                {/* Header */}
                <div style={{
                    padding: '18px 24px',
                    borderBottom: '1px solid #e2e8f0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: '#f8fafc'
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '6px',
                            background: '#2563eb',
                            color: '#ffffff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            <FiLock size={15} />
                        </span>
                        <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#0f172a' }}>
                            {orderReceipt ? 'Order Receipt & Confirmation' : 'Secure Demo Checkout'}
                        </h3>
                    </div>
                    <button
                        onClick={onClose}
                        style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            color: '#64748b',
                            padding: '6px',
                            borderRadius: '6px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                        aria-label="Close"
                    >
                        <FiX size={20} />
                    </button>
                </div>

                {/* Content */}
                {orderReceipt ? (
                    /* RECEIPT VIEW */
                    <div style={{ padding: '28px 28px 32px', textAlign: 'center' }}>
                        <div style={{
                            width: '64px',
                            height: '64px',
                            borderRadius: '50%',
                            background: '#dcfce7',
                            color: '#16a34a',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 16px',
                            boxShadow: '0 8px 20px rgba(22, 163, 74, 0.15)'
                        }}>
                            <FiCheckCircle size={36} />
                        </div>

                        <h2 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#0f172a', margin: '0 0 6px' }}>
                            Enrollment Activated!
                        </h2>
                        <p style={{ fontSize: '0.88rem', color: '#64748b', margin: '0 0 24px' }}>
                            Payment was verified in Demo Sandbox. Your enrollment has been auto-approved.
                        </p>

                        <div style={{
                            background: '#f8fafc',
                            border: '1px solid #e2e8f0',
                            borderRadius: '12px',
                            padding: '16px 20px',
                            textAlign: 'left',
                            marginBottom: '24px',
                            fontSize: '0.86rem'
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px dashed #e2e8f0' }}>
                                <span style={{ color: '#64748b' }}>Order Number:</span>
                                <strong style={{ color: '#0f172a', fontFamily: 'monospace' }}>{orderReceipt.order_number}</strong>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px dashed #e2e8f0' }}>
                                <span style={{ color: '#64748b' }}>Transaction ID:</span>
                                <strong style={{ color: '#0f172a', fontFamily: 'monospace' }}>{orderReceipt.transaction_id}</strong>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px dashed #e2e8f0' }}>
                                <span style={{ color: '#64748b' }}>Course:</span>
                                <strong style={{ color: '#0f172a', maxWidth: '240px', textAlign: 'right' }}>{course.title}</strong>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px dashed #e2e8f0' }}>
                                <span style={{ color: '#64748b' }}>Payment Mode:</span>
                                <span style={{ color: '#0f172a', fontWeight: 600 }}>Demo Sandbox Card</span>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0 2px', fontSize: '0.98rem' }}>
                                <strong style={{ color: '#0f172a' }}>Total Paid:</strong>
                                <strong style={{ color: '#16a34a', fontSize: '1.1rem' }}>
                                    {Number(orderReceipt.final_amount) === 0 ? 'FREE' : `$${Number(orderReceipt.final_amount).toFixed(2)}`}
                                </strong>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                            <button
                                type="button"
                                className="btn-primary"
                                onClick={handleStartCourse}
                                style={{
                                    padding: '12px 28px',
                                    fontSize: '0.95rem',
                                    fontWeight: 700,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '8px'
                                }}
                            >
                                Start Learning Now <FiArrowRight size={16} />
                            </button>
                        </div>
                    </div>
                ) : (
                    /* CHECKOUT FORM VIEW */
                    <form onSubmit={handleCheckout} style={{ padding: '24px 28px 28px' }}>
                        {errorMsg && (
                            <div style={{
                                padding: '10px 14px',
                                background: '#fef2f2',
                                color: '#b91c1c',
                                borderRadius: '8px',
                                fontSize: '0.84rem',
                                marginBottom: '16px',
                                border: '1px solid #fecaca'
                            }}>
                                {errorMsg}
                            </div>
                        )}

                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'minmax(0, 1.3fr) minmax(0, 1fr)',
                            gap: '24px'
                        }}>
                            {/* Left Column: Payment Details */}
                            <div>
                                <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: '#0f172a', margin: '0 0 12px' }}>
                                    Demo Payment Details
                                </h4>

                                <div style={{
                                    background: '#eff6ff',
                                    border: '1px solid #bfdbfe',
                                    borderRadius: '8px',
                                    padding: '10px 12px',
                                    fontSize: '0.78rem',
                                    color: '#1e40af',
                                    display: 'flex',
                                    gap: '8px',
                                    marginBottom: '16px',
                                    lineHeight: 1.45
                                }}>
                                    <FiInfo size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                                    <span>
                                        <strong>Showcase Sandbox Mode:</strong> Real money is not charged. Demo credentials are prefilled for instant testing.
                                    </span>
                                </div>

                                {/* Card Selection */}
                                <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
                                    <button
                                        type="button"
                                        onClick={() => setPaymentMethod('card')}
                                        style={{
                                            flex: 1,
                                            padding: '8px 10px',
                                            borderRadius: '8px',
                                            border: paymentMethod === 'card' ? '2px solid #2563eb' : '1px solid #e2e8f0',
                                            background: paymentMethod === 'card' ? '#eff6ff' : '#ffffff',
                                            color: paymentMethod === 'card' ? '#2563eb' : '#475569',
                                            fontWeight: 600,
                                            fontSize: '0.8rem',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            gap: '6px'
                                        }}
                                    >
                                        <FiCreditCard size={14} /> Credit Card
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setPaymentMethod('paypal')}
                                        style={{
                                            flex: 1,
                                            padding: '8px 10px',
                                            borderRadius: '8px',
                                            border: paymentMethod === 'paypal' ? '2px solid #2563eb' : '1px solid #e2e8f0',
                                            background: paymentMethod === 'paypal' ? '#eff6ff' : '#ffffff',
                                            color: paymentMethod === 'paypal' ? '#2563eb' : '#475569',
                                            fontWeight: 600,
                                            fontSize: '0.8rem',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        PayPal (Demo)
                                    </button>
                                </div>

                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                                            Cardholder Name
                                        </label>
                                        <input
                                            type="text"
                                            value={cardHolder}
                                            onChange={(e) => setCardHolder(e.target.value)}
                                            required
                                            style={{
                                                width: '100%',
                                                padding: '9px 12px',
                                                borderRadius: '8px',
                                                border: '1px solid #cbd5e1',
                                                fontSize: '0.85rem'
                                            }}
                                        />
                                    </div>

                                    <div>
                                        <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                                            Card Number (Demo prefilled)
                                        </label>
                                        <input
                                            type="text"
                                            value="4242 •••• •••• 4242"
                                            readOnly
                                            style={{
                                                width: '100%',
                                                padding: '9px 12px',
                                                borderRadius: '8px',
                                                border: '1px solid #cbd5e1',
                                                fontSize: '0.85rem',
                                                background: '#f8fafc',
                                                fontFamily: 'monospace'
                                            }}
                                        />
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                                                Expires
                                            </label>
                                            <input
                                                type="text"
                                                value="12 / 28"
                                                readOnly
                                                style={{
                                                    width: '100%',
                                                    padding: '9px 12px',
                                                    borderRadius: '8px',
                                                    border: '1px solid #cbd5e1',
                                                    fontSize: '0.85rem',
                                                    background: '#f8fafc',
                                                    textAlign: 'center'
                                                }}
                                            />
                                        </div>
                                        <div>
                                            <label style={{ display: 'block', fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                                                CVC
                                            </label>
                                            <input
                                                type="text"
                                                value="888"
                                                readOnly
                                                style={{
                                                    width: '100%',
                                                    padding: '9px 12px',
                                                    borderRadius: '8px',
                                                    border: '1px solid #cbd5e1',
                                                    fontSize: '0.85rem',
                                                    background: '#f8fafc',
                                                    textAlign: 'center'
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Right Column: Order Summary & Coupon */}
                            <div style={{
                                background: '#f8fafc',
                                border: '1px solid #e2e8f0',
                                borderRadius: '12px',
                                padding: '16px',
                                display: 'flex',
                                flexDirection: 'column'
                            }}>
                                <h4 style={{ fontSize: '0.92rem', fontWeight: 700, color: '#0f172a', margin: '0 0 10px' }}>
                                    Order Summary
                                </h4>

                                <div style={{ fontSize: '0.82rem', color: '#334155', fontWeight: 600, marginBottom: '12px', lineHeight: 1.35 }}>
                                    {course.title}
                                </div>

                                {/* Promo Code Box */}
                                <div style={{ marginBottom: '14px' }}>
                                    <label style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.76rem', fontWeight: 600, color: '#475569', marginBottom: '6px' }}>
                                        <FiTag size={12} /> Promo Code
                                    </label>
                                    <div style={{ display: 'flex', gap: '6px' }}>
                                        <input
                                            type="text"
                                            placeholder="e.g. PROMO50"
                                            value={couponInput}
                                            onChange={(e) => setCouponInput(e.target.value)}
                                            disabled={appliedCoupon || couponLoading}
                                            style={{
                                                flex: 1,
                                                padding: '7px 10px',
                                                borderRadius: '6px',
                                                border: '1px solid #cbd5e1',
                                                fontSize: '0.82rem',
                                                textTransform: 'uppercase'
                                            }}
                                        />
                                        {appliedCoupon ? (
                                            <button
                                                type="button"
                                                onClick={handleRemoveCoupon}
                                                style={{
                                                    background: '#fee2e2',
                                                    color: '#b91c1c',
                                                    border: '1px solid #fecaca',
                                                    borderRadius: '6px',
                                                    padding: '6px 10px',
                                                    fontSize: '0.75rem',
                                                    fontWeight: 600,
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                Remove
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => handleApplyCoupon()}
                                                disabled={couponLoading || !couponInput.trim()}
                                                style={{
                                                    background: '#2563eb',
                                                    color: '#ffffff',
                                                    border: 'none',
                                                    borderRadius: '6px',
                                                    padding: '6px 12px',
                                                    fontSize: '0.78rem',
                                                    fontWeight: 600,
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                {couponLoading ? '...' : 'Apply'}
                                            </button>
                                        )}
                                    </div>

                                    {/* Quick clickable demo coupon badges */}
                                    <div style={{ display: 'flex', gap: '6px', marginTop: '8px', flexWrap: 'wrap' }}>
                                        {['PROMO50', 'FREE100', 'EDUSAVE20'].map(badge => (
                                            <button
                                                key={badge}
                                                type="button"
                                                onClick={() => {
                                                    setCouponInput(badge);
                                                    void handleApplyCoupon(badge);
                                                }}
                                                style={{
                                                    background: appliedCoupon?.code === badge ? '#dbeafe' : '#ffffff',
                                                    border: '1px dashed #93c5fd',
                                                    borderRadius: '4px',
                                                    padding: '2px 6px',
                                                    fontSize: '0.7rem',
                                                    color: '#1e40af',
                                                    fontWeight: 600,
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                +{badge}
                                            </button>
                                        ))}
                                    </div>

                                    {couponMsg.text && (
                                        <div style={{
                                            marginTop: '6px',
                                            fontSize: '0.74rem',
                                            color: couponMsg.type === 'success' ? '#16a34a' : '#dc2626',
                                            fontWeight: 500
                                        }}>
                                            {couponMsg.text}
                                        </div>
                                    )}
                                </div>

                                {/* Cost lines */}
                                <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '10px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.8rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                                        <span>Course Price:</span>
                                        <span>${basePrice.toFixed(2)}</span>
                                    </div>
                                    {appliedCoupon && (
                                        <div style={{ display: 'flex', justifyContent: 'space-between', color: '#16a34a', fontWeight: 600 }}>
                                            <span>Discount ({appliedCoupon.discount_percent}%):</span>
                                            <span>-${discountAmount.toFixed(2)}</span>
                                        </div>
                                    )}
                                    <div style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        borderTop: '1px dashed #cbd5e1',
                                        paddingTop: '8px',
                                        fontSize: '0.98rem',
                                        color: '#0f172a'
                                    }}>
                                        <strong>Total Due:</strong>
                                        <strong style={{ color: finalPrice === 0 ? '#16a34a' : '#0f172a' }}>
                                            {finalPrice === 0 ? 'FREE' : `$${finalPrice.toFixed(2)}`}
                                        </strong>
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    className="btn-primary"
                                    disabled={processing}
                                    style={{
                                        width: '100%',
                                        marginTop: '16px',
                                        padding: '11px',
                                        fontSize: '0.9rem',
                                        fontWeight: 700,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        gap: '6px'
                                    }}
                                >
                                    {processing ? 'Processing Demo Payment...' : (finalPrice === 0 ? 'Enroll for Free' : `Complete Demo Pay ($${finalPrice.toFixed(2)})`)}
                                </button>

                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', color: '#64748b', fontSize: '0.72rem', marginTop: '10px' }}>
                                    <FiShield size={12} color="#16a34a" /> 256-Bit SSL Demo Encrypted
                                </div>
                            </div>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export default DemoCheckoutModal;
