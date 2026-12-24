/**
 * FAQ home block (`faq`): questions and answers the merchant writes in the theme editor, plus a
 * matching FAQPage JSON-LD in the server HTML (Google and AI assistants read it). Text only:
 * answers render as plain text (line breaks kept), never as HTML.
 */
import { memo } from 'react';
import { useTranslation } from '@salla.sa/twilight-theme-engine/i18n';
import { SectionHeading } from './SectionHeading';

interface FaqItem {
  q?: string;
  a?: string;
}
export interface FaqProps {
  data: {
    title?: string;
    subtitle?: string;
    items?: FaqItem[];
    /** `two-columns` splits the list in two on desktop. */
    layout?: string | { value?: string }[];
    [key: string]: unknown;
  };
}

export const Faq = memo(function Faq({ data }: FaqProps) {
  const { t } = useTranslation();
  const items = (data.items ?? []).filter((i) => i?.q?.trim() && i?.a?.trim());
  if (!items.length) return null;
  const layoutRaw = Array.isArray(data.layout) ? data.layout[0]?.value : data.layout;
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((i) => ({
      '@type': 'Question',
      name: i.q,
      acceptedAnswer: { '@type': 'Answer', text: i.a },
    })),
  };
  return (
    <section className={`container x-faq${layoutRaw === 'two-columns' ? ' x-faq--cols' : ''}`}>
      <SectionHeading
        title={data.title || t('blocks.theme.faq_title', 'Frequently asked questions')}
        subtitle={data.subtitle}
      />
      <div className="x-faq__list">
        {items.map((i, k) => (
          <details key={k} className="x-faq__item">
            <summary>{i.q}</summary>
            <div className="x-faq__a">{i.a}</div>
          </details>
        ))}
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }}
      />
    </section>
  );
});
