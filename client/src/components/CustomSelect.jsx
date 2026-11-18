import React, { useState, useRef, useEffect } from 'react';
import { FiChevronDown, FiCheck } from 'react-icons/fi';

/**
 * Modern custom rounded dropdown select component
 * Replaces boxy native HTML select with an elegant pill trigger and floating menu
 */
const CustomSelect = ({ value, onChange, options, placeholder = 'Select option', name }) => {
    const [open, setOpen] = useState(false);
    const dropdownRef = useRef(null);

    // Close when clicking outside
    useEffect(() => {
        const handleClickOutside = (e) => {
            if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const selectedOption = options.find((opt) =>
        typeof opt === 'object' ? opt.value === value : opt === value
    );

    const getLabel = (opt) => {
        if (!opt) return placeholder;
        return typeof opt === 'object' ? opt.label : opt;
    };

    const getValue = (opt) => {
        return typeof opt === 'object' ? opt.value : opt;
    };

    const handleSelect = (opt) => {
        const val = getValue(opt);
        if (onChange) {
            onChange({ target: { name, value: val } });
        }
        setOpen(false);
    };

    return (
        <div className="custom-dropdown-container" ref={dropdownRef} style={{ position: 'relative', width: '100%' }}>
            <button
                type="button"
                className="custom-dropdown-trigger"
                onClick={() => setOpen((o) => !o)}
                aria-haspopup="listbox"
                aria-expanded={open}
                style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px',
                    padding: '10px 18px',
                    borderRadius: '9999px',
                    background: '#ffffff',
                    border: open ? '1.5px solid #0f172a' : '1px solid #cbd5e1',
                    boxShadow: open ? '0 4px 12px rgba(15, 23, 42, 0.08)' : '0 2px 6px rgba(15, 23, 42, 0.04)',
                    fontSize: '0.88rem',
                    fontWeight: 600,
                    color: '#0f172a',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    textAlign: 'left'
                }}
            >
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {selectedOption ? getLabel(selectedOption) : placeholder}
                </span>
                <FiChevronDown
                    size={16}
                    style={{
                        color: '#64748b',
                        transition: 'transform 0.2s',
                        transform: open ? 'rotate(180deg)' : 'none',
                        flexShrink: 0
                    }}
                />
            </button>

            {open && (
                <div
                    className="custom-dropdown-menu"
                    role="listbox"
                    style={{
                        position: 'absolute',
                        top: 'calc(100% + 6px)',
                        left: 0,
                        right: 0,
                        zIndex: 99999,
                        background: '#ffffff',
                        borderRadius: '20px',
                        border: '1px solid #e2e8f0',
                        boxShadow: '0 20px 48px -4px rgba(15, 23, 42, 0.2)',
                        padding: '6px',
                        maxHeight: '260px',
                        overflowY: 'auto',
                        animation: 'dropdownFadeIn 0.18s ease-out'
                    }}
                >
                    {options.map((opt) => {
                        const val = getValue(opt);
                        const label = getLabel(opt);
                        const isSelected = val === value;

                        return (
                            <div
                                key={val || 'all'}
                                role="option"
                                aria-selected={isSelected}
                                onClick={() => handleSelect(opt)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    padding: '9px 14px',
                                    borderRadius: '9999px',
                                    fontSize: '0.86rem',
                                    fontWeight: isSelected ? 700 : 500,
                                    color: isSelected ? '#0f172a' : '#334155',
                                    background: isSelected ? '#f1f5f9' : 'transparent',
                                    cursor: 'pointer',
                                    transition: 'all 0.12s ease',
                                    margin: '2px 0'
                                }}
                                onMouseEnter={(e) => {
                                    if (!isSelected) e.currentTarget.style.background = '#f8fafc';
                                }}
                                onMouseLeave={(e) => {
                                    if (!isSelected) e.currentTarget.style.background = 'transparent';
                                }}
                            >
                                <span>{label}</span>
                                {isSelected && <FiCheck size={14} color="#0f172a" />}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default CustomSelect;
