import { useState, useRef, useEffect, useCallback } from 'react';

interface AutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  options?: string[];
  fetchOptions?: (query: string) => Promise<string[]>;
  placeholder?: string;
  label?: string;
  className?: string;
  disabled?: boolean;
  loading?: boolean;
  debounceMs?: number;
}

export default function Autocomplete({
  value,
  onChange,
  options,
  fetchOptions,
  placeholder,
  label,
  className = '',
  disabled = false,
  loading: externalLoading = false,
  debounceMs = 300,
}: AutocompleteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [filteredOptions, setFilteredOptions] = useState<string[]>([]);
  const [internalLoading, setInternalLoading] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const debounceTimerRef = useRef<NodeJS.Timeout>();

  const loading = externalLoading || internalLoading;

  // Handle async fetching with debounce
  const fetchAsyncOptions = useCallback(async (query: string) => {
    if (!fetchOptions) return;

    if (query.length < 1) {
      setFilteredOptions([]);
      setIsOpen(false);
      return;
    }

    setInternalLoading(true);
    try {
      const results = await fetchOptions(query);
      setFilteredOptions(results.slice(0, 8));
      setIsOpen(results.length > 0 && document.activeElement === inputRef.current);
    } catch (error) {
      console.error('Error fetching options:', error);
      setFilteredOptions([]);
    } finally {
      setInternalLoading(false);
    }
  }, [fetchOptions]);

  // Handle static options filtering
  useEffect(() => {
    if (fetchOptions) return; // Skip if using async fetch

    if (value && value.length >= 1 && options) {
      const filtered = options.filter(opt =>
        opt.toLowerCase().includes(value.toLowerCase())
      ).slice(0, 8);
      setFilteredOptions(filtered);
      setIsOpen(filtered.length > 0 && document.activeElement === inputRef.current);
    } else {
      setFilteredOptions([]);
      setIsOpen(false);
    }
  }, [value, options, fetchOptions]);

  // Handle async fetching with debounce
  useEffect(() => {
    if (!fetchOptions) return;

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = setTimeout(() => {
      fetchAsyncOptions(value);
    }, debounceMs);

    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [value, fetchAsyncOptions, debounceMs]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (option: string) => {
    onChange(option);
    setIsOpen(false);
    inputRef.current?.blur();
  };

  const handleFocus = () => {
    if (filteredOptions.length > 0) {
      setIsOpen(true);
    } else if (fetchOptions && value.length >= 1) {
      fetchAsyncOptions(value);
    }
  };

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      {label && (
        <label className="block text-sm font-medium mb-2" style={{ color: 'var(--color-text)' }}>
          {label}
        </label>
      )}
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={handleFocus}
          placeholder={placeholder}
          disabled={disabled}
          className="w-full px-4 py-3 rounded-xl border-2 focus:outline-none transition-all"
          style={{
            backgroundColor: 'var(--color-background)',
            borderColor: isOpen ? 'var(--color-primary)' : 'var(--color-border)',
            color: 'var(--color-text)',
          }}
        />
        {loading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div
              className="w-4 h-4 rounded-full border-2 border-t-transparent animate-spin"
              style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }}
            />
          </div>
        )}
      </div>
      {isOpen && filteredOptions.length > 0 && (
        <div
          className="absolute z-50 w-full mt-1 rounded-xl shadow-lg overflow-hidden max-h-60 overflow-y-auto"
          style={{ backgroundColor: 'var(--color-card)', border: '1px solid var(--color-border)' }}
        >
          {filteredOptions.map((option, index) => (
            <button
              key={index}
              type="button"
              onClick={() => handleSelect(option)}
              className="w-full px-4 py-2 text-left text-sm hover:opacity-80 transition-colors"
              style={{
                backgroundColor: 'var(--color-card)',
                color: 'var(--color-text)',
                borderBottom: index < filteredOptions.length - 1 ? '1px solid var(--color-border)' : 'none',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--color-sidebar-hover)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'var(--color-card)';
              }}
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
