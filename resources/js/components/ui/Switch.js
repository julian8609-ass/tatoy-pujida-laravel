import React, { useState } from 'react';

export default function Switch({ checked = false, onChange = () => {}, disabled = false, size = 'md', title, ariaLabel }) {
  const [focused, setFocused] = useState(false);

  // Size presets (used for calculating knob translateX)
  const sizes = {
    sm: { width: 36, height: 20, knob: 12, pad: 3 },
    md: { width: 44, height: 24, knob: 16, pad: 4 },
    lg: { width: 56, height: 30, knob: 20, pad: 5 },
  };
  const s = sizes[size] || sizes.md;

  // compute translateX (pixel position for the knob)
  const translateX = checked ? (s.width - s.knob - s.pad) : s.pad;

  function toggle(e) {
    if (disabled) return;
    if (e && e.preventDefault) e.preventDefault();
    onChange(!checked);
  }

  function onKeyDown(e) {
    if (disabled) return;
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      toggle(e);
    }
  }

  // Inline styles for container and knob so visuals render without utility CSS
  const containerStyle = {
    position: 'relative',
    display: 'inline-block',
    width: s.width + 'px',
    height: s.height + 'px',
    borderRadius: s.height / 2 + 'px',
    background: checked ? 'linear-gradient(90deg, #f97316, #facc15)' : '#e5e7eb',
    border: '1px solid ' + (checked ? '#fed7aa' : '#f3f4f6'),
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.6 : 1,
    transition: 'background 150ms ease, box-shadow 150ms ease',
    boxSizing: 'border-box',
    outline: 'none',
  };

  if (focused && !disabled) {
    containerStyle.boxShadow = '0 0 0 6px rgba(250, 204, 21, 0.12)';
  }

  const knobStyle = {
    position: 'absolute',
    top: Math.round((s.height - s.knob) / 2) + 'px',
    left: translateX + 'px',
    width: s.knob + 'px',
    height: s.knob + 'px',
    background: '#ffffff',
    borderRadius: '50%',
    boxShadow: '0 2px 6px rgba(0,0,0,0.12)',
    transition: 'left 150ms ease, transform 150ms ease',
  };

  return (
    <button
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel || title}
      title={title}
      onClick={toggle}
      onKeyDown={onKeyDown}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      disabled={disabled}
      style={containerStyle}
    >
      <span style={knobStyle} />
    </button>
  );
}
