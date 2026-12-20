import { copy } from '@/copy/es';
import { PageHeader } from '@/ui/PageHeader';
import { PagePlaceholder } from '@/ui/PagePlaceholder';

export function NewMatchPage() {
  return (
    <>
      <PageHeader eyebrow={copy.pages.newMatch.eyebrow} title={copy.pages.newMatch.title} />
      <PagePlaceholder message={copy.pages.comingSoon} />
    </>
  );
}
