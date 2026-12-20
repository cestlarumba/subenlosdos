import { copy } from '@/copy/es';
import { PageHeader } from '@/ui/PageHeader';
import { PagePlaceholder } from '@/ui/PagePlaceholder';

export function StandingsPage() {
  return (
    <>
      <PageHeader eyebrow={copy.pages.standings.eyebrow} title={copy.pages.standings.title} />
      <PagePlaceholder message={copy.pages.comingSoon} />
    </>
  );
}
