'use client';

import * as React from 'react';
import { X, Send, MessageSquare, Sparkles, Loader2, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn, formatRelativeTime } from '@/lib/utils';
import { generateStylistResponse, getQuickReplies, type ChatMessage, type StylistContext } from '@/lib/stylist-chat';
import { useI18n } from '@/lib/i18n';

interface StylistChatProps {
  context: StylistContext;
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

// Generate unique IDs without Date.now() impurity
let idCounter = 0;
const generateId = () => `msg-${++idCounter}-${Math.random().toString(36).slice(2, 9)}`;

// Timestamp helper - called in event handlers, not render
const now = () => Date.now();

const generateWelcomeMessage = (ctx: StylistContext): string => {
  if (ctx.skinDepth && ctx.undertone) {
    return `Hi! I can see you have **${ctx.skinDepth}** skin with **${ctx.undertone}** undertone. What would you like help with today?`;
  }
  return "Hello! I'm your AI Fashion Stylist. Run a skin analysis first, or ask me anything about colors, outfits, or your wardrobe!";
};

export function StylistChat({ context, isOpen, onClose, className }: StylistChatProps) {
  const { t } = useI18n();
  const [messages, setMessages] = React.useState<ChatMessage[]>([]);
  const [input, setInput] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [showQuickReplies, setShowQuickReplies] = React.useState(true);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLTextAreaElement>(null);
  const welcomeShownRef = React.useRef(false);

  // Initialize with welcome message - use ref to avoid setState in effect
  React.useEffect(() => {
    if (isOpen && messages.length === 0 && !welcomeShownRef.current) {
      welcomeShownRef.current = true;
      const welcomeMsg: ChatMessage = {
        id: generateId(),
        role: 'assistant',
        content: generateWelcomeMessage(context),
        timestamp: now(),
      };
      setMessages([welcomeMsg]);
    }
  }, [isOpen, context, messages.length]);

  // Scroll to bottom on new messages
  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input on open
  React.useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const currentInput = input.trim();

    const userMessage: ChatMessage = {
      id: generateId(),
      role: 'user',
      content: currentInput,
      timestamp: now(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setShowQuickReplies(false);
    setIsLoading(true);

    // Simulate thinking delay for more natural feel
    await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 500));

    const response = generateStylistResponse(currentInput, context);

    const assistantMessage: ChatMessage = {
      id: generateId(),
      role: 'assistant',
      content: response,
      timestamp: now(),
    };

    setMessages(prev => [...prev, assistantMessage]);
    setIsLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleQuickReply = (reply: string) => {
    setInput(reply);
    handleSend();
  };

  const copyMessage = (content: string) => {
    navigator.clipboard.writeText(content);
  };

  const quickReplies = getQuickReplies(context);

  if (!isOpen) return null;

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex',
        'bg-black/40 backdrop-blur-sm',
        className
      )}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="chat-title"
    >
      <div
        className="flex-1 max-w-sm md:max-w-md mx-auto my-4 md:my-0 md:mr-0 h-[calc(100vh-2rem)] md:h-full bg-canvas-elevated rounded-xl border border-border shadow-xl overflow-hidden animate-in slide-in-from-right flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand/10 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-brand" />
            </div>
            <div>
              <h2 id="chat-title" className="text-lg font-semibold text-fg">{t('chat.title') || 'Ask Stylist AI'}</h2>
              <p className="text-xs text-fg-muted">
                {context.skinDepth && context.undertone
                  ? `${context.skinDepth} • ${context.undertone} • ${context.contrastLevel || 'medium'}`
                  : t('chat.noAnalysis') || 'No analysis yet'}
              </p>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close chat">
            <X className="h-5 w-5" />
          </Button>
        </div>

        {/* Messages */}
        <ScrollArea className="flex-1 min-h-0">
          <div className="p-4 space-y-4" role="log" aria-live="polite">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  'flex gap-3 animate-in fade-in slide-in-from-bottom-2',
                  message.role === 'user' && 'flex-row-reverse'
                )}
              >
                <div
                  className={cn(
                    'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0',
                    message.role === 'user'
                      ? 'bg-brand text-brand-fg'
                      : 'bg-brand/10 text-brand'
                  )}
                >
                  {message.role === 'user' ? (
                    <span className="text-xs font-medium">
                      {context.gender === 'female' ? '👩' : '👨'}
                    </span>
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                </div>
                <div
                  className={cn(
                    'max-w-[80%] rounded-2xl px-4 py-2.5',
                    message.role === 'user'
                      ? 'bg-brand text-brand-fg rounded-tr-sm'
                      : 'bg-canvas-sunken text-fg rounded-tl-sm'
                  )}
                >
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <p className="whitespace-pre-wrap break-words">{message.content}</p>
                  </div>
                  <div className="flex items-center justify-end gap-2 mt-1.5">
                    <span className="text-[10px] text-fg-subtle">
                      {formatRelativeTime(message.timestamp)}
                    </span>
                    {message.role === 'assistant' && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 p-0 text-[10px]"
                        onClick={() => copyMessage(message.content)}
                        aria-label="Copy message"
                      >
                        <Copy className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex gap-3 animate-in fade-in">
                <div className="w-8 h-8 rounded-full bg-brand/10 flex items-center justify-center flex-shrink-0">
                  <Loader2 className="w-4 h-4 text-brand animate-spin" />
                </div>
                <div className="bg-canvas-sunken rounded-2xl rounded-tl-sm px-4 py-2.5">
                  <div className="flex gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-brand/50 animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 rounded-full bg-brand/50 animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 rounded-full bg-brand/50 animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Quick Replies */}
        {showQuickReplies && quickReplies.length > 0 && !isLoading && (
          <div className="border-t border-border p-3 space-y-2">
            <p className="text-xs text-fg-muted px-1">{t('chat.suggestions') || 'Quick questions:'}</p>
            <div className="flex flex-wrap gap-2">
              {quickReplies.map((reply, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  className="h-auto px-3 py-1.5 text-xs gap-1"
                  onClick={() => handleQuickReply(reply)}
                  disabled={isLoading}
                >
                  {reply}
                </Button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="border-t border-border p-4">
          <div className="flex items-end gap-2">
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={t('chat.placeholder') || 'Ask about colors, outfits, occasions...'}
              disabled={isLoading}
              rows={1}
              maxRows={4}
              className="flex-1 min-h-[44px] max-h-[120px] bg-canvas-sunken border border-border rounded-xl px-4 py-2.5 text-sm text-fg placeholder:text-fg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand resize-none"
              aria-label="Chat input"
            />
            <Button
              variant="primary"
              size="icon"
              className="h-10 w-10 rounded-xl flex-shrink-0"
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
            >
              <Send className="h-5 w-5" />
            </Button>
          </div>
          <p className="text-[10px] text-fg-subtle text-center mt-2">
            {t('chat.disclaimer') || 'AI responses are deterministic suggestions based on your profile. No external API calls.'}
          </p>
        </div>
      </div>
    </div>
  );
}

// Floating chat button
interface ChatButtonProps {
  isOpen: boolean;
  onToggle: () => void;
  hasNewMessage?: boolean;
  className?: string;
}

export function ChatButton({ isOpen, onToggle, hasNewMessage, className }: ChatButtonProps) {
  const { t } = useI18n();

  return (
    <Button
      className={cn(
        'fixed bottom-6 right-6 z-40 md:bottom-24 md:right-6',
        'rounded-full shadow-xl transition-all duration-200',
        isOpen && 'bg-brand/90',
        className
      )}
      onClick={onToggle}
      aria-label={isOpen ? t('chat.close') || 'Close chat' : t('chat.open') || 'Ask Stylist AI'}
      aria-expanded={isOpen}
    >
      <MessageSquare className="h-6 w-6" />
      {hasNewMessage && !isOpen && (
        <span className="absolute -top-1 -right-1 w-5 h-5 bg-error rounded-full text-[10px] font-bold flex items-center justify-center text-white animate-bounce">
          1
        </span>
      )}
      <span className="sr-only">
        {isOpen ? t('chat.close') : t('chat.open')}
      </span>
    </Button>
  );
}