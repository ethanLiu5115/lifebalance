import React from 'react';

interface HeaderProps {
  title?: string;
  leftAction?: React.ReactNode;
  rightAction?: React.ReactNode;
  className?: string;
}

export const Header: React.FC<HeaderProps> = ({
  title = 'LifeBalance',
  leftAction,
  rightAction,
  className = '',
}) => {
  return (
    <header
      className={`
        sticky
        top-0
        z-40
        bg-white
        border-b
        border-gray-200
        shadow-sm
        ${className}
      `}
    >
      <div className="flex items-center justify-between px-4 py-3 max-w-7xl mx-auto">
        {/* Left Action */}
        <div className="flex items-center min-w-[48px]">{leftAction}</div>

        {/* Title */}
        <h1 className="text-xl font-bold text-gray-900 flex-1 text-center">{title}</h1>

        {/* Right Action */}
        <div className="flex items-center justify-end min-w-[48px]">{rightAction}</div>
      </div>
    </header>
  );
};
