import type { ShortcutAction, CommandPaletteItem } from '@/types';
import { KEYBOARD_SHORTCUTS } from '@/lib/constants';

type ShortcutHandler = (event: KeyboardEvent) => void;

const shortcutRegistry = new Map<string, ShortcutAction>();
const commandPaletteItems: CommandPaletteItem[] = [];
let globalHandler: ShortcutHandler | null = null;

export function registerShortcut(action: ShortcutAction): void {
  const key = action.keys.join('+').toLowerCase();
  shortcutRegistry.set(key, action);
}

export function unregisterShortcut(keys: string[]): void {
  const key = keys.join('+').toLowerCase();
  shortcutRegistry.delete(key);
}

export function registerCommandPaletteItem(item: CommandPaletteItem): void {
  commandPaletteItems.push(item);
}

export function getCommandPaletteItems(): CommandPaletteItem[] {
  return [...commandPaletteItems];
}

export function initKeyboardShortcuts(): () => void {
  const handler: ShortcutHandler = (event) => {
    // Don't trigger if typing in input/textarea
    const target = event.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
      // Allow Cmd+K for command palette even in inputs
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') {
        return;
      }
    }

    const keys: string[] = [];
    if (event.metaKey) keys.push('meta');
    if (event.ctrlKey) keys.push('ctrl');
    if (event.shiftKey) keys.push('shift');
    if (event.altKey) keys.push('alt');
    keys.push(event.key.toLowerCase());

    const key = keys.join('+');
    const action = shortcutRegistry.get(key);

    if (action) {
      event.preventDefault();
      action.action();
    }
  };

  globalHandler = handler;
  document.addEventListener('keydown', handler);

  return () => {
    if (globalHandler) {
      document.removeEventListener('keydown', globalHandler);
      globalHandler = null;
    }
  };
}

export function formatShortcut(keys: string[]): string {
  return keys
    .map(k => {
      switch (k) {
        case 'meta': return '⌘';
        case 'ctrl': return 'Ctrl';
        case 'shift': return '⇧';
        case 'alt': return '⌥';
        default: return k.toUpperCase();
      }
    })
    .join(' ');
}

// Default shortcuts
export function registerDefaultShortcuts(actions: {
  newAnalysis: () => void;
  openHistory: () => void;
  openFavorites: () => void;
  exportCurrent: () => void;
  openCommandPalette: () => void;
  toggleTheme: () => void;
}): void {
  registerShortcut({
    id: 'new-analysis',
    label: 'New Analysis',
    description: 'Start a new skin tone analysis',
    keys: ['n'],
    action: actions.newAnalysis,
    global: true,
  });

  registerShortcut({
    id: 'open-history',
    label: 'History',
    description: 'Open analysis history',
    keys: ['h'],
    action: actions.openHistory,
    global: true,
  });

  registerShortcut({
    id: 'open-favorites',
    label: 'Favorites',
    description: 'View favorite palettes',
    keys: ['f'],
    action: actions.openFavorites,
    global: true,
  });

  registerShortcut({
    id: 'export-current',
    label: 'Export',
    description: 'Export current result',
    keys: ['e'],
    action: actions.exportCurrent,
    global: true,
  });

  registerShortcut({
    id: 'command-palette',
    label: 'Command Palette',
    description: 'Open command palette',
    keys: ['meta', 'k'],
    action: actions.openCommandPalette,
    global: true,
  });

  registerShortcut({
    id: 'toggle-theme',
    label: 'Toggle Theme',
    description: 'Switch light/dark mode',
    keys: ['meta', 'shift', 'l'],
    action: actions.toggleTheme,
    global: true,
  });

  // Help shortcut
  registerShortcut({
    id: 'help',
    label: 'Help',
    description: 'Show keyboard shortcuts',
    keys: ['?'],
    action: actions.openCommandPalette, // Reuse command palette for help
    global: true,
  });
}

export function getDefaultShortcuts(): ShortcutAction[] {
  return Object.values(KEYBOARD_SHORTCUTS).map(({ keys, label, description }) => ({
    id: label.toLowerCase().replace(/\s+/g, '-'),
    label,
    description,
    keys: [...keys] as string[],
    action: () => {},
    global: true,
  }));
}
