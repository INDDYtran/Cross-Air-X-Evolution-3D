import { useId, type CSSProperties } from 'react';

interface SliderProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step: number;
  suffix?: string;
  format?: (value: number) => string;
  accent?: 'cyan' | 'magenta' | 'amber';
  disabled?: boolean;
}

export function Slider({
  label,
  value,
  onChange,
  min,
  max,
  step,
  suffix = '',
  format,
  accent = 'cyan',
  disabled = false,
}: SliderProps) {
  const id = useId();
  const percent = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));
  const decimals = step < 1 ? 1 : 0;
  const display = format ? format(value) : `${Number(value.toFixed(decimals))}${suffix}`;

  return (
    <div className={`slider-row${disabled ? ' is-disabled' : ''}`} data-accent={accent}>
      <div className="slider-head">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id}>{display}</output>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(Number(event.target.value))}
        style={{ '--pct': `${percent}%` } as CSSProperties}
      />
    </div>
  );
}
