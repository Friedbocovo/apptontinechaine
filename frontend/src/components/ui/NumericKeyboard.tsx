import React from 'react';

interface NumericKeyboardProps {
  onPress: (digit: string) => void;
  onDelete: () => void;
  onBiometric?: () => void;
}

const NumericKeyboard: React.FC<NumericKeyboardProps> = ({ onPress, onDelete, onBiometric }) => {
  const keys = ['1','2','3','4','5','6','7','8','9','','0','⌫'];

  return (
    <div className="grid grid-cols-3 gap-3 w-full max-w-xs mx-auto select-none" translate="no">
      {keys.map((key, i) => {
        if (key === '') {
          return (
            <button
              key={i}
              type="button"
              onClick={onBiometric}
              className="h-14 flex items-center justify-center text-2xl text-gray-400 rounded-2xl"
              aria-label="Biométrie"
            >
              {onBiometric ? '👆' : ''}
            </button>
          );
        }
        if (key === '⌫') {
          return (
            <button
              key={i}
              type="button"
              onClick={onDelete}
              className="h-14 flex items-center justify-center text-2xl font-bold text-gray-600 bg-gray-100 rounded-2xl active:bg-gray-200 transition-colors"
              aria-label="Supprimer"
            >
              ⌫
            </button>
          );
        }
        return (
          <button
            key={i}
            type="button"
            onClick={() => onPress(key)}
            className="h-14 flex items-center justify-center text-2xl font-semibold text-gray-900 bg-white border border-gray-200 rounded-2xl active:bg-gray-100 transition-colors shadow-sm"
            aria-label={key}
          >
            {key}
          </button>
        );
      })}
    </div>
  );
};

export default NumericKeyboard;
