import React from 'react';

export type ProgressVariant = 'primary' | 'success' | 'warning' | 'danger';

interface ProgressBarProps {
  value: number; // 0-100
  variant?: ProgressVariant;
  showLabel?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const variantStyles: Record<ProgressVariant, string> = {
  primary: 'bg-blue-500',
  success: 'bg-green-500',
  warning: 'bg-yellow-500',
  danger: 'bg-red-500',
};

const sizeStyles = {
  sm: 'h-1.5',
  md: 'h-2.5',
  lg: 'h-4',
};

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  variant = 'primary',
  showLabel = false,
  size = 'md',
  className = '',
}) => {
  const normalizedValue = Math.min(100, Math.max(0, value));

  return (
    <div className={`w-full ${className}`}>
      <div className="relative w-full bg-gray-200 rounded-full overflow-hidden">
        <div
          className={`
            ${variantStyles[variant]}
            ${sizeStyles[size]}
            transition-all
            duration-300
            ease-out
          `}
          style={{ width: `${normalizedValue}%` }}
          role="progressbar"
          aria-valuenow={normalizedValue}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>
      {showLabel && (
        <div className="mt-1 text-sm text-gray-600 text-right">{Math.round(normalizedValue)}%</div>
      )}
    </div>
  );
};
