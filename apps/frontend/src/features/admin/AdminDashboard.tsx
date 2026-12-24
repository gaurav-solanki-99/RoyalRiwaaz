'use client';

import { useCallback, useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from 'react';
import Link from 'next/link';
import {
  Check,
  Copy,
  ExternalLink,
  Eye,
  ImagePlus,
  Loader2,
  Lock,
  LogOut,
  Plus,
  Sparkles,
  Trash2,
  Wand2,
} from 'lucide-react';
import { LanguageCode, type PublicWebInvitationDto } from '@wedding/shared-types';
import { slugifyInvitationTitle } from '@wedding/shared-utils';
import { Badge, Button, Card } from '@wedding/ui';
import { SandEditorialInvitation } from '@/features/invitations/SandEditorialInvitation';
import { RajasthaniRoyalInvitation } from '@/features/invitations/RajasthaniRoyalInvitation';
import { RoyalFarmaanInvitation } from '@/features/invitations/RoyalFarmaanInvitation';
import { RoyalVelvetArchInvitation } from '@/features/invitations/RoyalVelvetArchInvitation';
import {
  clearFrontendAdminSession,
  getFrontendAdminSession,
  setFrontendAdminSession,
  verifyFrontendAdminLogin,
} from '@/lib/frontend-admin-auth';
import {
  deleteInvitationBySlug,
  encodeShareToken,
  listInvitations,
  upsertInvitation,
  type StoredInvitationStatus,
  type StoredWeddingInvitation,
} from '@/lib/invitation-store';
import {
  ACTIVE_TEMPLATE_SLUG,
  AVAILABLE_TEMPLATE_DETAIL,
  AVAILABLE_TEMPLATES,
  ROYAL_FARMAAN_TEMPLATE_SLUG,
  ROYAL_RAJASTHANI_TEMPLATE_SLUG,
  ROYAL_VELVET_ARCH_TEMPLATE_SLUG,
  getDefaultCustomizationForTemplate,
  getPublicTemplateBySlug,
  type EditableSandPayload,
  type SandEventItem,
} from '@/lib/template-catalog';
import { VENDOR_WHATSAPP_E164 } from '@/lib/whatsapp';

function cloneDefaultPayload(templateSlug: string = ACTIVE_TEMPLATE_SLUG): EditableSandPayload {
  return getDefaultCustomizationForTemplate(templateSlug);
}

/** Compresses a browser-selected image into a lightweight JPEG Data URL for localStorage storage. */
async function compressBrowserImage(file: File): Promise<string> {
  const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
  if (!allowedTypes.has(file.type)) {
    throw new Error('Only JPG, PNG, WebP, or AVIF images are supported.');
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error('Please choose an image under 8 MB.');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ''));
    reader.onerror = () => reject(new Error('Failed to read selected image.'));
    reader.readAsDataURL(file);
  });

  if (typeof document === 'undefined') return rawDataUrl;

  return new Promise<string>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 960;
      const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(rawDataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', 0.8));
    };
    img.onerror = () => resolve(rawDataUrl);
    img.src = rawDataUrl;
  });
}

