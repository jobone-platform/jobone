import React, { useState, useRef, useEffect, useMemo } from "react";
import { Search, Plus, X, Check, Sparkles } from "lucide-react";
import { SKILL_CATEGORIES } from "../../data/skillsCatalog";

/**
 * Categorized, searchable multi-select Skills dropdown with removable chips
 * and custom skill support. Adapts cleanly to Dark, Light, and Default themes.
 */
export default function SkillSelector({
  selectedSkills = [],
  onAddSkill,
  onRemoveSkill,
  placeholder = "Search skills (e.g., React, Python, SQL, AWS)...",
}) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const normalizedSelected = useMemo(
    () => new Set((selectedSkills || []).map((s) => String(s).trim().toLowerCase())),
    [selectedSkills]
  );

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    return SKILL_CATEGORIES.map((group) => ({
      category: group.category,
      skills: group.skills.filter((skill) => {
        const matchesQuery = !q || skill.toLowerCase().includes(q);
        return matchesQuery;
      }),
    })).filter((group) => group.skills.length > 0);
  }, [query]);

  const totalMatches = filteredCategories.reduce((acc, g) => acc + g.skills.length, 0);

  const handleToggleOrSelect = (skillName) => {
    const trimmed = skillName.trim();
    if (!trimmed) return;
    if (normalizedSelected.has(trimmed.toLowerCase())) {
      const existing = selectedSkills.find(
        (s) => s.trim().toLowerCase() === trimmed.toLowerCase()
      );
      if (existing && onRemoveSkill) onRemoveSkill(existing);
    } else if (onAddSkill) {
      onAddSkill(trimmed);
    }
    setQuery("");
    inputRef.current?.focus();
  };

  const handleAddCustom = () => {
    const trimmed = query.trim();
    if (!trimmed) return;
    if (!normalizedSelected.has(trimmed.toLowerCase()) && onAddSkill) {
      onAddSkill(trimmed);
    }
    setQuery("");
    inputRef.current?.focus();
  };

  const exactMatchExists = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return SKILL_CATEGORIES.some((g) =>
      g.skills.some((s) => s.toLowerCase() === q)
    );
  }, [query]);

  return (
    <div ref={containerRef} className="space-y-4">
      {/* Searchable Input & Dropdown Container */}
      <div className="relative">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search
              size={15}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--theme-text-muted)] pointer-events-none"
            />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onFocus={() => setIsOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setIsOpen(true);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  if (query.trim()) {
                    handleAddCustom();
                  }
                } else if (e.key === "Escape") {
                  setIsOpen(false);
                }
              }}
              placeholder={placeholder}
              aria-label="Search or add skills"
              aria-expanded={isOpen}
              className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-[var(--theme-input-bg)] border border-[var(--theme-border)] text-[var(--theme-text)] placeholder-[var(--theme-input-placeholder)] text-xs sm:text-sm outline-none focus:border-[var(--theme-gold)] transition-colors"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--theme-text-muted)] hover:text-[var(--theme-text)] cursor-pointer"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {query.trim() && !normalizedSelected.has(query.trim().toLowerCase()) && (
            <button
              type="button"
              onClick={handleAddCustom}
              className="px-4 py-2.5 rounded-xl bg-[var(--theme-gold)] hover:bg-[var(--theme-gold-bright)] text-black font-bold text-xs flex items-center gap-1.5 shrink-0 cursor-pointer shadow-xs transition-colors"
            >
              <Plus size={14} />
              <span>Add</span>
            </button>
          )}
        </div>

        {/* Searchable Categorized Dropdown */}
        {isOpen && (
          <div className="absolute left-0 right-0 mt-2 max-h-72 overflow-y-auto rounded-2xl bg-[var(--theme-surface)] border border-[var(--theme-border)] shadow-2xl z-40 p-2 space-y-2">
            {totalMatches > 0 ? (
              filteredCategories.map((group) => (
                <div key={group.category} className="space-y-1">
                  <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[var(--theme-gold)] bg-[var(--theme-surface-elevated)]/60 rounded-lg">
                    {group.category}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
                    {group.skills.map((skill) => {
                      const isSelected = normalizedSelected.has(skill.toLowerCase());
                      return (
                        <button
                          key={skill}
                          type="button"
                          onClick={() => handleToggleOrSelect(skill)}
                          className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-left transition-colors cursor-pointer ${
                            isSelected
                              ? "bg-[var(--theme-gold-surface)] text-[var(--theme-gold)] border border-[var(--theme-gold-border)] font-semibold"
                              : "text-[var(--theme-text)] hover:bg-[var(--theme-surface-hover)] border border-transparent"
                          }`}
                        >
                          <span className="truncate">{skill}</span>
                          {isSelected ? (
                            <Check size={13} className="shrink-0 text-[var(--theme-gold)]" />
                          ) : (
                            <Plus size={13} className="shrink-0 text-[var(--theme-text-subtle)]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            ) : (
              <div className="py-5 px-4 text-center space-y-2">
                <p className="text-xs font-semibold text-[var(--theme-text)]">
                  No matching skills found for "{query}"
                </p>
                <p className="text-[11px] text-[var(--theme-text-muted)]">
                  You can add it as a custom skill below.
                </p>
              </div>
            )}

            {/* Custom Skill Option */}
            {query.trim() && !exactMatchExists && !normalizedSelected.has(query.trim().toLowerCase()) && (
              <div className="pt-2 border-t border-[var(--theme-border)]">
                <button
                  type="button"
                  onClick={handleAddCustom}
                  className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-[var(--theme-surface-elevated)] hover:bg-[var(--theme-surface-hover)] text-xs font-semibold text-[var(--theme-text)] border border-[var(--theme-gold-border)] cursor-pointer transition-colors"
                >
                  <span className="flex items-center gap-2">
                    <Sparkles size={13} className="text-[var(--theme-gold)]" />
                    Add custom skill: "{query.trim()}"
                  </span>
                  <Plus size={13} className="text-[var(--theme-gold)]" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Selected Skill Tags / Chips */}
      <div className="p-4 rounded-xl bg-[var(--theme-surface-elevated)]/40 border border-[var(--theme-border)]">
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[11px] font-semibold text-[var(--theme-text-muted)] uppercase tracking-wider">
            Selected Skills ({selectedSkills.length})
          </span>
          {selectedSkills.length > 0 && (
            <span className="text-[11px] text-[var(--theme-text-subtle)]">
              Click × to remove
            </span>
          )}
        </div>

        {selectedSkills.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {selectedSkills.map((skill, idx) => (
              <span
                key={`${skill}-${idx}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[var(--theme-surface)] border border-[var(--theme-gold-border)] text-xs font-semibold text-[var(--theme-text)] shadow-2xs"
              >
                <span>{skill}</span>
                <button
                  type="button"
                  onClick={() => onRemoveSkill && onRemoveSkill(skill)}
                  aria-label={`Remove ${skill}`}
                  className="text-[var(--theme-text-muted)] hover:text-rose-400 transition-colors cursor-pointer rounded-full p-0.5"
                >
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        ) : (
          <p className="text-xs text-[var(--theme-text-muted)] text-center py-3">
            No skills selected yet. Search above to pick from categories or add your own.
          </p>
        )}
      </div>
    </div>
  );
}
