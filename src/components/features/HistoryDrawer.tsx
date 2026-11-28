'use client';

import * as React from 'react';
import { X, Download, Trash2, Filter, Search, ChevronDown, Tag, Calendar, ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { cn, formatRelativeTime, getTextColorForBackground } from '@/lib/utils';
import { ColorSwatch } from '@/components/features/ColorSwatch';
import { ToneBadge } from '@/components/features/ToneBadge';
import type { AnalysisResult, SkinDepth, HistoryFilters } from '@/types';
import { SKIN_DEPTHS, SKIN_DEPTH_ORDER } from '@/types';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';

/**
 * Safely resolve skin depth key from analysis record, handling legacy 'skinTone' property
 * and providing a guaranteed fallback to 'honey' with valid toneInfo.
 */
function getToneInfo(analysis: AnalysisResult): { hex: string; borderHex: string; name: string } {
  const depthKey = (analysis.skinDepth ?? (analysis as any).skinTone ?? 'honey').toLowerCase() as SkinDepth;
  return SKIN_DEPTHS[depthKey] ?? SKIN_DEPTHS.honey;
}

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  analyses: AnalysisResult[];
  loading: boolean;
  filters: HistoryFilters;
  onFiltersChange: (filters: Partial<HistoryFilters>) => void;
  onDelete: (id: string) => void;
  onExport: (analysis: AnalysisResult, format: 'json' | 'csv' | 'png' | 'pdf') => void;
  onView: (analysis: AnalysisResult) => void;
  className?: string;
}

