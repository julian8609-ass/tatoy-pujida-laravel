import React, { useState, useRef } from 'react';

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  onClick,
  className = '',
  style = {},
  disabled = false,
  type = 'button',
  title,
  ariaLabel,
  ...rest
}) {
  const [hover, setHover] = useState(false);
  const [active, setActive] = useState(false);
  const [focus, setFocus] = useState(false);
  const ref = useRef(null);
  // Clean, flat button design palette
  const ACCENT = '#ff7a1a'; // main accent
  const ACCENT_HOVER = '#ff6a00';
  const MUTED = '#e6eef2';
  const DANGER = '#ef4444';

  const base = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    border: '1px solid transparent',
    cursor: disabled ? 'default' : 'pointer',
    transition: 'background 150ms ease, box-shadow 150ms ease, transform 120ms ease, opacity 120ms ease',
    userSelect: 'none',
    WebkitTapHighlightColor: 'transparent',
    outline: 'none',
  };

  const sizes = {
    sm: { padding: '6px 10px', fontSize: 13, borderRadius: 8, minHeight: 34 },
    md: { padding: '10px 16px', fontSize: 15, borderRadius: 10, minHeight: 40 },
    lg: { padding: '12px 18px', fontSize: 16, borderRadius: 12, minHeight: 46 },
    icon: { width: 36, height: 36, padding: 0, fontSize: 16, borderRadius: 8 },
  };

  const variants = {
    primary: {
      background: disabled ? '#ffd9c1' : ACCENT,
      color: '#fff',
      fontWeight: 600,
      boxShadow: disabled ? 'none' : '0 6px 18px rgba(16,24,40,0.06)',
      border: '1px solid transparent',
    },
    success: {
      background: disabled ? '#d1f5e3' : '#16a34a',
      color: '#fff',
      fontWeight: 600,
      boxShadow: disabled ? 'none' : '0 6px 18px rgba(16,24,40,0.06)',
      border: '1px solid transparent',
    },
    secondary: {
      background: disabled ? '#f8f9fb' : '#fff',
      color: ACCENT,
      border: `1px solid ${MUTED}`,
      fontWeight: 600,
    },
    danger: {
      background: disabled ? '#fdecea' : DANGER,
      color: '#fff',
      border: '1px solid transparent',
      fontWeight: 600,
    },
    ghost: {
      background: 'transparent',
      color: ACCENT,
      border: '1px solid transparent',
      fontWeight: 600,
    },
    icon: {
      background: '#fff',
      border: `1px solid ${MUTED}`,
      boxShadow: 'none',
    },
  };
  // compute dynamic interactions (hover/focus/active)
  const baseVariant = variants[variant] || variants.primary;

  const interaction = {};
  if (!disabled) {
    if (hover) {
      // hover state
      if (variant === 'primary') interaction.background = ACCENT_HOVER;
      else if (variant === 'danger') interaction.opacity = 0.95;
      else if (variant === 'secondary') interaction.boxShadow = '0 4px 10px rgba(16,24,40,0.04)';
      else interaction.opacity = 0.95;
    }
    if (focus) {
      interaction.boxShadow = (baseVariant.boxShadow || 'none') + ', 0 0 0 4px rgba(255,122,26,0.12)';
    }
    if (active) {
      interaction.transform = 'translateY(1px)';
    }
  } else {
    interaction.opacity = 0.7;
    interaction.pointerEvents = 'none';
  }

  const computed = {
    ...base,
    ...(sizes[size] || sizes.md),
    ...baseVariant,
    ...interaction,
    ...style,
  };

  return (
    <button
      ref={ref}
      type={type}
      title={title}
      aria-label={ariaLabel}
      aria-disabled={disabled}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      className={className}
      style={computed}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => { setHover(false); setActive(false); }}
      onMouseDown={() => setActive(true)}
      onMouseUp={() => setActive(false)}
      onFocus={() => setFocus(true)}
      onBlur={() => { setFocus(false); setActive(false); }}
      {...rest}
    >
      {children}
    </button>
  );
}
