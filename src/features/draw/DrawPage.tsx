import { copy } from '@/copy/es';
import { PageHeader } from '@/ui/PageHeader';
import { PagePlaceholder } from '@/ui/PagePlaceholder';

export function DrawPage() {
  return (
    <>
      <PageHeader eyebrow={copy.pages.draw.eyebrow} title={copy.pages.draw.title} />
      <PagePlaceholder message={copy.pages.comingSoon} />
    </>
  );
}
