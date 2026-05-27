import { useState, forwardRef } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff } from 'lucide-react';

const FloatingInput = forwardRef(({
  label,
  type = 'text',
  value,
  onChange,
  onFocus,
  onBlur,
  error,
  required,
  className = '',
  ...props
}, ref) => {
  const [isFocused, setIsFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [hasContent, setHasContent] = useState(!!value);

  const handleFocus = (e) => {
    setIsFocused(true);
    onFocus?.(e);
  };

  const handleBlur = (e) => {
    setIsFocused(false);
    setHasContent(!!e.target.value);
    onBlur?.(e);
  };

  const handleChange = (e) => {
    setHasContent(!!e.target.value);
    onChange?.(e);
  };

  const inputType = type === 'password' && showPassword ? 'text' : type;
  const shouldFloat = isFocused || hasContent;

  return (
    <div className={`relative ${className}`}>
      <motion.div
        className="relative"
        initial={false}
        animate={{
          scale: error ? 1.02 : 1,
        }}
        transition={{ duration: 0.2 }}
      >
        <motion.input
          ref={ref}
          type={inputType}
          value={value}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          className={`
            w-full px-4 py-3 pt-6 pb-2 text-foreground bg-background border-2 rounded-xl
            transition-all duration-300 outline-none
            ${error
              ? 'border-error focus:border-error'
              : 'border-border focus:border-primary'
            }
            ${shouldFloat ? 'placeholder-transparent' : 'placeholder-muted-foreground'}
            hover:border-primary/50
          `}
          //  show two time placeholder because of this so i comment it
           // placeholder={shouldFloat ? '' : label}
          {...props}
        />

        {/* Floating Label */}
        <motion.label
          className={`
            absolute left-4 text-sm font-medium pointer-events-none
            ${error ? 'text-error' : shouldFloat ? 'text-primary' : 'text-muted-foreground'}
          `}
          animate={{
            y: shouldFloat ? 2 : 16,
            scale: shouldFloat ? 0.85 : 1,
            x: shouldFloat ? 0 : 0,
          }}
          transition={{
            duration: 0.2,
            ease: "easeOut"
          }}
        >
          {label}
          {required && <span className="text-error ml-1">*</span>}
        </motion.label>

        {/* Password Toggle */}
        {type === 'password' && (
          <motion.button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground transition-colors"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </motion.button>
        )}

        {/* Focus Ring */}
        <motion.div
          className="absolute inset-0 rounded-xl pointer-events-none"
          animate={{
            boxShadow: isFocused
              ? `0 0 0 3px ${error ? 'rgba(239, 68, 68, 0.1)' : 'rgba(59, 130, 246, 0.1)'}`
              : '0 0 0 0px transparent',
          }}
          transition={{ duration: 0.2 }}
        />
      </motion.div>

      {/* Error Message */}
      {error && (
        <motion.p
          className="text-error text-sm mt-1 ml-1"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          {error}
        </motion.p>
      )}
    </div>
  );
});

FloatingInput.displayName = 'FloatingInput';

export default FloatingInput;