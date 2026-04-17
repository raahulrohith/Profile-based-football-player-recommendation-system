import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { KeyboardEventHandler } from "react";

interface SearchableSelectProps {
  label: string;
  value: string;
  options: string[];
  placeholder?: string;
  onChange: (value: string) => void;
  helperText?: string;
  emptyText?: string;
  onClear?: () => void;
}

export function SearchableSelect({
  label,
  value,
  options,
  placeholder,
  onChange,
  helperText,
  emptyText = "No matching players found",
  onClear,
}: SearchableSelectProps) {
  const listId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const filteredOptions = useMemo(() => {
    const query = value.trim().toLowerCase();
    if (!query) {
      return options.slice(0, 12);
    }

    return options.filter((option) => option.toLowerCase().includes(query)).slice(0, 12);
  }, [options, value]);

  const matchCount = useMemo(() => {
    const query = value.trim().toLowerCase();
    if (!query) {
      return options.length;
    }

    return options.filter((option) => option.toLowerCase().includes(query)).length;
  }, [options, value]);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [value]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    window.addEventListener("mousedown", handleClickOutside);
    return () => window.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectOption = (option: string) => {
    onChange(option);
    setIsOpen(false);
  };

  const handleKeyDown: KeyboardEventHandler<HTMLInputElement> = (event) => {
    if (!isOpen && (event.key === "ArrowDown" || event.key === "Enter")) {
      setIsOpen(true);
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlightedIndex((current) => Math.min(current + 1, Math.max(filteredOptions.length - 1, 0)));
      return;
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlightedIndex((current) => Math.max(current - 1, 0));
      return;
    }

    if (event.key === "Enter") {
      event.preventDefault();
      if (filteredOptions[highlightedIndex]) {
        selectOption(filteredOptions[highlightedIndex]);
      }
      return;
    }

    if (event.key === "Escape") {
      setIsOpen(false);
    }
  };

  return (
    <div className="field-group" ref={containerRef}>
      <label htmlFor={listId}>{label}</label>
      <div className={`combobox ${isOpen ? "combobox--open" : ""}`}>
        <input
          id={listId}
          className="input combobox__input"
          value={value}
          placeholder={placeholder}
          onChange={(event) => {
            onChange(event.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          autoComplete="off"
          role="combobox"
          aria-expanded={isOpen}
          aria-controls={`${listId}-options`}
        />
        {value ? (
          <button
            className="combobox__clear"
            type="button"
            onClick={() => {
              onChange("");
              setIsOpen(false);
              onClear?.();
            }}
            aria-label="Clear selected player"
          >
            x
          </button>
        ) : null}
        <button
          className="combobox__toggle"
          type="button"
          onClick={() => setIsOpen((current) => !current)}
          aria-label="Toggle player suggestions"
        >
          v
        </button>
        {isOpen ? (
          <div className="combobox__menu" id={`${listId}-options`} role="listbox">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((option, index) => (
                <button
                  key={option}
                  className={`combobox__option ${index === highlightedIndex ? "combobox__option--active" : ""}`}
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => selectOption(option)}
                >
                  {option}
                </button>
              ))
            ) : (
              <div className="combobox__empty">{emptyText}</div>
            )}
          </div>
        ) : null}
      </div>
      <p className="field-helper">{helperText ?? `${matchCount.toLocaleString()} matches available`}</p>
    </div>
  );
}
