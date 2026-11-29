'use client';

import * as React from 'react';
import { useAdmin } from '@/hooks/use-admin';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import {
  Download,
  RefreshCw,
  Trash2,
  BarChart3,
  Users,
  Clock,
  Zap,
  Database,
  Shield,
  Eye,
  Settings,
  Palette,
  Shirt,
  Sparkles,
  FileText,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export function AdminDashboard() {
  const {
    stats,
    modelStats,
    loading,
    error,
    refreshStats,
    clearAnalytics,
    exportAnalytics,
  } = useAdmin();

  const [expandedProfile, setExpandedProfile] = React.useState<string | null>(null);
  const [activeTab, setActiveTab] = React.useState<string>('overview');

  if (loading) {
    return (
      <Card className="p-8 text-center">
        <div className="flex items-center justify-center gap-3">
          <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin" />
          <span className="text-fg-muted">Loading analytics...</span>
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="p-6 border-error/30">
        <div className="flex items-center gap-3 text-error">
          <Shield className="w-5 h-5" />
          <p>{error}</p>
          <Button variant="ghost" size="sm" onClick={refreshStats}>
            <RefreshCw className="w-4 h-4 mr-1" /> Retry
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-fg">Admin Dashboard</h2>
          <p className="text-fg-muted text-sm">Client-side analytics & performance metrics</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" onClick={exportAnalytics} className="gap-1">
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
          <Button variant="outline" size="sm" onClick={refreshStats} className="gap-1">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Tab Navigation */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview" className="gap-2">
            <BarChart3 className="w-4 h-4" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="profiles" className="gap-2">
            <Users className="w-4 h-4" />
            Profiles
          </TabsTrigger>
          <TabsTrigger value="model" className="gap-2">
            <Zap className="w-4 h-4" />
            Model Performance
          </TabsTrigger>
          <TabsTrigger value="storage" className="gap-2">
            <Database className="w-4 h-4" />
            Storage
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <MetricCard
              icon={<Users className="w-5 h-5 text-brand" />}
              label="Total Profiles"
              value={stats.totalProfiles}
              sublabel={`${stats.activeProfiles} active`}
            />
            <MetricCard
              icon={<Eye className="w-5 h-5 text-success" />}
              label="Total Analyses"
              value={stats.totalAnalyses.toLocaleString()}
              sublabel={`${stats.analysesToday} today`}
            />
            <MetricCard
              icon={<Palette className="w-5 h-5 text-warning" />}
              label="Wardrobe Items"
              value={stats.totalWardrobeItems}
              sublabel={`${stats.avgItemsPerProfile} avg/profile`}
            />
            <MetricCard
              icon={<Shirt className="w-5 h-5 text-brand" />}
              label="Outfits Generated"
              value={stats.totalOutfitsGenerated}
              sublabel={`${stats.avgOutfitsPerSession} avg/session`}
            />
          </div>

          {/* Skin Tone Distribution */}
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold text-fg mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-brand" />
                Skin Tone Distribution
              </h3>
              <div className="space-y-3">
                {Object.entries(stats.skinToneDistribution).map(([depth, count]) => (
                  <SkinToneBar
                    key={depth}
                    label={depth.charAt(0).toUpperCase() + depth.slice(1)}
                    count={count}
                    total={stats.totalAnalyses}
                    color={getSkinDepthColor(depth)}
                  />
                ))}
              </div>
            </div>
          </Card>

          {/* Undertone Distribution */}
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold text-fg mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-brand" />
                Undertone Distribution
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {Object.entries(stats.undertoneDistribution).map(([tone, count]) => (
                  <div key={tone} className="text-center p-4 rounded-xl bg-canvas-sunken/50">
                    <div className="text-3xl font-bold text-fg">{count}</div>
                    <div className="text-sm text-fg-muted capitalize">{tone}</div>
                    <div className="mt-2 h-2 rounded-full bg-canvas-elevated overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${stats.totalAnalyses > 0 ? (count / stats.totalAnalyses) * 100 : 0}%`,
                          backgroundColor: getUndertoneColor(tone),
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* Occasion Usage */}
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold text-fg mb-4 flex items-center gap-2">
                <Shirt className="w-5 h-5 text-brand" />
                Occasion Outfit Requests
              </h3>
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {Object.entries(stats.occasionUsage)
                  .sort(([, a], [, b]) => b - a)
                  .slice(0, 10)
                  .map(([occasion, count]) => (
                    <OccasionBar
                      key={occasion}
                      label={formatOccasionName(occasion)}
                      count={count}
                      total={Object.values(stats.occasionUsage).reduce((a, b) => a + b, 0)}
                    />
                  ))}
              </div>
            </div>
          </Card>

          {/* Language Usage */}
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold text-fg mb-4 flex items-center gap-2">
                <Settings className="w-5 h-5 text-brand" />
                Language Preferences
              </h3>
              <div className="grid grid-cols-3 gap-4">
                {Object.entries(stats.languageUsage).map(([lang, count]) => (
                  <div key={lang} className="text-center p-4 rounded-xl bg-canvas-sunken/50">
                    <div className="text-3xl font-bold text-fg">{count}</div>
                    <div className="text-sm text-fg-muted capitalize">{lang === 'hinglish' ? 'Hinglish' : lang}</div>
                    <div className="mt-2 h-2 rounded-full bg-canvas-elevated overflow-hidden">
                      <div
                        className="h-full rounded-full bg-brand"
                        style={{
                          width: `${stats.totalProfiles > 0 ? (count / stats.totalProfiles) * 100 : 0}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* Gender Distribution */}
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold text-fg mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-brand" />
                Gender / Style Preference
              </h3>
              <div className="grid grid-cols-3 gap-4">
                {Object.entries(stats.genderDistribution).map(([gender, count]) => (
                  <div key={gender} className="text-center p-4 rounded-xl bg-canvas-sunken/50">
                    <div className="text-3xl font-bold text-fg">{count}</div>
                    <div className="text-sm text-fg-muted capitalize">{gender}</div>
                    <div className="mt-2 h-2 rounded-full bg-canvas-elevated overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${stats.totalProfiles > 0 ? (count / stats.totalProfiles) * 100 : 0}%`,
                          backgroundColor: gender === 'male' ? '#3B82F6' : gender === 'female' ? '#EC4899' : '#8B5CF6',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* Danger Zone */}
          <Card className="border-error/30 bg-error/5">
            <div className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-error flex items-center gap-2">
                    <Shield className="w-5 h-5" />
                    Danger Zone
                  </h3>
                  <p className="text-fg-muted text-sm mt-1">These actions are irreversible</p>
                </div>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => {
                    if (confirm('Delete ALL analytics data? This cannot be undone.')) {
                      clearAnalytics();
                    }
                  }}
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear All Analytics
                </Button>
              </div>
            </div>
          </Card>
        </TabsContent>

        {/* Profiles Tab */}
        <TabsContent value="profiles" className="space-y-4">
          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold text-fg mb-4">Profile Details</h3>
              {stats.profileDetails.length === 0 ? (
                <p className="text-fg-muted text-center py-8">No profiles found</p>
              ) : (
                <div className="space-y-4">
                  {stats.profileDetails.map(profile => (
                    <ProfileDetailCard
                      key={profile.id}
                      profile={profile}
                      expanded={expandedProfile === profile.id}
                      onToggle={() => setExpandedProfile(expandedProfile === profile.id ? null : profile.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </Card>
        </TabsContent>

        {/* Model Performance Tab */}
        <TabsContent value="model" className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <MetricCard
              icon={<Zap className="w-5 h-5 text-brand" />}
              label="Avg Inference Time"
              value={`${modelStats.avgInferenceTime}ms`}
              sublabel={`P50: ${modelStats.p50InferenceTime}ms`}
            />
            <MetricCard
              icon={<Clock className="w-5 h-5 text-success" />}
              label="P95 Inference Time"
              value={`${modelStats.p95InferenceTime}ms`}
              sublabel={`Max: ${modelStats.maxInferenceTime}ms`}
            />
            <MetricCard
              icon={<Database className="w-5 h-5 text-warning" />}
              label="Avg Confidence"
              value={`${(modelStats.avgConfidence * 100).toFixed(1)}%`}
              sublabel={`Min: ${(modelStats.minConfidence * 100).toFixed(1)}%`}
            />
            <MetricCard
              icon={<Shield className="w-5 h-5 text-brand" />}
              label="WebGPU Usage"
              value={`${modelStats.webgpuPercentage}%`}
              sublabel={`${modelStats.wasmPercentage}% WASM`}
            />
          </div>

          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold text-fg mb-4">Backend Distribution</h3>
              <div className="space-y-4">
                {Object.entries(modelStats.backendDistribution).map(([backend, count]) => (
                  <BackendBar
                    key={backend}
                    label={backend.toUpperCase()}
                    count={count}
                    total={modelStats.totalInferences}
                    color={backend === 'webgpu' ? '#3B82F6' : backend === 'wasm' ? '#F59E0B' : '#8B5CF6'}
                  />
                ))}
              </div>
            </div>
          </Card>

          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold text-fg mb-4">Confidence Distribution</h3>
              <div className="space-y-3">
                {Object.entries(modelStats.confidenceBuckets).map(([bucket, count]) => (
                  <ConfidenceBar
                    key={bucket}
                    label={bucket}
                    count={count}
                    total={modelStats.totalInferences}
                  />
                ))}
              </div>
            </div>
          </Card>

          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold text-fg mb-4">Recent Inferences</h3>
              <ScrollArea className="max-h-96">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-fg-muted">
                      <th className="text-left p-3">Timestamp</th>
                      <th className="text-left p-3">Backend</th>
                      <th className="text-left p-3">Time (ms)</th>
                      <th className="text-left p-3">Confidence</th>
                      <th className="text-left p-3">Skin Depth</th>
                      <th className="text-left p-3">Undertone</th>
                    </tr>
                  </thead>
                  <tbody>
                    {modelStats.recentInferences.slice(0, 20).map((inf, i) => (
                      <tr key={i} className="border-b border-border/50 hover:bg-canvas-sunken/50">
                        <td className="p-3 font-mono text-fg-muted">{new Date(inf.timestamp).toLocaleString()}</td>
                        <td className="p-3">
                          <Badge variant={inf.backend === 'webgpu' ? 'success' : 'secondary'}>
                            {inf.backend.toUpperCase()}
                          </Badge>
                        </td>
                        <td className="p-3 font-mono text-fg">{inf.inferenceTime}ms</td>
                        <td className="p-3 font-mono text-fg">{(inf.confidence * 100).toFixed(1)}%</td>
                        <td className="p-3 capitalize text-fg">{inf.skinDepth}</td>
                        <td className="p-3 capitalize text-fg">{inf.undertone}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </ScrollArea>
            </div>
          </Card>
        </TabsContent>

        {/* Storage Tab */}
        <TabsContent value="storage" className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <MetricCard
              icon={<Database className="w-5 h-5 text-brand" />}
              label="IndexedDB Size"
              value={formatBytes(stats.storage.indexedDBSize)}
              sublabel={`${stats.storage.indexedDBEntries} entries`}
            />
            <MetricCard
              icon={<Database className="w-5 h-5 text-success" />}
              label="LocalStorage Size"
              value={formatBytes(stats.storage.localStorageSize)}
              sublabel={`${stats.storage.localStorageKeys} keys`}
            />
            <MetricCard
              icon={<Database className="w-5 h-5 text-warning" />}
              label="Model Cache"
              value={formatBytes(stats.storage.modelCacheSize)}
              sublabel={stats.storage.modelCached ? 'Cached' : 'Not cached'}
            />
            <MetricCard
              icon={<FileText className="w-5 h-5 text-brand" />}
              label="Total Exports"
              value={stats.storage.exportCount}
              sublabel={`${stats.storage.lastExport ? new Date(stats.storage.lastExport).toLocaleDateString() : 'Never'}`}
            />
          </div>

          <Card>
            <div className="p-6">
              <h3 className="text-lg font-semibold text-fg mb-4">Storage Breakdown</h3>
              <div className="space-y-3">
                <StorageBar
                  label="Analyses History"
                  size={stats.storage.analysesSize}
                  color="#3B82F6"
                />
                <StorageBar
                  label="Wardrobe Items"
                  size={stats.storage.wardrobeSize}
                  color="#EC4899"
                />
                <StorageBar
                  label="Outfit History"
                  size={stats.storage.outfitsSize}
                  color="#8B5CF6"
                />
                <StorageBar
                  label="Preferences"
                  size={stats.storage.preferencesSize}
                  color="#F59E0B"
                />
                <StorageBar
                  label="Model Cache"
                  size={stats.storage.modelCacheSize}
                  color="#10B981"
                />
              </div>
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Helper Components
function MetricCard({ icon, label, value, sublabel }: { icon: React.ReactNode; label: string; value: string | number; sublabel: string }) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-fg-muted text-sm">{label}</p>
          <p className="text-3xl font-bold text-fg mt-1">{value}</p>
          <p className="text-xs text-fg-muted mt-1">{sublabel}</p>
        </div>
        <div className="p-2 rounded-xl bg-brand/10">{icon}</div>
      </div>
    </Card>
  );
}

function SkinToneBar({ label, count, total, color }: { label: string; count: number; total: number; color: string }) {
  const percentage = total > 0 ? (count / total) * 100 : 0;
  return (
    <div className="flex items-center gap-4">
      <div className="w-24 text-sm text-fg-muted capitalize">{label}</div>
      <div className="flex-1 h-3 rounded-full bg-canvas-elevated overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${percentage}%`, backgroundColor: color }}
        />
      </div>
      <div className="w-20 text-right text-sm font-mono text-fg">
        {count} ({percentage.toFixed(1)}%)
      </div>
    </div>
  );
}

function UndertoneBar({ label, count, total, color }: { label: string; count: number; total: number; color: string }) {
  const percentage = total > 0 ? (count / total) * 100 : 0;
  return (
    <div className="flex flex-col gap-1">
      <div className="flex justify-between text-sm">
        <span className="capitalize text-fg-muted">{label}</span>
        <span className="font-mono text-fg">{count} ({percentage.toFixed(1)}%)</span>
      </div>
      <div className="h-2 rounded-full bg-canvas-elevated overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${percentage}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

function OccasionBar({ label, count, total }: { label: string; count: number; total: number }) {
  const percentage = total > 0 ? (count / total) * 100 : 0;
  return (
    <div className="flex items-center gap-4">
      <div className="w-40 text-sm text-fg-muted">{label}</div>
      <div className="flex-1 h-3 rounded-full bg-canvas-elevated overflow-hidden">
        <div className="h-full rounded-full bg-brand" style={{ width: `${percentage}%` }} />
      </div>
      <div className="w-20 text-right text-sm font-mono text-fg">
        {count} ({percentage.toFixed(1)}%)
      </div>
    </div>
  );
}

function BackendBar({ label, count, total, color }: { label: string; count: number; total: number; color: string }) {
  const percentage = total > 0 ? (count / total) * 100 : 0;
  return (
    <div className="flex items-center gap-4">
      <div className="w-24 text-sm text-fg-muted">{label.toUpperCase()}</div>
      <div className="flex-1 h-3 rounded-full bg-canvas-elevated overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${percentage}%`, backgroundColor: color }} />
      </div>
      <div className="w-20 text-right text-sm font-mono text-fg">
        {count} ({percentage.toFixed(1)}%)
      </div>
    </div>
  );
}

function ConfidenceBar({ label, count, total }: { label: string; count: number; total: number }) {
  const percentage = total > 0 ? (count / total) * 100 : 0;
  const colors: Record<string, string> = {
    '90-100%': '#059669',
    '70-89%': '#10B981',
    '50-69%': '#F59E0B',
    '0-49%': '#DC2626',
  };
  return (
    <div className="flex items-center gap-4">
      <div className="w-24 text-sm text-fg-muted">{label}</div>
      <div className="flex-1 h-3 rounded-full bg-canvas-elevated overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${percentage}%`, backgroundColor: colors[label] || '#64748B' }} />
      </div>
      <div className="w-20 text-right text-sm font-mono text-fg">
        {count} ({percentage.toFixed(1)}%)
      </div>
    </div>
  );
}

function StorageBar({ label, size, color }: { label: string; size: number; color: string }) {
  const total = 1024 * 1024 * 50; // 50MB reference
  const percentage = Math.min((size / total) * 100, 100);
  return (
    <div className="flex items-center gap-4">
      <div className="w-32 text-sm text-fg-muted">{label}</div>
      <div className="flex-1 h-3 rounded-full bg-canvas-elevated overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${percentage}%`, backgroundColor: color }} />
      </div>
      <div className="w-24 text-right text-sm font-mono text-fg">{formatBytes(size)}</div>
    </div>
  );
}

interface AdminProfileDetail {
  id: string;
  name: string;
  email: string;
  isDemo: boolean;
  gender: string;
  analysisCount: number;
  wardrobeCount: number;
  outfitCount: number;
  lastActiveAt: number;
  createdAt: number;
  skinDepth: string;
  undertone: string;
  contrastLevel: string;
  language: string;
  theme: string;
}

function ProfileDetailCard({ profile, expanded, onToggle }: { profile: AdminProfileDetail; expanded: boolean; onToggle: () => void }) {
  return (
    <Card className="overflow-hidden">
      <div className="p-4 flex items-center justify-between cursor-pointer" onClick={onToggle}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-brand/10 flex items-center justify-center">
            <span className="text-brand font-medium">{profile.name.charAt(0).toUpperCase()}</span>
          </div>
          <div>
            <p className="font-medium text-fg">{profile.name}</p>
            <p className="text-sm text-fg-muted">{profile.email}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={profile.isDemo ? 'secondary' : 'success'} className="text-xs">
            {profile.isDemo ? 'Demo' : 'Custom'}
          </Badge>
          <Badge variant="secondary" className="text-xs capitalize">{profile.gender}</Badge>
          {expanded ? <ChevronUp className="w-5 h-5 text-fg-muted" /> : <ChevronDown className="w-5 h-5 text-fg-muted" />}
        </div>
      </div>
      {expanded && (
        <div className="border-t border-border p-4 bg-canvas-sunken/30 animate-slide-down">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-fg-muted">Analyses</p>
              <p className="font-mono text-fg">{profile.analysisCount}</p>
            </div>
            <div>
              <p className="text-fg-muted">Wardrobe Items</p>
              <p className="font-mono text-fg">{profile.wardrobeCount}</p>
            </div>
            <div>
              <p className="text-fg-muted">Outfits Generated</p>
              <p className="font-mono text-fg">{profile.outfitCount}</p>
            </div>
            <div>
              <p className="text-fg-muted">Last Active</p>
              <p className="font-mono text-fg">{new Date(profile.lastActiveAt).toLocaleString()}</p>
            </div>
            <div className="md:col-span-4">
              <p className="text-fg-muted">Skin Tone</p>
              <p className="font-mono text-fg capitalize">{profile.skinDepth} / {profile.undertone} / {profile.contrastLevel}</p>
            </div>
            <div className="md:col-span-4">
              <p className="text-fg-muted">Language</p>
              <p className="font-mono text-fg capitalize">{profile.language === 'hinglish' ? 'Hinglish' : profile.language}</p>
            </div>
            <div className="md:col-span-4">
              <p className="text-fg-muted">Theme</p>
              <p className="font-mono text-fg">{profile.theme}</p>
            </div>
            <div className="md:col-span-4">
              <p className="text-fg-muted">Created</p>
              <p className="font-mono text-fg">{new Date(profile.createdAt).toLocaleString()}</p>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}

function getSkinDepthColor(depth: string): string {
  const colors: Record<string, string> = {
    ivory: '#FFFFF0',
    sand: '#F4E4BC',
    honey: '#E8B45B',
    caramel: '#C68958',
    espresso: '#5D3A2B',
  };
  return colors[depth] || '#64748B';
}

function getUndertoneColor(tone: string): string {
  const colors: Record<string, string> = {
    cool: '#6366F1',
    warm: '#F59E0B',
    neutral: '#84CC16',
    olive: '#65A30D',
  };
  return colors[tone] || '#64748B';
}

function formatOccasionName(occasion: string): string {
  return occasion
    .split('-')
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}