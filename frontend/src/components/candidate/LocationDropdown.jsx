import React, { useState, useRef, useEffect, useMemo } from "react";
import { MapPin, ChevronDown, Check, X, Sparkles } from "lucide-react";

/**
 * Custom searchable location / city combobox dropdown matching JobOne's
 * Gold + Black + White theme across Dark, Light, and System Default modes.
 * Avoids native <datalist> and browser address-autofill popups.
 */
export default function LocationDropdown({
  value = "",
  onChange,
  options = [],
  placeholder = "Select or type location...",
  id,
  ariaLabel,
  inputClassName = "",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
    };
  }, []);

  const filteredOptions = useMemo(() => {
    const q = String(value || "").trim().toLowerCase();
    const unique = Array.from(new Set(options));
    if (!q) return unique;
    return unique.filter((opt) => opt.toLowerCase().includes(q));
  }, [options, value]);

  const exactMatch = useMemo(() => {
    const q = String(value || "").trim().toLowerCase();
    if (!q) return true;
    return options.some((opt) => opt.toLowerCase() === q);
  }, [options, value]);

  const handleSelect = (selected) => {
    if (onChange) onChange(selected);
    setIsOpen(false);
    setHighlightedIndex(-1);
  };

  const handleKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!isOpen) setIsOpen(true);
      setHighlightedIndex((prev) =>
        filteredOptions.length > 0 ? (prev + 1) % filteredOptions.length : -1
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!isOpen) setIsOpen(true);
      setHighlightedIndex((prev) =>
        filteredOptions.length > 0
          ? (prev - 1 + filteredOptions.length) % filteredOptions.length
          : -1
      );
    } else if (e.key === "Enter" && isOpen) {
      e.preventDefault();
      if (highlightedIndex >= 0 && filteredOptions[highlightedIndex]) {
        handleSelect(filteredOptions[highlightedIndex]);
      } else {
        setIsOpen(false);
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative flex items-center">
        <MapPin
          size={15}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--theme-gold)] pointer-events-none shrink-0"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          aria-label={ariaLabel || placeholder}
          autoComplete="new-password"
          value={value}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            if (onChange) onChange(e.target.value);
            setIsOpen(true);
            setHighlightedIndex(-1);
          }}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className={`w-full pl-9 pr-14 py-2.5 rounded-xl bg-[var(--theme-surface-elevated)] border text-[var(--theme-text)] placeholder:[var(--theme-input-placeholder)] text-xs sm:text-sm outline-none transition-all ${
            isOpen
              ? "border-[var(--theme-gold)] ring-1 ring-[var(--theme-gold)]/40"
              : "border-[var(--theme-border)] focus:border-[var(--theme-gold)]"
          } ${inputClassName}`}
        />

        <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-0.5">
          {value && (
            <button
              type="button"
              onClick={() => {
                if (onChange) onChange("");
                setIsOpen(true);
                inputRef.current?.focus();
              }}
              aria-label="Clear location"
              className="p-1 rounded-lg text-[var(--theme-text-muted)] hover:text-[var(--theme-text)] hover:bg-[var(--theme-surface-hover)] transition-colors cursor-pointer"
            >
              <X size={13} />
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setIsOpen((prev) => !prev);
              inputRef.current?.focus();
            }}
            aria-label="Toggle location options"
            className="p-1 rounded-lg text-[var(--theme-text-muted)] hover:text-[var(--theme-text)] transition-colors cursor-pointer"
          >
            <ChevronDown
              size={15}
              className={`transition-transform duration-150 ${isOpen ? "rotate-180 text-[var(--theme-gold)]" : ""}`}
            />
          </button>
        </div>
      </div>

      {isOpen && (
        <div
          role="listbox"
          className="absolute left-0 right-0 mt-1.5 max-h-60 overflow-y-auto rounded-xl bg-[var(--theme-surface)] border border-[var(--theme-border)] shadow-2xl z-50 p-1.5 space-y-0.5"
        >
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option, idx) => {
              const isSelected =
                String(value || "").trim().toLowerCase() === option.toLowerCase();
              const isHighlighted = idx === highlightedIndex;
              return (
                <button
                  key={option}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelect(option);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium text-left transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[var(--theme-gold-surface)] text-[var(--theme-gold)] border border-[var(--theme-gold-border)] font-semibold"
                      : isHighlighted
                      ? "bg-[var(--theme-surface-hover)] text-[var(--theme-text)]"
                      : "text-[var(--theme-text)] hover:bg-[var(--theme-surface-hover)] border border-transparent"
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <MapPin
                      size={12}
                      className={isSelected ? "text-[var(--theme-gold)] shrink-0" : "text-[var(--theme-text-subtle)] shrink-0"}
                    />
                    <span className="truncate">{option}</span>
                  </span>
                  {isSelected && <Check size={13} className="text-[var(--theme-gold)] shrink-0" />}
                </button>
              );
            })
          ) : (
            <div className="px-3 py-2.5 text-xs text-[var(--theme-text-muted)] text-center">
              No matching city in presets
            </div>
          )}

          {String(value || "").trim() && !exactMatch && (
            <div className="pt-1 mt-1 border-t border-[var(--theme-border)]">
              <button
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  handleSelect(String(value).trim());
                }}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-[var(--theme-surface-elevated)] hover:bg-[var(--theme-surface-hover)] text-xs font-semibold text-[var(--theme-text)] border border-[var(--theme-gold-border)] cursor-pointer transition-colors"
              >
                <Sparkles size={12} className="text-[var(--theme-gold)] shrink-0" />
                <span className="truncate">Use &ldquo;{String(value).trim()}&rdquo;</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
