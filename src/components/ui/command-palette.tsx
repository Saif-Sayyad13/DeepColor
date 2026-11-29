'use client';

import * as React from 'react';
import { Search, Keyboard, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { CommandPaletteItem, ShortcutAction } from '@/types';
import { getCommandPaletteItems, getDefaultShortcuts } from '@/lib/shortcuts';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  customItems?: CommandPaletteItem[];
  customShortcuts?: ShortcutAction[];
}

export function CommandPalette({
  isOpen,
  onClose,
  customItems = [],
  customShortcuts = [],
}: CommandPaletteProps) {
  if (!isOpen) return null;

  const [query, setQuery] = React.useState('');
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const itemsRef = React.useRef<HTMLDivElement>(null);

  // Combine default and custom items
  const allItems = React.useMemo(() => {
    const items = [...getCommandPaletteItems(), ...customItems];
    const shortcuts = [...getDefaultShortcuts(), ...customShortcuts];

    // Add shortcut items as commands
    const shortcutItems: CommandPaletteItem[] = shortcuts.map(s => ({
      id: `shortcut-${s.id}`,
      label: s.label,
      description: s.description,
      keys: s.keys,
      action: s.action,
      section: 'Shortcuts',
    }));

    return [...items, ...shortcutItems];
  }, [customItems, customShortcuts]);

  // Filter items based on query
  const filteredItems = React.useMemo(() => {
    if (!query) return allItems;

    const lowerQuery = query.toLowerCase();
    return allItems.filter(item =>
      item.label.toLowerCase().includes(lowerQuery) ||
      item.description.toLowerCase().includes(lowerQuery) ||
      item.keys?.some(k => k.toLowerCase().includes(lowerQuery)) ||
      item.section?.toLowerCase().includes(lowerQuery)
    );
  }, [allItems, query]);

  // Handle keyboard navigation
  React.useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'Escape':
          onClose();
          break;
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex(prev => Math.min(prev + 1, filteredItems.length - 1));
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex(prev => Math.max(prev - 1, 0));
          break;
        case 'Enter':
          e.preventDefault();
          if (filteredItems[selectedIndex]) {
            filteredItems[selectedIndex].action();
            onClose();
          }
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, filteredItems, selectedIndex]);

  // Focus input on open - track previous open state to avoid synchronous setState
  const inputRef = React.useRef<HTMLInputElement>(null);
  const wasOpenRef = React.useRef(false);
  React.useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      wasOpenRef.current = true;
      inputRef.current?.focus();
      setQuery('');
      setSelectedIndex(0);
    } else if (!isOpen) {
      wasOpenRef.current = false;
    }
  }, [isOpen]);

  // Scroll selected item into view
  React.useEffect(() => {
    if (itemsRef.current) {
      const selected = itemsRef.current.querySelector('[data-selected="true"]');
      selected?.scrollIntoView({ block: 'nearest' });
    }
  }, [selectedIndex]);

  // Group items by section (must be before early return for hooks rules)
  const groupedItems = React.useMemo(() => {
    const groups: Record<string, CommandPaletteItem[]> = {};
    filteredItems.forEach(item => {
      const section = item.section || 'Commands';
      if (!groups[section]) groups[section] = [];
      groups[section].push(item);
    });
    return groups;
  }, [filteredItems]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 px-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
    >
      <div
        className="w-full max-w-2xl bg-canvas-elevated rounded-xl border border-border shadow-xl overflow-hidden animate-in fade-in slide-in-from-top-4"
        onClick={e => e.stopPropagation()}
      >
        {/* Search Input */}
        <div className="p-4 border-b border-border">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-fg-subtle" />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Type a command or search..."
              className="w-full h-10 pl-10 pr-10 bg-canvas-sunken border border-border rounded-lg text-fg placeholder:text-fg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              autoComplete="off"
              spellCheck={false}
            />
            <kbd className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-1 text-xs text-fg-subtle bg-canvas-elevated rounded border border-border">
              <Keyboard className="h-3 w-3" />
            </kbd>
          </div>
        </div>

        {/* Results */}
        <ScrollArea className="h-[400px]">
          <div ref={itemsRef} className="p-2" role="listbox">
            {Object.entries(groupedItems).map(([section, items]) => (
              <div key={section} className="space-y-1">
                <div className="px-3 py-2 text-xs font-medium uppercase tracking-wider text-fg-subtle">
                  {section}
                </div>
                {items.map((item, index) => {
                  const isSelected = selectedIndex === index;
                  const globalIndex = filteredItems.indexOf(item);
                  const keys = item.keys ?? [];

                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        item.action();
                        onClose();
                      }}
                      onMouseEnter={() => setSelectedIndex(globalIndex)}
                      className={cn(
                        'w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg',
                        'transition-colors duration-100',
                        'focus-visible:outline-none focus-visible:bg-canvas-sunken',
                        isSelected
                          ? 'bg-canvas-sunken text-fg'
                          : 'text-fg-muted hover:bg-canvas-sunken hover:text-fg'
                      )}
                      role="option"
                      aria-selected={isSelected}
                      data-selected={isSelected}
                      data-index={globalIndex}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">{item.label}</div>
                        <div className="text-xs truncate">{item.description}</div>
                      </div>
                      {keys.length > 0 && (
                        <kbd className="flex items-center gap-1 px-2 py-0.5 text-xs font-mono text-fg-subtle bg-canvas-sunken border border-border rounded">
                          {keys.map((k, i) => (
                            <span key={i} className={cn(
                              'px-1.5 py-0.5 rounded',
                              i === keys.length - 1 ? 'bg-brand/10 text-brand' : ''
                            )}>
                              {k === 'meta' ? '⌘' : k === 'ctrl' ? 'Ctrl' : k === 'shift' ? '⇧' : k === 'alt' ? '⌥' : k.toUpperCase()}
                            </span>
                          ))}
                        </kbd>
                      )}
                      <ChevronRight className="h-4 w-4 text-fg-subtle opacity-0 group-hover:opacity-100 transition-opacity" />
                    </button>
                  );
                })}
              </div>
            ))}

            {filteredItems.length === 0 && (
              <div className="flex flex-col items-center justify-center py-12 text-center text-fg-muted">
                <Search className="h-8 w-8 mb-2 opacity-50" />
                <p>No commands found for &ldquo;{query}&rdquo;</p>
                <p className="text-sm">Try a different search term</p>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Hint */}
        <div className="px-4 py-3 border-t border-border bg-canvas-sunken/50">
          <p className="text-xs text-center text-fg-subtle">
            <kbd className="px-1.5 py-0.5 bg-canvas-elevated border border-border rounded">⌘K</kbd>{' '}
            or <kbd className="px-1.5 py-0.5 bg-canvas-elevated border border-border rounded">Esc</kbd>{' '}
            to close
          </p>
        </div>
      </div>
    </div>
  );
}
