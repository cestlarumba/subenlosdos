import { copy } from '@/copy/es';
import { PageHeader } from '@/ui/PageHeader';
import { PagePlaceholder } from '@/ui/PagePlaceholder';

export function MatchesPage() {
  return (
    <>
      <PageHeader eyebrow={copy.pages.matches.eyebrow} title={copy.pages.matches.title} />
      <PagePlaceholder message={copy.pages.comingSoon} />
    </>
  );
}
