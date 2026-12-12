'use client';

import * as React from 'react';
import { useProfile, useOnboarding } from '@/hooks/use-profile';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import {
  User,
  LogOut,
  RotateCcw,
  Trash2,
  Settings,
  Plus,
  Shield,
  Loader2,
  Globe,
  X,
} from 'lucide-react';
import { OnboardingGate } from '@/components/features/OnboardingGate';
import { useI18n } from '@/lib/i18n';

export function ProfileSwitcher() {
  const { t, language, setLanguage } = useI18n();
  const {
    profiles,
    activeProfile,
    loading,
    switchProfile,
    editProfile,
    removeProfile,
    resetDemo,
    exportData,
    deleteData,
  } = useProfile();
  const { state: onboardingState, setPath } = useOnboarding();

  const [showOnboarding, setShowOnboarding] = React.useState(false);
  const [editingProfileId, setEditingProfileId] = React.useState<string | null>(null);
  const [editForm, setEditForm] = React.useState({ name: '', gender: 'unisex' as 'male' | 'female' | 'unisex' });
  const [deletingProfileId, setDeletingProfileId] = React.useState<string | null>(null);
  const [exportingProfileId, setExportingProfileId] = React.useState<string | null>(null);

  const handleOnboardingComplete = React.useCallback((profileId: string) => {
    setShowOnboarding(false);
    setPath('welcome'); // Reset onboarding state
  }, [setPath]);

  if (loading) {
    return (
      <div className="w-10 h-10 rounded-full bg-canvas-sunken animate-pulse" />
    );
  }

  const handleEditClick = (profile: typeof profiles[0]) => {
    setEditForm({ name: profile.name, gender: profile.gender });
    setEditingProfileId(profile.id);
  };

  const handleSaveEdit = async () => {
    if (!editingProfileId) return;
    await editProfile(editingProfileId, editForm);
    setEditingProfileId(null);
  };

  const handleDeleteClick = (profileId: string) => {
    setDeletingProfileId(profileId);
  };

  const handleConfirmDelete = async () => {
    if (!deletingProfileId) return;
    await removeProfile(deletingProfileId);
    setDeletingProfileId(null);
  };

  const handleExportClick = async (profileId: string) => {
    setExportingProfileId(profileId);
    try {
      const data = await exportData(profileId);
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `deepcolor-export-${Date.now()}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      console.error('Export failed:', e);
    }
    setExportingProfileId(null);
  };

  const handleDeleteAllData = async (profileId: string) => {
    if (!confirm('Delete ALL data for this profile? This cannot be undone.')) return;
    await deleteData(profileId);
  };

  const handleResetDemo = async (profileId: string) => {
    if (!confirm('Reset this demo profile? All customizations will be lost.')) return;
    await resetDemo(profileId);
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const isDemo = activeProfile?.isDemo;

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="relative h-10 w-10 rounded-full overflow-hidden"
            aria-label="Profile menu"
          >
            <Avatar className="h-10 w-10">
              {activeProfile?.imageDataUrl ? (
                <AvatarImage src={activeProfile.imageDataUrl} alt={activeProfile.name} />
              ) : (
                <AvatarFallback className="bg-brand/10 text-brand text-sm font-medium">
                  {getInitials(activeProfile?.name || 'U')}
                </AvatarFallback>
              )}
            </Avatar>
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent className="w-64 min-w-[280px]" align="end" forceMount>
          {activeProfile && (
            <>
              <DropdownMenuLabel className="flex items-center gap-2 px-2 py-1">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="bg-brand/10 text-brand text-xs font-medium">
                    {getInitials(activeProfile.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-fg truncate">{activeProfile.name}</p>
                  <p className="text-xs text-fg-muted truncate">{activeProfile.email}</p>
                </div>
                {activeProfile.isDemo && (
                  <span className="text-xs px-2 py-0.5 bg-brand/10 text-brand rounded-full">
                    {t('profile.demoBadge')}
                  </span>
                )}
              </DropdownMenuLabel>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                onClick={() => handleEditClick(activeProfile)}
                className="flex items-center gap-2"
                inset
              >
                <Settings className="w-4 h-4" />
                {t('profile.editProfileMenu')}
              </DropdownMenuItem>

              {activeProfile.isDemo && (
                <DropdownMenuItem
                  onClick={() => handleResetDemo(activeProfile.id)}
                  className="flex items-center gap-2 text-warning"
                  inset
                >
                  <RotateCcw className="w-4 h-4" />
                  {t('profile.resetDemoMenu')}
                </DropdownMenuItem>
              )}

              <DropdownMenuItem
                onClick={() => handleExportClick(activeProfile.id)}
                disabled={exportingProfileId === activeProfile.id}
                className="flex items-center gap-2"
                inset
              >
                {exportingProfileId === activeProfile.id ? (
                  <> {t('profile.exporting')} <Loader2 className="w-4 h-4 animate-spin" /></>
                ) : (
                  <>
                    <span className="w-4 h-4" />
                    {t('profile.exportDataMenu')}
                  </>
                )}
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => handleDeleteAllData(activeProfile.id)}
                className="flex items-center gap-2 text-error"
                inset
              >
                <Trash2 className="w-4 h-4" />
                {t('profile.deleteAllData')}
              </DropdownMenuItem>

              {/* Privacy Note */}
              <DropdownMenuLabel className="px-2 py-1 text-xs text-success flex items-center gap-1">
                <Shield className="w-3 h-3" />
                {t('profile.photosNeverLeaveDevice') || 'Photos never leave your device'}
              </DropdownMenuLabel>

              <DropdownMenuSeparator />
            </>
          )}

          <DropdownMenuLabel className="px-2 py-1 text-xs font-medium text-fg-muted">
            {t('profile.switchAccount')}
          </DropdownMenuLabel>

          {profiles.map(profile => (
            <DropdownMenuItem
              key={profile.id}
              onClick={() => switchProfile(profile.id)}
              className={`flex items-center gap-2 ${activeProfile?.id === profile.id ? 'bg-brand/5' : ''}`}
              inset
            >
              <Avatar className="h-6 w-6">
                <AvatarFallback className="bg-brand/10 text-brand text-xs font-medium">
                  {getInitials(profile.name)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-fg truncate">
                  {profile.name} {profile.isDemo && <span className="text-xs text-fg-muted ml-1">({t('profile.demoBadge')})</span>}
                </p>
                <p className="text-xs text-fg-muted truncate">{profile.email}</p>
              </div>
              {activeProfile?.id === profile.id && (
                <span className="text-brand">✓</span>
              )}
            </DropdownMenuItem>
          ))}

          {profiles.length === 0 && (
            <DropdownMenuLabel className="px-2 py-2 text-center text-fg-muted">
              {t('profile.noProfiles')}
            </DropdownMenuLabel>
          )}

          <DropdownMenuSeparator />

          {/* Language Selector */}
          <DropdownMenuLabel className="px-2 py-1 text-xs font-medium text-fg-muted">
            {t('profile.language') || 'Language'}
          </DropdownMenuLabel>
          <DropdownMenuItem
            onClick={() => setLanguage('en')}
            className={`flex items-center gap-2 ${language === 'en' ? 'bg-brand/5' : ''}`}
            inset
          >
            <Globe className="w-4 h-4" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-fg truncate">English</p>
              <p className="text-xs text-fg-muted truncate">English</p>
            </div>
            {language === 'en' && <span className="text-brand">✓</span>}
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => setLanguage('hi')}
            className={`flex items-center gap-2 ${language === 'hi' ? 'bg-brand/5' : ''}`}
            inset
          >
            <Globe className="w-4 h-4" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-fg truncate">हिंदी</p>
              <p className="text-xs text-fg-muted truncate">Hindi</p>
            </div>
            {language === 'hi' && <span className="text-brand">✓</span>}
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => setLanguage('hinglish')}
            className={`flex items-center gap-2 ${language === 'hinglish' ? 'bg-brand/5' : ''}`}
            inset
          >
            <Globe className="w-4 h-4" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-fg truncate">Hinglish</p>
              <p className="text-xs text-fg-muted truncate">Hindi + English</p>
            </div>
            {language === 'hinglish' && <span className="text-brand">✓</span>}
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={() => setShowOnboarding(true)}
            className="flex items-center gap-2"
            inset
          >
            <Plus className="w-4 h-4" />
            {t('profile.addProfileMenu')}
          </DropdownMenuItem>

          {activeProfile && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => {
                  // Sign out = switch to first demo or clear active
                  const demo = profiles.find(p => p.isDemo);
                  if (demo) switchProfile(demo.id);
                }}
                className="flex items-center gap-2 text-error"
                inset
              >
                <LogOut className="w-4 h-4" />
                {t('profile.signOut')}
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Edit Profile Modal */}
      {editingProfileId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="edit-profile-title"
        >
          <div className="w-full max-w-md bg-canvas-elevated rounded-2xl shadow-xl p-6 animate-zoom-in">
            <h2 id="edit-profile-title" className="text-xl font-semibold text-fg mb-4">{t('profile.editProfileTitle')}</h2>

            <div className="space-y-4">
              <div>
                <Label htmlFor="edit-name" className="text-sm font-medium text-fg">{t('profile.nameLabel')}</Label>
                <Input
                  id="edit-name"
                  value={editForm.name}
                  onChange={e => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                  className="mt-1"
                  maxLength={50}
                />
              </div>

              <div>
                <Label className="text-sm font-medium text-fg">{t('profile.genderLabel')}</Label>
                <div className="grid grid-cols-3 gap-2 mt-2" role="radiogroup">
                  {(['male', 'female', 'unisex'] as const).map(g => (
                    <Button
                      key={g}
                      variant={editForm.gender === g ? 'primary' : 'outline'}
                      role="radio"
                      aria-checked={editForm.gender === g}
                      onClick={() => setEditForm(prev => ({ ...prev, gender: g }))}
                      className="capitalize text-sm"
                    >
                      {g === 'male' ? t('profile.genderMale') : g === 'female' ? t('profile.genderFemale') : t('profile.genderAll')}
                    </Button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <Button variant="outline" onClick={() => setEditingProfileId(null)} className="flex-1">
                {t('profile.cancel')}
              </Button>
              <Button variant="primary" onClick={handleSaveEdit} className="flex-1">
                {t('profile.save')}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingProfileId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-title"
        >
          <div className="w-full max-w-md bg-canvas-elevated rounded-2xl shadow-xl p-6 animate-zoom-in">
            <h2 id="delete-title" className="text-xl font-semibold text-fg mb-2">{t('profile.deleteConfirmTitle')}</h2>
            <p className="text-fg-muted mb-6">
              {t('profile.deleteConfirmMessage')}
            </p>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setDeletingProfileId(null)} className="flex-1">
                {t('profile.cancel')}
              </Button>
              <Button variant="danger" onClick={handleConfirmDelete} className="flex-1">
                {t('profile.deletePermanently')}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Onboarding Gate */}
      <OnboardingGate
        isOpen={showOnboarding}
        onComplete={handleOnboardingComplete}
      />
    </>
  );
}