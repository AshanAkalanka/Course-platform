import React, { useState, useEffect } from 'react';
import {
    FiCalendar,
    FiClock,
    FiPlus,
    FiTrash2,
    FiX,
    FiChevronLeft,
    FiChevronRight,
    FiCheck,
    FiInfo
} from 'react-icons/fi';
import api from '../api/axios';
import { useAuth } from '../context/useAuth';

const COLOR_PALETTE = [
    { name: 'Blue', value: '#2563eb' },
    { name: 'Emerald', value: '#059669' },
    { name: 'Amber', value: '#d97706' },
    { name: 'Purple', value: '#7c3aed' },
    { name: 'Rose', value: '#e11d48' },
    { name: 'Cyan', value: '#0891b2' }
];

const CATEGORIES = [
    'Live Workshop',
    'Core Curriculum',
    'Backend Lab',
    'UI/UX Critique',
    'Certification',
    'Office Hours',
    'Assignment Due'
];

const CalendarWidget = () => {
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';

    const [events, setEvents] = useState([]);
    const [currentDate, setCurrentDate] = useState(new Date(2026, 10, 15)); // Nov 2026
    const [selectedEvent, setSelectedEvent] = useState(null);

    // Admin Modal State
    const [modalOpen, setModalOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({
        title: '',
        event_date: '2026-11-16',
        event_time: '10:00 AM - 11:30 AM',
        category: 'Live Workshop',
        color: '#2563eb',
        description: ''
    });

    const fetchEvents = async () => {
        try {
            const res = await api.get('/events');
            setEvents(res.data);
        } catch {
            setEvents([]);
        }
    };

    useEffect(() => {
        void fetchEvents();
    }, []);

    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const monthNames = [
        'January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'
    ];

    const prevMonth = () => {
        setCurrentDate(new Date(year, month - 1, 1));
    };

    const nextMonth = () => {
        setCurrentDate(new Date(year, month + 1, 1));
    };

    // Calculate calendar grid days
    const firstDayIndex = new Date(year, month, 1).getDay(); // 0 is Sunday
    const totalDaysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthDays = new Date(year, month, 0).getDate();

    const calendarCells = [];

    // Previous month filler days
    for (let i = firstDayIndex - 1; i >= 0; i--) {
        calendarCells.push({
            day: prevMonthDays - i,
            isCurrentMonth: false,
            dateString: `${year}-${String(month).padStart(2, '0')}-${String(prevMonthDays - i).padStart(2, '0')}`
        });
    }

    // Current month days
    for (let day = 1; day <= totalDaysInMonth; day++) {
        const monthStr = String(month + 1).padStart(2, '0');
        const dayStr = String(day).padStart(2, '0');
        const dateString = `${year}-${monthStr}-${dayStr}`;

        calendarCells.push({
            day,
            isCurrentMonth: true,
            dateString,
            isToday: day === 15 && month === 10 && year === 2026
        });
    }

    // Next month filler days to complete 35 cells
    const remaining = 35 - calendarCells.length;
    if (remaining > 0) {
        for (let i = 1; i <= remaining; i++) {
            calendarCells.push({
                day: i,
                isCurrentMonth: false,
                dateString: `${year}-${String(month + 2).padStart(2, '0')}-${String(i).padStart(2, '0')}`
            });
        }
    }

    const getEventsForDate = (dateStr) => {
        return events.filter((ev) => {
            const evDate = ev.event_date.split('T')[0];
            return evDate === dateStr;
        });
    };

    const handleOpenAddModal = (dateStr) => {
        if (!isAdmin) return;
        setForm({
            title: '',
            event_date: dateStr || `${year}-${String(month + 1).padStart(2, '0')}-15`,
            event_time: '10:00 AM - 11:30 AM',
            category: 'Live Workshop',
            color: '#2563eb',
            description: ''
        });
        setModalOpen(true);
    };

    const handleSaveEvent = async (e) => {
        e.preventDefault();
        if (!form.title.trim()) return;

        try {
            setSaving(true);
            await api.post('/events', form);
            setModalOpen(false);
            void fetchEvents();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to save event');
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteEvent = async (id, e) => {
        e.stopPropagation();
        if (!window.confirm('Delete this academic event?')) return;

        try {
            await api.delete(`/events/${id}`);
            setSelectedEvent(null);
            void fetchEvents();
        } catch {
            alert('Failed to delete event');
        }
    };

    return (
        <div className="learning-panel-card calendar-corner-card fade-up">
            {/* Corner Header with Month Title and Arrows */}
            <div className="section-heading-row compact" style={{ marginBottom: '14px', alignItems: 'center' }}>
                <div>
                    <h3 style={{ margin: 0, fontSize: '0.98rem', fontWeight: 700, color: '#0f172a' }}>
                        Academic Calendar
                    </h3>
                    <small style={{ color: '#64748b', fontSize: '0.78rem' }}>
                        {monthNames[month]} {year}
                    </small>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <button type="button" className="calendar-corner-nav-btn" onClick={prevMonth} aria-label="Previous month">
                        <FiChevronLeft size={15} />
                    </button>
                    <button type="button" className="calendar-corner-nav-btn" onClick={nextMonth} aria-label="Next month">
                        <FiChevronRight size={15} />
                    </button>
                    {isAdmin && (
                        <button
                            type="button"
                            className="calendar-corner-add-btn"
                            onClick={() => handleOpenAddModal(`${year}-${String(month + 1).padStart(2, '0')}-15`)}
                            title="Add Academic Event"
                        >
                            <FiPlus size={14} />
                        </button>
                    )}
                </div>
            </div>

            {/* Corner Calendar Month Grid (No Agenda List per user request) */}
            <div className="calendar-corner-grid-wrapper">
                {/* Weekday headers */}
                <div className="calendar-corner-weekdays">
                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                        <div key={i} className="calendar-corner-weekday">
                            {d}
                        </div>
                    ))}
                </div>

                {/* Day cells */}
                <div className="calendar-corner-days">
                    {calendarCells.map((cell, idx) => {
                        const dayEvents = getEventsForDate(cell.dateString);
                        const hasEvent = dayEvents.length > 0;
                        const firstEvent = dayEvents[0];

                        return (
                            <div
                                key={idx}
                                className={`calendar-corner-cell${!cell.isCurrentMonth ? ' corner-cell-muted' : ''}${cell.isToday ? ' corner-cell-today' : ''}`}
                                onClick={() => {
                                    if (hasEvent) {
                                        setSelectedEvent(firstEvent);
                                    } else if (isAdmin) {
                                        handleOpenAddModal(cell.dateString);
                                    }
                                }}
                                title={hasEvent ? dayEvents.map(e => e.title).join(', ') : (isAdmin ? `Click to add event for ${cell.dateString}` : '')}
                            >
                                <span className="corner-day-num">{cell.day}</span>
                                {hasEvent && (
                                    <span
                                        className="corner-event-dot"
                                        style={{ background: firstEvent.color || '#2563eb' }}
                                    />
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Event Detail Modal (Popup when user clicks an event day) */}
            {selectedEvent && (
                <div
                    className="admin-modal-overlay"
                    onClick={() => setSelectedEvent(null)}
                    style={{ position: 'fixed', inset: 0, zIndex: 99999 }}
                >
                    <div
                        className="event-detail-popup"
                        onClick={(e) => e.stopPropagation()}
                        style={{ borderTop: `5px solid ${selectedEvent.color}` }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                            <span
                                style={{
                                    fontSize: '0.74rem',
                                    fontWeight: 700,
                                    padding: '3px 10px',
                                    borderRadius: '9999px',
                                    background: selectedEvent.color,
                                    color: '#ffffff'
                                }}
                            >
                                {selectedEvent.category}
                            </span>
                            <button
                                type="button"
                                onClick={() => setSelectedEvent(null)}
                                style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: '#64748b' }}
                            >
                                <FiX size={18} />
                            </button>
                        </div>

                        <h3 style={{ margin: '0 0 8px', fontSize: '1.2rem', color: '#0f172a', fontFamily: 'var(--font-heading)' }}>
                            {selectedEvent.title}
                        </h3>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px', color: '#64748b', fontSize: '0.84rem', marginBottom: '14px' }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                                <FiCalendar size={13} color={selectedEvent.color} />
                                {new Date(selectedEvent.event_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </span>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                                <FiClock size={13} color={selectedEvent.color} />
                                {selectedEvent.event_time}
                            </span>
                        </div>

                        {selectedEvent.description && (
                            <p style={{ fontSize: '0.9rem', color: '#475569', lineHeight: 1.6, background: '#f8fafc', padding: '12px', borderRadius: '10px', margin: '0 0 16px' }}>
                                {selectedEvent.description}
                            </p>
                        )}

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                            {isAdmin && (
                                <button
                                    type="button"
                                    onClick={(e) => handleDeleteEvent(selectedEvent.id, e)}
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        background: '#fef2f2',
                                        color: '#dc2626',
                                        border: '1px solid #fecaca',
                                        borderRadius: '9999px',
                                        padding: '6px 14px',
                                        fontSize: '0.8rem',
                                        fontWeight: 600,
                                        cursor: 'pointer'
                                    }}
                                >
                                    <FiTrash2 size={13} /> Delete
                                </button>
                            )}
                            <button
                                type="button"
                                className="btn-primary"
                                onClick={() => setSelectedEvent(null)}
                                style={{ borderRadius: '9999px', padding: '6px 18px', fontSize: '0.84rem' }}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Admin Add Event Modal */}
            {modalOpen && (
                <div
                    className="admin-modal-overlay"
                    onClick={() => setModalOpen(false)}
                    style={{ position: 'fixed', inset: 0, zIndex: 99999 }}
                >
                    <div
                        className="admin-event-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: form.color, color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <FiCalendar size={16} />
                                </div>
                                <h3 style={{ margin: 0, fontSize: '1.18rem', color: '#0f172a' }}>Add Academic Event</h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                style={{ background: '#f1f5f9', border: 'none', borderRadius: '50%', width: '30px', height: '30px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#64748b' }}
                            >
                                <FiX size={15} />
                            </button>
                        </div>

                        <form onSubmit={handleSaveEvent} style={{ display: 'grid', gap: '14px' }}>
                            <div>
                                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                                    Event Title *
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={form.title}
                                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                                    placeholder="e.g. React 19 Architecture Lab"
                                    style={{ width: '100%', padding: '9px 14px', borderRadius: '9999px', border: '1px solid #cbd5e1' }}
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                                        Event Date *
                                    </label>
                                    <input
                                        type="date"
                                        required
                                        value={form.event_date}
                                        onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                                        style={{ width: '100%', padding: '9px 12px', borderRadius: '9999px', border: '1px solid #cbd5e1' }}
                                    />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                                        Time
                                    </label>
                                    <input
                                        type="text"
                                        value={form.event_time}
                                        onChange={(e) => setForm({ ...form, event_time: e.target.value })}
                                        placeholder="10:00 AM"
                                        style={{ width: '100%', padding: '9px 12px', borderRadius: '9999px', border: '1px solid #cbd5e1' }}
                                    />
                                </div>
                            </div>

                            <div>
                                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '5px' }}>
                                    Category
                                </label>
                                <select
                                    value={form.category}
                                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                                    style={{ width: '100%', padding: '9px 14px', borderRadius: '9999px', border: '1px solid #cbd5e1' }}
                                >
                                    {CATEGORIES.map((c) => (
                                        <option key={c} value={c}>{c}</option>
                                    ))}
                                </select>
                            </div>

                            {/* Color Picker */}
                            <div>
                                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 700, color: '#334155', marginBottom: '6px' }}>
                                    Event Color
                                </label>
                                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                    {COLOR_PALETTE.map((c) => (
                                        <button
                                            key={c.value}
                                            type="button"
                                            onClick={() => setForm({ ...form, color: c.value })}
                                            style={{
                                                width: '28px',
                                                height: '28px',
                                                borderRadius: '50%',
                                                background: c.value,
                                                border: form.color === c.value ? '2px solid #0f172a' : '2px solid #ffffff',
                                                boxShadow: '0 2px 5px rgba(0,0,0,0.12)',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                color: '#ffffff'
                                            }}
                                            title={c.name}
                                        >
                                            {form.color === c.value && <FiCheck size={12} />}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', marginTop: '8px' }}>
                                <button
                                    type="button"
                                    onClick={() => setModalOpen(false)}
                                    style={{ padding: '8px 16px', borderRadius: '9999px', border: '1px solid #cbd5e1', background: '#ffffff', cursor: 'pointer', fontWeight: 600, fontSize: '0.82rem' }}
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="btn-primary"
                                    style={{ padding: '8px 20px', borderRadius: '9999px', fontSize: '0.82rem' }}
                                >
                                    {saving ? 'Saving...' : 'Save Event'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CalendarWidget;