export function AdminDashboard() {
  // Pure Frontend Admin Authentication
  const [authReady, setAuthReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminId, setAdminId] = useState<string | null>(null);
  const [loginId, setLoginId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  // Invitations Store State
  const [invitations, setInvitations] = useState<StoredWeddingInvitation[]>([]);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Active editor state
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [selectedTemplateSlug, setSelectedTemplateSlug] = useState<string>(ACTIVE_TEMPLATE_SLUG);
  const [slugInput, setSlugInput] = useState('');
  const [language, setLanguage] = useState<LanguageCode>(LanguageCode.BOTH);
  const [payload, setPayload] = useState<EditableSandPayload>(() =>
    cloneDefaultPayload(ACTIVE_TEMPLATE_SLUG),
  );

  const selectedTemplateDetail = useMemo(
    () => getPublicTemplateBySlug(selectedTemplateSlug) ?? AVAILABLE_TEMPLATE_DETAIL,
    [selectedTemplateSlug],
  );

  // Preview & Share URL State
  const [showLivePreview, setShowLivePreview] = useState(false);
  const [previewOpened, setPreviewOpened] = useState(true);
  const [publishedRecord, setPublishedRecord] = useState<StoredWeddingInvitation | null>(null);
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  const loadInvitations = useCallback(() => {
    setInvitations(listInvitations());
  }, []);

  useEffect(() => {
    const activeAdmin = getFrontendAdminSession();
    if (activeAdmin) {
      setAuthenticated(true);
      setAdminId(activeAdmin);
      loadInvitations();
    }
    setAuthReady(true);
  }, [loadInvitations]);

  const handleLogin = (e: FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    const verified = verifyFrontendAdminLogin(loginId, loginPassword);
    if (!verified) {
      setLoginError('Invalid Admin ID or Password.');
      return;
    }
    setFrontendAdminSession(verified);
    setAuthenticated(true);
    setAdminId(verified);
    setLoginPassword('');
    loadInvitations();
  };

  const handleLogout = () => {
    clearFrontendAdminSession();
    setAuthenticated(false);
    setAdminId(null);
  };

  const origin =
    typeof window !== 'undefined' && window.location?.origin
      ? window.location.origin
      : 'http://localhost:3000';

  const handleSelectTemplate = (tplSlug: string) => {
    const resolved = getPublicTemplateBySlug(tplSlug) ?? AVAILABLE_TEMPLATE_DETAIL;
    setSelectedTemplateSlug(resolved.slug);
    if (!editingId) {
      setPayload(cloneDefaultPayload(resolved.slug));
    }
    setStatusMessage(`Selected template: ${resolved.titleEn}.`);
  };

  const handleStartNew = () => {
    setEditingId(undefined);
    setSlugInput('');
    setLanguage(LanguageCode.BOTH);
    setPayload(cloneDefaultPayload(selectedTemplateSlug));
    setPublishedRecord(null);
    setError(null);
    setStatusMessage(`Started a new invitation draft using ${selectedTemplateDetail.titleEn}.`);
  };

  const handleSelectRecord = (rec: StoredWeddingInvitation) => {
    const resolvedSlug = getPublicTemplateBySlug(rec.templateSlug)?.slug ?? ACTIVE_TEMPLATE_SLUG;
    setEditingId(rec.id);
    setSelectedTemplateSlug(resolvedSlug);
    setSlugInput(rec.slug);
    setLanguage(rec.language);
    setPayload({
      ...cloneDefaultPayload(resolvedSlug),
      ...rec.payload,
      galleryImages: [...(rec.payload.galleryImages ?? [])],
      events:
        Array.isArray(rec.payload.events) && rec.payload.events.length > 0
          ? rec.payload.events.map((e) => ({ ...e }))
          : cloneDefaultPayload(resolvedSlug).events,
    });
    setPublishedRecord(rec.status === 'PUBLISHED' ? rec : null);
    setError(null);
    setStatusMessage(`Loaded "${rec.payload.brideName} & ${rec.payload.groomName}" into editor.`);
  };

  const handleAutoGenerateSlug = () => {
    const bFirst = payload.brideName.trim().split(/\s+/)[0] || 'bride';
    const gFirst = payload.groomName.trim().split(/\s+/)[0] || 'groom';
    const randomTag = Math.random().toString(36).slice(2, 6);
    const candidate = slugifyInvitationTitle(`${bFirst}-${gFirst}-${randomTag}`);
    setSlugInput(candidate);
  };

  const updateField = <K extends keyof EditableSandPayload>(
    key: K,
    value: EditableSandPayload[K],
  ) => {
    setPayload((prev) => ({ ...prev, [key]: value }));
  };

  const handleEventChange = (index: number, field: keyof SandEventItem, value: string) => {
    setPayload((prev) => {
      const next = [...prev.events];
      const existing = next[index] ?? {
        eventName: '',
        eventDate: '',
        eventTime: '',
        venueAddress: '',
      };
      next[index] = { ...existing, [field]: value };
      return { ...prev, events: next };
    });
  };

  const handleAddEvent = () => {
    setPayload((prev) => ({
      ...prev,
      events: [
        ...prev.events,
        {
          eventName: 'New Ceremony',
          eventDate: '',
          eventTime: '',
          venueAddress: '',
          dressCode: '',
          mapsUrl: '',
        },
      ],
    }));
  };

  const handleRemoveEvent = (index: number) => {
    setPayload((prev) => ({
      ...prev,
      events: prev.events.filter((_, i) => i !== index),
    }));
  };

  const handleImageUpload = async (
    target: 'heroPhotoUrl' | 'storyPhotoUrl' | 'gallery',
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setUploadingField(target);
    setError(null);
    try {
      const compressedUrl = await compressBrowserImage(file);
      if (target === 'gallery') {
        setPayload((prev) => ({
          ...prev,
          galleryImages: [...(prev.galleryImages ?? []), compressedUrl],
        }));
      } else {
        updateField(target, compressedUrl);
      }
      setStatusMessage('Photo added in browser storage cleanly.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process image.');
    } finally {
      setUploadingField(null);
    }
  };

  const handleSave = (targetStatus: StoredInvitationStatus) => {
    setSaving(true);
    setError(null);
    setStatusMessage(null);

    try {
      const saved = upsertInvitation({
        id: editingId,
        slug: slugInput.trim() || undefined,
        templateSlug: selectedTemplateSlug,
        status: targetStatus,
        language,
        payload,
      });

      setEditingId(saved.id);
      setSlugInput(saved.slug);
      setPublishedRecord(saved.status === 'PUBLISHED' ? saved : null);
      setStatusMessage(
        saved.status === 'PUBLISHED'
          ? `Published! Unique URL ready at /i/${saved.slug}`
          : `Saved draft at /i/${saved.slug}`,
      );
      loadInvitations();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'SAVE_ERROR';
      if (msg === 'INVALID_SLUG') {
        setError('Slug must be 3-72 lowercase letters, numbers, or hyphens and not reserved.');
      } else if (msg === 'SLUG_TAKEN') {
        setError('This URL slug is already used by another invitation.');
      } else {
        setError('Failed to save wedding invitation.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (slug: string) => {
    setError(null);
    deleteInvitationBySlug(slug);
    if (slugInput === slug) {
      handleStartNew();
    }
    loadInvitations();
  };

  const getShareUrl = (rec: StoredWeddingInvitation, crossDevice = false) => {
    if (!crossDevice) return `${origin}/i/${rec.slug}`;
    return `${origin}/i/${rec.slug}?d=${encodeURIComponent(encodeShareToken(rec))}`;
  };

  const handleCopyUrl = async (rec: StoredWeddingInvitation, crossDevice = false) => {
    const fullUrl = getShareUrl(rec, crossDevice);
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopiedSlug(crossDevice ? `${rec.slug}:share` : rec.slug);
      setTimeout(() => setCopiedSlug(null), 2000);
    } catch {
      setStatusMessage(`Share URL: ${fullUrl}`);
    }
  };

  const previewInvitationDto: PublicWebInvitationDto = useMemo(
    () => ({
      slug: slugInput.trim() || 'live-preview',
      language,
      templateSlug: selectedTemplateDetail.slug,
      templateTitleEn: selectedTemplateDetail.titleEn,
      templateTitleHi: selectedTemplateDetail.titleHi,
      webThemeKey: selectedTemplateDetail.webThemeKey ?? 'sand-editorial-v1',
      isAnimated: true,
      animationConfig: selectedTemplateDetail.animationConfig ?? null,
      layoutConfig: selectedTemplateDetail.layoutConfig ?? null,
      themeConfig: selectedTemplateDetail.themeConfig ?? null,
      publishedAt: null,
      webPayload: payload as unknown as Record<string, unknown>,
    }),
    [slugInput, language, payload, selectedTemplateDetail],
  );

  if (!authReady) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF7F2] text-sm text-[#8A6D4B]">
        Loading Admin Studio…
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF7F2] px-4 py-12 text-[#26221E]">
        <Card className="w-full max-w-md space-y-6 border-[#8A6D4B]/30 bg-white p-7 shadow-lg">
          <div className="text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#183123] text-[#E3C173]">
              <Lock className="h-5 w-5" />
            </span>
            <h1 className="mt-4 font-display text-2xl font-bold text-[#183123]">
              Royal<span className="text-[#9A7A3A]">Riwaaz</span> Admin Login
            </h1>
            <p className="mt-1 text-xs text-[#8A6D4B]">
              Sign in directly in the frontend to customize &amp; publish wedding invitations.
            </p>
          </div>

          {loginError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800">
              {loginError}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-login-id"
                className="mb-1 block text-xs font-medium text-[#26221E]/80"
              >
                Admin ID
              </label>
              <input
                id="admin-login-id"
                type="text"
                required
                value={loginId}
                onChange={(e) => setLoginId(e.target.value)}
                placeholder="Gaurav"
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#183123] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-login-password"
                className="mb-1 block text-xs font-medium text-[#26221E]/80"
              >
                Password
              </label>
              <input
                id="admin-login-password"
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#183123] focus:outline-none"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full bg-[#183123] text-[#FBF7EF] hover:bg-[#102419]"
            >
              Sign In to Admin Studio
            </Button>
          </form>

          <div className="border-t border-[#8A6D4B]/20 pt-4 text-center">
            <Link href="/" className="text-xs font-medium text-[#9A7A3A] hover:underline">
              ← Back to Public Website
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#26221E]">
      {/* Pure Frontend Admin Studio Top Bar */}
      <header className="sticky top-0 z-40 border-b border-[#8A6D4B]/25 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#183123] text-[#E3C173]">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h1 className="font-display text-xl font-bold text-[#183123]">
                Royal<span className="text-[#9A7A3A]">Riwaaz</span> Admin Studio
              </h1>
              <p className="text-[11px] text-[#8A6D4B]">
                100% Frontend Management • Customize, Preview &amp; Generate Unique URLs
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={handleStartNew}>
              <Plus className="mr-1 h-3.5 w-3.5" /> New Invitation
            </Button>
            <Button
              type="button"
              variant={showLivePreview ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setShowLivePreview((prev) => !prev)}
            >
              <Eye className="mr-1 h-3.5 w-3.5" />
              {showLivePreview ? 'Back to Editor' : 'Live Preview'}
            </Button>
            <Link href="/">
              <Button type="button" variant="ghost" size="sm">
                View Website
              </Button>
            </Link>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              title={adminId ? `Signed in as ${adminId}` : 'Sign out'}
              className="text-rose-700 hover:bg-rose-50"
            >
              <LogOut className="mr-1 h-3.5 w-3.5" /> Sign Out
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            {error}
          </div>
        )}
        {statusMessage && (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            {statusMessage}
          </div>
        )}

        {/* Unique Published URL Share Box */}
        {publishedRecord && (
          <Card className="border-emerald-300 bg-emerald-50/70 p-4">
            <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-800">
                  Unique Customer Invitation URL Generated
                </p>
                <p className="mt-1 font-mono text-sm font-semibold text-emerald-950">
                  {origin}/i/{publishedRecord.slug}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => void handleCopyUrl(publishedRecord, false)}
                >
                  {copiedSlug === publishedRecord.slug ? (
                    <>
                      <Check className="mr-1 h-3.5 w-3.5" /> Copied
                    </>
                  ) : (
                    <>
                      <Copy className="mr-1 h-3.5 w-3.5" /> Copy Short URL
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => void handleCopyUrl(publishedRecord, true)}
                >
                  {copiedSlug === `${publishedRecord.slug}:share` ? (
                    <>
                      <Check className="mr-1 h-3.5 w-3.5" /> Share Link Copied
                    </>
                  ) : (
                    <>
                      <Copy className="mr-1 h-3.5 w-3.5" /> Copy Cross-Device Link
                    </>
                  )}
                </Button>
                <Link href={`/i/${publishedRecord.slug}`} target="_blank">
                  <Button
                    type="button"
                    size="sm"
                    variant="primary"
                    className="bg-emerald-700 hover:bg-emerald-800"
                  >
                    Open Customer Link <ExternalLink className="ml-1 h-3.5 w-3.5" />
                  </Button>
                </Link>
                <a
                  href={`https://wa.me/${VENDOR_WHATSAPP_E164}?text=${encodeURIComponent(
                    `Namaste! Your personalized wedding website for ${payload.brideName} & ${payload.groomName} is ready:\n${getShareUrl(publishedRecord, true)}`,
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button type="button" size="sm" variant="outline">
                    Send on WhatsApp
                  </Button>
                </a>
              </div>
            </div>
          </Card>
        )}

        {/* Full Interactive Preview Mode */}
        {showLivePreview ? (
          <Card className="overflow-hidden border-[#8A6D4B]/30 bg-white p-0">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#8A6D4B]/20 bg-[#EFE8DC]/60 px-4 py-3">
              <div className="flex items-center gap-2 text-xs">
                <Badge tone="gold">Live Admin Preview</Badge>
                <span className="text-[#8A6D4B]">
                  Previewing dynamic changes before publishing
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setPreviewOpened((prev) => !prev)}
                >
                  {previewOpened
                    ? selectedTemplateSlug === ROYAL_RAJASTHANI_TEMPLATE_SLUG
                      ? 'Test Closed Palace Doors'
                      : selectedTemplateSlug === ROYAL_FARMAAN_TEMPLATE_SLUG
                        ? 'Test Closed Farmaan Cover'
                        : selectedTemplateSlug === ROYAL_VELVET_ARCH_TEMPLATE_SLUG
                          ? 'Test Closed Velvet Curtains'
                          : 'Test Closed Envelope'
                    : 'Show Opened Invitation'}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="primary"
                  disabled={saving}
                  onClick={() => handleSave('PUBLISHED')}
                  className="bg-[#183123] hover:bg-[#102419]"
                >
                  {saving ? 'Publishing…' : 'Publish & Generate URL'}
                </Button>
              </div>
            </div>

            <div className="max-h-[82vh] overflow-y-auto">
              {selectedTemplateDetail.webThemeKey === 'royal-rajasthani-v1' ? (
                <RajasthaniRoyalInvitation
                  key={`royal-${previewOpened ? 'opened' : 'closed'}`}
                  invitation={previewInvitationDto}
                  isPreviewMode={true}
                  initialOpened={previewOpened}
                />
              ) : selectedTemplateDetail.webThemeKey === 'royal-farmaan-v1' ? (
                <RoyalFarmaanInvitation
                  key={`farmaan-${previewOpened ? 'opened' : 'closed'}`}
                  invitation={previewInvitationDto}
                  isPreviewMode={true}
                  initialOpened={previewOpened}
                />
              ) : selectedTemplateDetail.webThemeKey === 'royal-velvet-arch-v1' ? (
                <RoyalVelvetArchInvitation
                  key={`velvet-${previewOpened ? 'opened' : 'closed'}`}
                  invitation={previewInvitationDto}
                  isPreviewMode={true}
                  initialOpened={previewOpened}
                />
              ) : (
                <SandEditorialInvitation
                  key={`sand-${previewOpened ? 'opened' : 'closed'}`}
                  invitation={previewInvitationDto}
                  isPreviewMode={true}
                  initialOpened={previewOpened}
                />
              )}
            </div>
          </Card>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* LEFT SIDEBAR: Active Template + Saved Invitations */}
            <div className="space-y-6 lg:col-span-4">
              <Card className="border-[#8A6D4B]/25 bg-white p-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6D4B]">
                  1. Select Template ({AVAILABLE_TEMPLATES.length})
                </p>
                <div className="mt-3 space-y-2.5">
                  {AVAILABLE_TEMPLATES.map((tpl) => {
                    const isSelected = selectedTemplateSlug === tpl.slug;
                    const isRajasthani = tpl.slug === ROYAL_RAJASTHANI_TEMPLATE_SLUG;
                    const isFarmaan = tpl.slug === ROYAL_FARMAAN_TEMPLATE_SLUG;
                    const isVelvetArch = tpl.slug === ROYAL_VELVET_ARCH_TEMPLATE_SLUG;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => handleSelectTemplate(tpl.slug)}
                        className={`w-full rounded-xl border-2 p-3.5 text-left transition ${
                          isSelected
                            ? 'border-[#183123] bg-[#F7F3EC] shadow-sm'
                            : 'border-[#8A6D4B]/20 bg-white hover:border-[#8A6D4B]/50 hover:bg-[#FAF7F2]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <h2 className="font-display text-base font-semibold text-[#183123]">
                            {tpl.titleEn}
                          </h2>
                          <Badge tone={isSelected ? 'success' : 'neutral'}>
                            {isSelected ? 'Selected' : 'Use'}
                          </Badge>
                        </div>
                        <p className="mt-1 text-xs text-[#26221E]/75">
                          {isRajasthani
                            ? 'Palace Doors • Ganesha Sky • Scratch Heart • Royal Roadway'
                            : isFarmaan
                              ? 'Velvet Black • Rolled Crimson Scroll • Archway Couple • Vinyl Player'
                              : isVelvetArch
                                ? 'Pleated Velvet Curtains • Jhumar Lights-On • Crystal Ballroom'
                                : 'Animated Mandala Envelope • Editorial Stationery • EN/HI'}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </Card>

              <Card className="border-[#8A6D4B]/25 bg-white p-5">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8A6D4B]">
                    Customer URLs ({invitations.length})
                  </p>
                  <button
                    type="button"
                    onClick={loadInvitations}
                    className="text-xs font-medium text-[#9C5A3C] hover:underline"
                  >
                    Refresh
                  </button>
                </div>

                {invitations.length === 0 ? (
                  <p className="mt-4 text-xs text-[#8A6D4B]">
                    No saved invitations yet. Customize the form and publish to generate a unique
                    customer link.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {invitations.map((rec) => (
                      <div
                        key={rec.id}
                        className={`rounded-xl border p-3.5 transition ${
                          editingId === rec.id
                            ? 'border-[#183123] bg-[#F7F3EC]'
                            : 'border-[#8A6D4B]/20 bg-white'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-display text-base font-semibold text-[#26221E]">
                              {rec.payload.brideName} &amp; {rec.payload.groomName}
                            </p>
                            <p className="font-mono text-[11px] text-[#8A6D4B]">/i/{rec.slug}</p>
                            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#9C5A3C]">
                              {rec.templateSlug === ROYAL_RAJASTHANI_TEMPLATE_SLUG
                                ? 'Royal Rajasthani'
                                : rec.templateSlug === ROYAL_FARMAAN_TEMPLATE_SLUG
                                  ? 'Royal Farmaan'
                                  : rec.templateSlug === ROYAL_VELVET_ARCH_TEMPLATE_SLUG
                                    ? 'Velvet Arch'
                                    : 'Warm Sand'}
                            </p>
                          </div>
                          <Badge tone={rec.status === 'PUBLISHED' ? 'success' : 'gold'}>
                            {rec.status}
                          </Badge>
                        </div>

                        <div className="mt-3 flex flex-wrap gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => handleSelectRecord(rec)}
                          >
                            Edit
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => void handleCopyUrl(rec, true)}
                          >
                            {copiedSlug === `${rec.slug}:share` ? 'Copied!' : 'Copy Share Link'}
                          </Button>
                          <Link
                            href={
                              rec.status === 'PUBLISHED'
                                ? `/i/${rec.slug}`
                                : `/i/${rec.slug}?preview=1`
                            }
                            target="_blank"
                          >
                            <Button type="button" size="sm" variant="ghost">
                              Open <ExternalLink className="ml-1 h-3 w-3" />
                            </Button>
                          </Link>
                          <button
                            type="button"
                            aria-label={`Delete ${rec.slug}`}
                            onClick={() => handleDelete(rec.slug)}
                            className="ml-auto rounded p-1.5 text-rose-700 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            </div>

            {/* RIGHT MAIN EDITOR: Dynamic Customization Form */}
            <div className="space-y-6 lg:col-span-8">
              <Card className="space-y-4 border-[#8A6D4B]/25 bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#8A6D4B]/15 pb-3">
                  <div>
                    <h2 className="font-display text-2xl font-semibold text-[#183123]">
                      2. Customize Wedding Details &amp; Images
                    </h2>
                    <p className="text-xs text-[#8A6D4B]">
                      All text, photos, ceremonies, and venue links save directly in your browser.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      disabled={saving}
                      onClick={() => handleSave('DRAFT')}
                    >
                      Save Draft
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="primary"
                      disabled={saving}
                      onClick={() => handleSave('PUBLISHED')}
                      className="bg-[#183123] hover:bg-[#102419]"
                    >
                      {saving ? (
                        <>
                          <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> Saving…
                        </>
                      ) : (
                        'Publish & Generate URL'
                      )}
                    </Button>
                  </div>
                </div>

                {/* Unique URL Slug Generator */}
                <div className="rounded-xl border border-[#8A6D4B]/25 bg-[#F7F3EC] p-4">
                  <label
                    htmlFor="admin-slug-input"
                    className="block text-xs font-semibold uppercase tracking-wider text-[#183123]"
                  >
                    Unique Customer Share URL
                  </label>
                  <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                    <div className="flex flex-1 items-center overflow-hidden rounded-lg border border-[#8A6D4B]/30 bg-white">
                      <span className="border-r border-[#8A6D4B]/20 bg-[#EFE8DC]/60 px-3 py-2 text-xs text-[#8A6D4B]">
                        /i/
                      </span>
                      <input
                        id="admin-slug-input"
                        type="text"
                        value={slugInput}
                        onChange={(e) => setSlugInput(e.target.value)}
                        placeholder="auto-generated-from-names (e.g. priya-rohan-dec-2026)"
                        className="w-full px-3 py-2 text-sm text-[#26221E] focus:outline-none"
                      />
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={handleAutoGenerateSlug}
                    >
                      <Wand2 className="mr-1.5 h-3.5 w-3.5" /> Generate Unique URL
                    </Button>
                  </div>
                </div>

                {/* Couple Names & Language */}
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#26221E]/80">
                      Bride Name
                    </label>
                    <input
                      type="text"
                      value={payload.brideName}
                      onChange={(e) => updateField('brideName', e.target.value)}
                      className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#183123] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#26221E]/80">
                      Groom Name
                    </label>
                    <input
                      type="text"
                      value={payload.groomName}
                      onChange={(e) => updateField('groomName', e.target.value)}
                      className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#183123] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#26221E]/80">
                      Default Language
                    </label>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-[#183123] focus:outline-none"
                    >
                      <option value={LanguageCode.BOTH}>English &amp; Hindi (Bilingual)</option>
                      <option value={LanguageCode.EN}>English Only</option>
                      <option value={LanguageCode.HI}>Hindi Only</option>
                    </select>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#26221E]/80">
                      Wedding Date Summary
                    </label>
                    <input
                      type="text"
                      value={payload.weddingDateSummary}
                      onChange={(e) => updateField('weddingDateSummary', e.target.value)}
                      className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#183123] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#26221E]/80">
                      City &amp; Venue Summary
                    </label>
                    <input
                      type="text"
                      value={payload.cityVenueSummary}
                      onChange={(e) => updateField('cityVenueSummary', e.target.value)}
                      className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#183123] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#26221E]/80">
                      Welcome Line (English)
                    </label>
                    <textarea
                      rows={2}
                      value={payload.welcomeLineEn}
                      onChange={(e) => updateField('welcomeLineEn', e.target.value)}
                      className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#183123] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#26221E]/80">
                      Welcome Line (Hindi)
                    </label>
                    <textarea
                      rows={2}
                      value={payload.welcomeLineHi}
                      onChange={(e) => updateField('welcomeLineHi', e.target.value)}
                      className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#183123] focus:outline-none"
                    />
                  </div>
                </div>
              </Card>

              {/* Dynamic Images Upload & Management */}
              <Card className="space-y-4 border-[#8A6D4B]/25 bg-white p-6">
                <h3 className="font-display text-xl font-semibold text-[#183123]">
                  Photos &amp; Gallery Images
                </h3>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="space-y-2 rounded-xl border border-[#8A6D4B]/20 bg-[#FAF7F2] p-4">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#8A6D4B]">
                      Couple Hero Photo (Save the Date)
                    </label>
                    <input
                      type="text"
                      value={payload.heroPhotoUrl ?? ''}
                      onChange={(e) => updateField('heroPhotoUrl', e.target.value)}
                      placeholder="https://... or upload photo below"
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs"
                    />
                    <div className="flex items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#183123]/30 bg-white px-3 py-1.5 text-xs font-medium text-[#183123] hover:bg-[#EFE8DC]">
                        <ImagePlus className="h-3.5 w-3.5" />
                        {uploadingField === 'heroPhotoUrl' ? 'Processing…' : 'Choose Photo'}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          className="hidden"
                          onChange={(e) => void handleImageUpload('heroPhotoUrl', e)}
                        />
                      </label>
                      {payload.heroPhotoUrl && (
                        <button
                          type="button"
                          onClick={() => updateField('heroPhotoUrl', '')}
                          className="text-xs text-rose-700 hover:underline"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2 rounded-xl border border-[#8A6D4B]/20 bg-[#FAF7F2] p-4">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#8A6D4B]">
                      Couple Story Feature Photo
                    </label>
                    <input
                      type="text"
                      value={payload.storyPhotoUrl ?? ''}
                      onChange={(e) => updateField('storyPhotoUrl', e.target.value)}
                      placeholder="https://... or upload photo below"
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs"
                    />
                    <div className="flex items-center gap-2">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#183123]/30 bg-white px-3 py-1.5 text-xs font-medium text-[#183123] hover:bg-[#EFE8DC]">
                        <ImagePlus className="h-3.5 w-3.5" />
                        {uploadingField === 'storyPhotoUrl' ? 'Processing…' : 'Choose Photo'}
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/webp,image/avif"
                          className="hidden"
                          onChange={(e) => void handleImageUpload('storyPhotoUrl', e)}
                        />
                      </label>
                      {payload.storyPhotoUrl && (
                        <button
                          type="button"
                          onClick={() => updateField('storyPhotoUrl', '')}
                          className="text-xs text-rose-700 hover:underline"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-2 rounded-xl border border-[#8A6D4B]/20 bg-[#FAF7F2] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-[#8A6D4B]">
                      Additional Gallery Photos ({payload.galleryImages?.length ?? 0})
                    </span>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[#183123]/30 bg-white px-3 py-1.5 text-xs font-medium text-[#183123] hover:bg-[#EFE8DC]">
                      <ImagePlus className="h-3.5 w-3.5" />
                      {uploadingField === 'gallery' ? 'Processing…' : 'Add Gallery Image'}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        className="hidden"
                        onChange={(e) => void handleImageUpload('gallery', e)}
                      />
                    </label>
                  </div>

                  {payload.galleryImages && payload.galleryImages.length > 0 && (
                    <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {payload.galleryImages.map((imgUrl, idx) => (
                        <div
                          key={`${imgUrl}-${idx}`}
                          className="relative overflow-hidden rounded-lg border border-[#8A6D4B]/25 bg-white p-1"
                        >
                          <div
                            className="h-20 w-full rounded bg-cover bg-center"
                            style={{ backgroundImage: `url('${imgUrl}')` }}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateField(
                                'galleryImages',
                                (payload.galleryImages ?? []).filter((_, i) => i !== idx),
                              )
                            }
                            className="mt-1 block w-full text-center text-[11px] text-rose-700 hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </Card>

              {/* Story & Families */}
              <Card className="space-y-4 border-[#8A6D4B]/25 bg-white p-6">
                <h3 className="font-display text-xl font-semibold text-[#183123]">
                  Story &amp; Family Details
                </h3>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#26221E]/80">
                    Couple Story Narrative
                  </label>
                  <textarea
                    rows={3}
                    value={payload.storyNarrative}
                    onChange={(e) => updateField('storyNarrative', e.target.value)}
                    className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-[#183123] focus:outline-none"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#26221E]/80">
                      Bride&apos;s Family / Parents
                    </label>
                    <input
                      type="text"
                      value={payload.brideParents}
                      onChange={(e) => updateField('brideParents', e.target.value)}
                      className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#26221E]/80">
                      Groom&apos;s Family / Parents
                    </label>
                    <input
                      type="text"
                      value={payload.groomParents}
                      onChange={(e) => updateField('groomParents', e.target.value)}
                      className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </Card>

              {/* Dynamic Ceremonies / Events Editor */}
              <Card className="space-y-4 border-[#8A6D4B]/25 bg-white p-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl font-semibold text-[#183123]">
                    Ceremony Schedule ({payload.events.length})
                  </h3>
                  <Button type="button" size="sm" variant="outline" onClick={handleAddEvent}>
                    <Plus className="mr-1 h-3.5 w-3.5" /> Add Ceremony
                  </Button>
                </div>

                <div className="space-y-4">
                  {payload.events.map((ev, index) => (
                    <div
                      key={index}
                      className="space-y-3 rounded-xl border border-[#8A6D4B]/25 bg-[#FAF7F2] p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#8A6D4B]">
                          Ceremony #{index + 1}
                        </span>
                        {payload.events.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveEvent(index)}
                            className="inline-flex items-center gap-1 text-xs text-rose-700 hover:underline"
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Remove
                          </button>
                        )}
                      </div>

                      <div className="grid gap-3 sm:grid-cols-3">
                        <input
                          type="text"
                          value={ev.eventName}
                          onChange={(e) => handleEventChange(index, 'eventName', e.target.value)}
                          placeholder="Event Name (e.g. Mehendi)"
                          className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm"
                        />
                        <input
                          type="text"
                          value={ev.eventDate}
                          onChange={(e) => handleEventChange(index, 'eventDate', e.target.value)}
                          placeholder="Date (e.g. 17 Dec 2026)"
                          className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm"
                        />
                        <input
                          type="text"
                          value={ev.eventTime}
                          onChange={(e) => handleEventChange(index, 'eventTime', e.target.value)}
                          placeholder="Time (e.g. 4:00 PM)"
                          className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm"
                        />
                      </div>

                      <div className="grid gap-3 sm:grid-cols-3">
                        <input
                          type="text"
                          value={ev.venueAddress}
                          onChange={(e) => handleEventChange(index, 'venueAddress', e.target.value)}
                          placeholder="Venue & Hall"
                          className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm sm:col-span-2"
                        />
                        <input
                          type="text"
                          value={ev.dressCode ?? ''}
                          onChange={(e) => handleEventChange(index, 'dressCode', e.target.value)}
                          placeholder="Dress Code"
                          className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Venue Travel & RSVP */}
              <Card className="space-y-4 border-[#8A6D4B]/25 bg-white p-6">
                <h3 className="font-display text-xl font-semibold text-[#183123]">
                  Venue Map, Travel &amp; RSVP
                </h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#26221E]/80">
                      Google Maps Directions URL
                    </label>
                    <input
                      type="url"
                      value={payload.venueMapsUrl}
                      onChange={(e) => updateField('venueMapsUrl', e.target.value)}
                      className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#26221E]/80">
                      RSVP Deadline Text
                    </label>
                    <input
                      type="text"
                      value={payload.rsvpDeadline}
                      onChange={(e) => updateField('rsvpDeadline', e.target.value)}
                      className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#26221E]/80">
                    RSVP Host Families Line
                  </label>
                  <input
                    type="text"
                    value={payload.rsvpHosts}
                    onChange={(e) => updateField('rsvpHosts', e.target.value)}
                    className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#26221E]/80">
                      Arrivals &amp; Transfers Note
                    </label>
                    <textarea
                      rows={3}
                      value={payload.travelAirportNote}
                      onChange={(e) => updateField('travelAirportNote', e.target.value)}
                      className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#26221E]/80">
                      Hospitality &amp; Stay Note
                    </label>
                    <textarea
                      rows={3}
                      value={payload.travelStayNote}
                      onChange={(e) => updateField('travelStayNote', e.target.value)}
                      className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
