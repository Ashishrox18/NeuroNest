'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// ── BUTTON ────────────────────────────────────────────────────────
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', variant = 'primary', size = 'md', isLoading, leftIcon, rightIcon, children, onAnimationStart, onDragStart, onDragEnd, onDrag, ...props }, ref) => {
    const baseStyles = 'inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0F] disabled:opacity-40 disabled:pointer-events-none cursor-pointer';
    
    const variants = {
      primary: 'bg-gradient-to-r from-[#7C3AED] to-[#06B6D4] text-white hover:opacity-90 shadow-md hover:shadow-lg',
      secondary: 'bg-[#1A1A28] border border-[#2A2A40] text-[#F1F5F9] hover:bg-[#2A2A40] hover:text-white',
      danger: 'bg-gradient-to-r from-[#EF4444] to-[#B91C1C] text-white hover:opacity-90 shadow-md',
      outline: 'bg-transparent border border-[#7C3AED]/40 text-[#7C3AED] hover:bg-[#7C3AED]/10',
      ghost: 'bg-transparent text-[#94A3B8] hover:bg-[#1A1A28] hover:text-[#F1F5F9]',
    };

    const sizes = {
      sm: 'px-3 py-1.5 text-xs gap-1.5',
      md: 'px-4 py-2.5 text-sm gap-2',
      lg: 'px-6 py-3.5 text-md gap-2.5',
    };

    const MotionButton = motion.button as React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { whileTap?: object; ref?: React.Ref<HTMLButtonElement> }>;

    return (
      <MotionButton
        ref={ref}
        whileTap={{ scale: 0.98 }}
        className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
        {...props}
      >
        {isLoading && (
          <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        )}
        {!isLoading && leftIcon && <span className="shrink-0">{leftIcon}</span>}
        <span>{children}</span>
        {!isLoading && rightIcon && <span className="shrink-0">{rightIcon}</span>}
      </MotionButton>
    );
  }
);
Button.displayName = 'Button';

// ── CARD ──────────────────────────────────────────────────────────
export const Card = ({ className = '', children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={`bg-[#1A1A28] border border-[#2A2A40] rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden ${className}`}
    {...props}
  >
    {children}
  </div>
);

export const CardHeader = ({ className = '', children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={`p-5 pb-3 border-b border-[#2A2A40]/40 flex items-center justify-between ${className}`} {...props}>
    {children}
  </div>
);

export const CardContent = ({ className = '', children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={`p-5 ${className}`} {...props}>
    {children}
  </div>
);

export const CardFooter = ({ className = '', children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={`p-5 pt-3 border-t border-[#2A2A40]/40 bg-[#151522]/30 ${className}`} {...props}>
    {children}
  </div>
);

// ── INPUT ─────────────────────────────────────────────────────────
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', label, error, helperText, type = 'text', ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label className="text-xs font-semibold text-[#94A3B8] tracking-wide uppercase">
            {label}
          </label>
        )}
        <input
          ref={ref}
          type={type}
          className={`w-full bg-[#12121A] border rounded-xl px-4 py-3 text-sm text-[#F1F5F9] placeholder-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/50 focus:border-[#7C3AED] transition-all duration-200 ${
            error ? 'border-[#EF4444] focus:ring-[#EF4444]/30' : 'border-[#2A2A40]'
          } ${className}`}
          {...props}
        />
        {error && (
          <p className="text-xs text-[#EF4444] flex items-center gap-1 mt-0.5">
            <span>⚠️</span> {error}
          </p>
        )}
        {!error && helperText && (
          <p className="text-xs text-[#64748B] mt-0.5">{helperText}</p>
        )}
      </div>
    );
  }
);
Input.displayName = 'Input';

// ── BADGE ─────────────────────────────────────────────────────────
interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'muted';
}

export const Badge = ({ className = '', variant = 'primary', children, ...props }: BadgeProps) => {
  const styles = {
    primary: 'bg-[#7C3AED]/10 border border-[#7C3AED]/30 text-[#A78BFA]',
    success: 'bg-[#10B981]/10 border border-[#10B981]/30 text-[#34D399]',
    warning: 'bg-[#F59E0B]/10 border border-[#F59E0B]/30 text-[#FBBF24]',
    danger: 'bg-[#EF4444]/10 border border-[#EF4444]/30 text-[#F87171]',
    info: 'bg-[#06B6D4]/10 border border-[#06B6D4]/30 text-[#22D3EE]',
    muted: 'bg-[#2A2A40]/40 border border-[#2A2A40]/80 text-[#94A3B8]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
};

// ── DIALOG / MODAL ───────────────────────────────────────────────
interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
}

