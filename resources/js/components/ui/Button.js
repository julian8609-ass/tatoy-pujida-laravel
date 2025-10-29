import React from 'react';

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
  ...rest
}) {
  const ACCENT = '#ff8a2b';
  const TEAL = '#9be7ff';

  const base = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    border: 'none',
    cursor: disabled ? 'default' : 'pointer',
    transition: 'all 150ms ease',
  };

  const sizes = {
    sm: { padding: '6px 10px', fontSize: 13, borderRadius: 8 },
    md: { padding: '10px 16px', fontSize: 15, borderRadius: 10 },
    lg: { padding: '12px 18px', fontSize: 16, borderRadius: 12 },
    icon: { width: 36, height: 36, padding: 0, fontSize: 16, borderRadius: 8 },
  };

  const variants = {
    primary: {
      background: disabled ? '#ffd9c1' : 'linear-gradient(90deg,#ff8a2b,#ffb86b)',
      color: 'white',
      fontWeight: 700,
      boxShadow: disabled ? 'none' : `0 0 0 6px ${TEAL}22`,
      border: 'none',
    },
    secondary: {
      background: disabled ? '#f8f9fb' : 'white',
      color: ACCENT,
      border: `1px solid #e6eef2`,
    },
    danger: {
      background: disabled ? '#f8e6e6' : 'white',
      color: '#c0392b',
      border: `1px solid #f1c0b0`,
    },
    ghost: {
      background: 'transparent',
      color: ACCENT,
      border: 'none',
    },
    icon: {
      background: 'white',
      border: `1px solid #e6eef2`,
    },
  };

  const computed = {
    ...base,
    ...(sizes[size] || sizes.md),
    ...(variants[variant] || variants.primary),
    ...style,
  };

  return (
    <button
      type={type}
      title={title}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      className={className}
      style={computed}
      {...rest}
    >
      {children}
    </button>
  );
}
