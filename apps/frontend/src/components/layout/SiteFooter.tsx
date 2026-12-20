import Link from 'next/link';
import { BrandLogo } from '@/components/common/BrandLogo';
import { VENDOR_WHATSAPP_DISPLAY, VENDOR_WHATSAPP_E164 } from '@/lib/whatsapp';

export function SiteFooter() {
  const whatsappUrl = `https://wa.me/${VENDOR_WHATSAPP_E164}?text=${encodeURIComponent(
    'Namaste! I want to inquire about a Wedding Website.',
  )}`;

  return (
    <footer className="border-t border-brand-gold/25 bg-brand-sand/60">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="space-y-2">
            <BrandLogo />
            <p className="max-w-md text-sm text-brand-ink/75">
              Custom Wedding Websites in English and Hindi — preview live and order directly on
              WhatsApp.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm font-medium text-brand-ink/80">
            <Link href="/#wedding-websites" className="hover:text-brand-maroon hover:underline">
              Wedding Websites
            </Link>
            <Link href="/#templates" className="hover:text-brand-maroon hover:underline">
              Templates
            </Link>
            <Link href="/admin" className="hover:text-brand-maroon hover:underline">
              Admin Dashboard
            </Link>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-800 hover:underline"
            >
              WhatsApp: {VENDOR_WHATSAPP_DISPLAY}
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-brand-gold/25 pt-5 text-xs text-brand-ink/65 sm:flex-row">
          <p>© {new Date().getFullYear()} RoyalRiwaaz • Wedding Websites</p>
          <span>English &amp; हिंदी • Direct WhatsApp Ordering</span>
        </div>
      </div>
    </footer>
  );
}
