import { describe, it, expect, vi } from 'vitest';
import { render } from '@testing-library/react';

vi.mock('@salla.sa/twilight-theme-engine/common', () => ({
  Link: ({ to, children, className }: { to: string; children: React.ReactNode; className?: string }) => (
    <a href={to} className={className}>{children}</a>
  ),
}));

import { SubCategories, subCategoriesOf } from '../../../app/components/product/SubCategories';

describe('SubCategories', () => {
  it('links each subcategory of the category', () => {
    const { getAllByRole } = render(
      <SubCategories
        label="الأقسام الفرعية"
        entity={{ sub_categories: [{ id: 1, name: 'خيام', url: '/ar/x/c1' }, { id: 2, name: 'مظلات', url: '/ar/x/c2' }] }}
      />
    );
    const links = getAllByRole('link');
    expect(links.map((a) => a.textContent)).toEqual(['خيام', 'مظلات']);
    expect(links[0].getAttribute('href')).toBe('/ar/x/c1');
  });

  it('shows nothing for a category without subcategories', () => {
    const { container } = render(<SubCategories label="x" entity={{ sub_categories: [] }} />);
    expect(container.innerHTML).toBe('');
  });

  it('falls back to items and skips entries without a name or link', () => {
    expect(subCategoriesOf({ items: [{ id: 1, name: 'a', url: '/a' }, { id: 2, name: '', url: '/b' }] })).toHaveLength(1);
  });
});
