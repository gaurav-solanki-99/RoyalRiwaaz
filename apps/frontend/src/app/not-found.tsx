import Link from 'next/link';
import { Button } from '@wedding/ui';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <h1 className="font-display text-4xl font-semibold text-brand-maroon">Page Not Found</h1>
      <p className="mt-3 text-sm text-brand-ink/75">
        The wedding invitation or page you are looking for could not be found.
      </p>
      <div className="mt-6 flex gap-3">
        <Link href="/">
          <Button variant="primary" size="sm">
            Go to Homepage
          </Button>
        </Link>
        <Link href="/templates">
          <Button variant="outline" size="sm">
            Browse Templates
          </Button>
        </Link>
      </div>
    </div>
  );
}
