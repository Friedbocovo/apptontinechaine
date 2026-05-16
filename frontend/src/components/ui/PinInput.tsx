import React, { useRef, useEffect } from 'react';

interface PinInputProps {
  length?: number;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  disabled?: boolean;
}

const PinInput: React.FC<PinInputProps> = ({
  length = 6, value, onChange, error, disabled = false
}) => {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const digits = value.split('').slice(0, length);
  while (digits.length < length) digits.push('');

  const handleChange = (index: number, val: string) => {
    const digit = val.replace(/\D/g, '').slice(-1);
    const newDigits = [...digits];
    newDigits[index] = digit;
    onChange(newDigits.join(''));
    if (digit && index < length - 1) {
      inputs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length);
    onChange(pasted.padEnd(length, '').slice(0, length));
    inputs.current[Math.min(pasted.length, length - 1)]?.focus();
  };

  return (
    <div>
      <div className="flex gap-3 justify-center" translate="no">
        {digits.map((digit, i) => (
          <input
            key={i}
            ref={el => { inputs.current[i] = el; }}
            type="password"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={e => handleChange(i, e.target.value)}
            onKeyDown={e => handleKeyDown(i, e)}
            onPaste={handlePaste}
            disabled={disabled}
            className={[
              'w-12 h-14 text-center text-2xl font-bold border-2 rounded-xl',
              'focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary',
              'transition-all duration-200',
              error ? 'border-danger' : digit ? 'border-primary' : 'border-gray-300',
              disabled ? 'opacity-50 cursor-not-allowed' : '',
            ].join(' ')}
            aria-label={`Chiffre ${i + 1}`}
          />
        ))}
      </div>
      {error && <p className="mt-2 text-sm text-danger text-center">{error}</p>}
    </div>
  );
};

export default PinInput;