export const Dialog = ({ isOpen, onClose, title, description, children }: DialogProps) => {
  React.useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          {/* Backdrop overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#0A0A0F]/80 backdrop-blur-sm"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: 'spring', damping: 25, stiffness: 350 }}
            className="bg-[#1A1A28] border border-[#2A2A40] rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl relative z-10 flex flex-col"
            role="dialog"
            aria-modal="true"
            aria-labelledby="dialog-title"
          >
            <div className="p-6 border-b border-[#2A2A40]/40">
              <div className="flex items-center justify-between">
                <h2 id="dialog-title" className="text-lg font-bold text-[#F1F5F9] font-display">
                  {title}
                </h2>
                <button
                  onClick={onClose}
                  className="text-[#64748B] hover:text-[#EF4444] transition-colors p-1 rounded-lg hover:bg-[#2A2A40]/30"
                  aria-label="Close dialog"
                >
                  <span className="text-xl">×</span>
                </button>
              </div>
              {description && (
                <p className="text-xs text-[#94A3B8] mt-1.5 leading-relaxed">{description}</p>
              )}
            </div>

            <div className="p-6 overflow-y-auto max-h-[70vh]">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

// ── ALERT ─────────────────────────────────────────────────────────
interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'info' | 'success' | 'warning' | 'error';
  title?: string;
}

export const Alert = ({ className = '', variant = 'info', title, children, ...props }: AlertProps) => {
  const styles = {
    info: 'bg-[#06B6D4]/10 border-[#06B6D4]/30 text-[#22D3EE]',
    success: 'bg-[#10B981]/10 border-[#10B981]/30 text-[#34D399]',
    warning: 'bg-[#F59E0B]/10 border-[#F59E0B]/30 text-[#FBBF24]',
    error: 'bg-[#EF4444]/10 border-[#EF4444]/30 text-[#F87171]',
  };

  const icons = {
    info: '💡',
    success: '✓',
    warning: '⚠️',
    error: '🚨',
  };

  return (
    <div
      role="alert"
      className={`border rounded-2xl p-4 flex gap-3 text-sm leading-relaxed ${styles[variant]} ${className}`}
      {...props}
    >
      <span className="text-lg leading-none shrink-0" aria-hidden="true">
        {icons[variant]}
      </span>
      <div className="flex-1">
        {title && <p className="font-bold mb-1">{title}</p>}
        <div>{children}</div>
      </div>
    </div>
  );
};

// ── TOOLTIP ───────────────────────────────────────────────────────
interface TooltipProps {
  content: string;
  children: React.ReactElement;
}

export const Tooltip = ({ content, children }: TooltipProps) => {
  const [show, setShow] = React.useState(false);

  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
      onFocus={() => setShow(true)}
      onBlur={() => setShow(false)}
    >
      {children}
      <AnimatePresence>
        {show && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 5 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 5 }}
            className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 z-50 bg-[#12121A] border border-[#2A2A40] text-[#F1F5F9] text-[10px] font-semibold px-2 py-1.5 rounded-lg whitespace-nowrap shadow-lg pointer-events-none"
          >
            {content}
            <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-[#2A2A40]" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// ── EMPTY STATE ───────────────────────────────────────────────────
interface EmptyStateProps {
  icon: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState = ({ icon, title, description, action }: EmptyStateProps) => (
  <div className="bg-[#1A1A28] border border-[#2A2A40] rounded-2xl p-8 text-center flex flex-col items-center gap-4 py-12">
    <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-4xl bg-[#12121A] border border-[#2A2A40]/60">
      {icon}
    </div>
    <div>
      <h3 className="text-md font-bold text-[#F1F5F9] font-display">{title}</h3>
      <p className="text-xs text-[#94A3B8] mt-1.5 max-w-sm mx-auto leading-relaxed">{description}</p>
    </div>
    {action && <div className="mt-2">{action}</div>}
  </div>
);

// ── SKELETON ──────────────────────────────────────────────────────
export const Skeleton = ({ className = '', ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={`bg-[#2A2A40]/40 rounded-xl animate-pulse ${className}`}
    {...props}
  />
);

// ── SWITCH (TOGGLE) ───────────────────────────────────────────────
interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
}

export const Switch = ({ checked, onChange, label, description }: SwitchProps) => {
  return (
    <div className="flex items-center justify-between gap-4 py-1">
      {(label || description) && (
        <div className="flex flex-col gap-0.5">
          {label && <span className="text-sm font-semibold text-[#F1F5F9]">{label}</span>}
          {description && <span className="text-xs text-[#94A3B8] leading-normal">{description}</span>}
        </div>
      )}
      <button
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer outline-none focus:ring-2 focus:ring-[#7C3AED]/50 ${
          checked ? 'bg-[#7C3AED]' : 'bg-[#2A2A40]'
        }`}
      >
        <motion.span
          layout
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          className="absolute top-1 left-1 w-4 h-4 rounded-full bg-white"
          style={{ x: checked ? 20 : 0 }}
        />
      </button>
    </div>
  );
};
