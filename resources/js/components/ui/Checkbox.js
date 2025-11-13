import React from 'react';

export default function Checkbox({ checked = false, onChange = () => {}, disabled = false, size = 'md', ariaLabel, children }) {
  // pixel sizes for the visual box
  const sizes = {
    sm: 14,
    md: 18,
    lg: 22,
  };
  const boxSize = sizes[size] || sizes.md;

  const wrapperStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    cursor: disabled ? 'not-allowed' : 'pointer',
    userSelect: 'none'
  };

  const srStyle = {
    position: 'absolute',
    width: 1,
    height: 1,
    padding: 0,
    margin: -1,
    overflow: 'hidden',
    clip: 'rect(0,0,0,0)',
    whiteSpace: 'nowrap',
    border: 0
  };

  const boxStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    width: boxSize,
    height: boxSize,
    borderRadius: 3,
    border: '1px solid #e6eef2',
    background: checked ? '#ff8a2b' : '#ffffff',
    transition: 'background 150ms ease, border-color 150ms ease',
    boxShadow: checked ? '0 1px 2px rgba(0,0,0,0.08)' : 'none'
  };

  const labelChildrenStyle = {
    fontSize: 14,
    color: '#374151'
  };

  return (
    <label style={wrapperStyle}>
      <input
        type="checkbox"
        aria-label={ariaLabel}
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        style={srStyle}
      />
      <span aria-hidden style={boxStyle}>
        {checked && (
          <svg width={Math.round(boxSize * 0.65)} height={Math.round(boxSize * 0.6)} viewBox="0 0 12 10" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M1 5L4 8L11 1" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      {children && <span style={labelChildrenStyle}>{children}</span>}
    </label>
  );
}
