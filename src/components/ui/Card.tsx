import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  glass?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  onClick?: () => void;
}

const paddingMap = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-5 md:p-6',
};

const Card: React.FC<CardProps> = ({
  children,
  className = '',
  hover = false,
  padding = 'md',
  onClick,
}) => {
  const base = 'bg-[var(--md-surface-container-low)] rounded-[28px] transition-all duration-200';
  const hoverClass = hover
    ? 'cursor-pointer hover:bg-[var(--md-surface-container)] active:scale-[0.99]'
    : '';

  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      className={`${base} ${paddingMap[padding]} ${hoverClass} ${className}`}
      onClick={onClick}
      {...(onClick ? { type: 'button' as const } : {})}
    >
      {children}
    </Tag>
  );
};

export default Card;