export function HistoryDrawer({
  isOpen,
  onClose,
  analyses,
  loading,
  filters,
  onFiltersChange,
  onDelete,
  onExport,
  onView,
  className,
}: HistoryDrawerProps) {
  const [expandedId, setExpandedId] = React.useState<string | null>(null);

  const skinDepthOptions = ['all', ...SKIN_DEPTH_ORDER] as const;
  const dateRangeOptions = ['all', 'today', 'week', 'month'] as const;
  const sortOptions = ['newest', 'oldest', 'confidence'] as const;

  const groupedAnalyses = React.useMemo(() => {
    const groups: Record<string, AnalysisResult[]> = {};
    analyses.forEach(analysis => {
      const date = new Date(analysis.timestamp).toLocaleDateString();
      if (!groups[date]) groups[date] = [];
      groups[date].push(analysis);
    });
    return groups;
  }, [analyses]);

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
      aria-labelledby="history-title"
    >
      <div
        className="flex-1 max-w-3xl mx-auto my-4 md:my-0 md:ml-auto h-[calc(100vh-2rem)] md:h-full bg-canvas-elevated rounded-xl border border-border shadow-xl overflow-hidden animate-in slide-in-from-right"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-border">
          <h2 id="history-title" className="text-lg font-semibold text-fg">Analysis History</h2>
          <div className="flex items-center gap-2">
            <span className="text-sm text-fg-muted">
              {analyses.length} {analyses.length === 1 ? 'analysis' : 'analyses'}
            </span>
            <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close history">
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="p-4 border-b border-border space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            {/* Search */}
            <div className="relative flex-1 min-w-[200px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-fg-subtle" />
              <input
                type="text"
                placeholder="Search..."
                value={filters.search}
                onChange={e => onFiltersChange({ search: e.target.value })}
                className="w-full h-9 pl-10 pr-4 bg-canvas-sunken border border-border rounded-lg text-sm text-fg placeholder:text-fg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              />
            </div>

            {/* Skin Depth Filter */}
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <Button variant="outline" size="sm" className="gap-1 min-w-[140px] justify-between">
                  <Filter className="h-4 w-4" />
                  <span>{filters.skinDepth === 'all' ? 'All Depths' : SKIN_DEPTHS[filters.skinDepth].name}</span>
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Content className="min-w-[160px]">
                {skinDepthOptions.map(depth => (
                  <DropdownMenu.Item
                    key={depth}
                    onSelect={() => onFiltersChange({ skinDepth: depth })}
                    className={filters.skinDepth === depth ? 'bg-brand/10 text-brand' : ''}
                  >
                    {depth === 'all' ? 'All Depths' : SKIN_DEPTHS[depth].name}
                  </DropdownMenu.Item>
                ))}
              </DropdownMenu.Content>
            </DropdownMenu.Root>

            {/* Date Range Filter */}
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <Button variant="outline" size="sm" className="gap-1 min-w-[140px] justify-between">
                  <Calendar className="h-4 w-4" />
                  <span>
                    {filters.dateRange === 'all' ? 'All Time' :
                     filters.dateRange === 'today' ? 'Today' :
                     filters.dateRange === 'week' ? 'This Week' : 'This Month'}
                  </span>
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Content className="min-w-[160px]">
                {dateRangeOptions.map(range => (
                  <DropdownMenu.Item
                    key={range}
                    onSelect={() => onFiltersChange({ dateRange: range })}
                    className={filters.dateRange === range ? 'bg-brand/10 text-brand' : ''}
                  >
                    {range === 'all' ? 'All Time' : range.charAt(0).toUpperCase() + range.slice(1)}
                  </DropdownMenu.Item>
                ))}
              </DropdownMenu.Content>
            </DropdownMenu.Root>

            {/* Sort Filter */}
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <Button variant="outline" size="sm" className="gap-1 min-w-[140px] justify-between">
                  <ArrowUpDown className="h-4 w-4" />
                  <span>
                    {filters.sortBy === 'newest' ? 'Newest' :
                     filters.sortBy === 'oldest' ? 'Oldest' : 'Confidence'}
                  </span>
                  <ChevronDown className="h-4 w-4" />
                </Button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Content className="min-w-[160px]">
                {sortOptions.map(sort => (
                  <DropdownMenu.Item
                    key={sort}
                    onSelect={() => onFiltersChange({ sortBy: sort })}
                    className={filters.sortBy === sort ? 'bg-brand/10 text-brand' : ''}
                  >
                    {sort.charAt(0).toUpperCase() + sort.slice(1)}
                  </DropdownMenu.Item>
                ))}
              </DropdownMenu.Content>
            </DropdownMenu.Root>
          </div>
        </div>

        {/* Results */}
        <ScrollArea className="flex-1">
          <div className="p-4 space-y-6">
            {loading ? (
              <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-brand border-t-transparent" />
              </div>
            ) : analyses.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-center text-fg-muted">
                <Tag className="h-12 w-12 text-fg-subtle/50 mb-4" />
                <h3 className="text-lg font-medium text-fg mb-1">No analyses yet</h3>
                <p className="text-sm">Upload an image or use the camera to get started</p>
              </div>
            ) : (
              <>
                {Object.entries(groupedAnalyses).map(([date, items]) => (
                  <div key={date} className="space-y-3">
                    <div className="flex items-center gap-3 text-sm text-fg-muted">
                      <span className="w-8 h-px bg-border" />
                      <span className="font-medium px-2">{date}</span>
                      <span className="w-8 h-px bg-border" />
                    </div>
                    <div className="space-y-2">
                      {items.map(analysis => {
                        const toneInfo = getToneInfo(analysis);
                        const isExpanded = expandedId === analysis.id;

                        return (
                          <Card
                            key={analysis.id}
                            className={cn(
                              'overflow-hidden transition-all duration-200',
                              'hover:shadow-md',
                              isExpanded && 'ring-2 ring-brand/20'
                            )}
                          >
                            <button
                              onClick={() => setExpandedId(isExpanded ? null : analysis.id)}
                              className="w-full p-3 flex items-center gap-4 hover:bg-canvas-sunken transition-colors"
                            >
                              <div
                                className="w-12 h-12 rounded-lg border flex-shrink-0"
                                style={{
                                  backgroundColor: toneInfo.hex,
                                  borderColor: toneInfo.borderHex,
                                }}
                              />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2">
                                  <ToneBadge skinTone={analysis.skinDepth} size="sm" showConfidence={analysis.confidence} />
                                  <span className="text-sm text-fg-muted">
                                    {formatRelativeTime(analysis.timestamp)}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 mt-1">
                                  <span className="text-xs font-mono text-fg-subtle">
                                    {analysis.metadata.processingTime.toFixed(0)}ms
                                  </span>
                                  <span className="text-xs text-fg-subtle capitalize">
                                    {analysis.metadata.computeBackend}
                                  </span>
                                  {analysis.tags && analysis.tags.length > 0 && (
                                    <Tag className="h-4 w-4 text-fg-subtle/50" />
                                  )}
                                </div>
                              </div>
                              <ChevronDown
                                className={cn(
                                  'h-5 w-5 text-fg-subtle transition-transform',
                                  isExpanded && 'rotate-180'
                                )}
                              />
                            </button>

                            {isExpanded && (
                              <div className="border-t border-border bg-canvas-sunken p-4 animate-in slide-in-from-top-2">
                                <div className="grid gap-4">
                                  {/* Palette Preview */}
                                  <div>
                                    <h4 className="text-xs font-medium text-fg-muted uppercase tracking-wider mb-2">Palette</h4>
                                    <div className="flex flex-wrap gap-2">
                                      {analysis.palette.all.map((color, i) => (
                                        <ColorSwatch
                                          key={color}
                                          color={color}
                                          size="sm"
                                          showLabel={false}
                                          showHex={false}
                                        />
                                      ))}
                                    </div>
                                  </div>

                                  {/* Actions */}
                                  <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
                                    <Button variant="ghost" size="sm" onClick={() => onView(analysis)} className="gap-1">
                                      <Tag className="h-4 w-4" />
                                      View Details
                                    </Button>
                                    <DropdownMenu.Root>
                                      <DropdownMenu.Trigger asChild>
                                        <Button variant="outline" size="sm" className="gap-1">
                                          <Download className="h-4 w-4" />
                                          Export
                                        </Button>
                                      </DropdownMenu.Trigger>
                                      <DropdownMenu.Content className="min-w-[160px]">
                                        <DropdownMenu.Item onClick={() => onExport(analysis, 'json')}>
                                          Export JSON
                                        </DropdownMenu.Item>
                                        <DropdownMenu.Item onClick={() => onExport(analysis, 'csv')}>
                                          Export CSV
                                        </DropdownMenu.Item>
                                        <DropdownMenu.Separator />
                                        <DropdownMenu.Item onClick={() => onExport(analysis, 'png')}>
                                          Download PNG
                                        </DropdownMenu.Item>
                                        <DropdownMenu.Item onClick={() => onExport(analysis, 'pdf')}>
                                          Download PDF
                                        </DropdownMenu.Item>
                                      </DropdownMenu.Content>
                                    </DropdownMenu.Root>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => onDelete(analysis.id)}
                                      className="gap-1 text-error hover:text-error hover:bg-error/10"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                      Delete
                                    </Button>
                                  </div>
                                </div>
                              </div>
                            )}
                          </Card>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
