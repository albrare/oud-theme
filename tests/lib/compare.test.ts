import { describe, it, expect } from 'vitest';
import { sizeFromName, productKind, sameKind } from '../../app/lib/compare';

describe('sizeFromName', () => {
  it('keeps the full unit', () => {
    expect(sizeFromName('ترمس قهوة 800 مل')).toBe('800 مل');
    expect(sizeFromName('خيمة ٣ م × ٤ م')).toBe('3 م');
    expect(sizeFromName('فرشة 5 سم')).toBe('5 سم');
    expect(sizeFromName('حبل 6 ملم')).toBe('6 ملم');
    expect(sizeFromName('دلة 1.5 لتر')).toBe('1.5 لتر');
  });
  it('does not cut a word into a unit', () => {
    expect(sizeFromName('كرسي 2 ملون')).toBe('—');
    expect(sizeFromName('كرسي رحلات')).toBe('—');
  });
});

describe('sameKind', () => {
  it('reads the kind from the first meaningful word', () => {
    expect(productKind('كرسي رحلات قابل للطي')).toBe('كرسي');
    expect(productKind('الخيمة الكبيرة')).toBe(productKind('خيمة صغيرة'));
  });
  it('drops products of another kind', () => {
    const items = [{ name: 'كرسي سدو' }, { name: 'دفاية غاز' }, { name: 'الكرسي المطوي' }];
    expect(sameKind({ name: 'كرسي رحلات' }, items).map((p) => p.name)).toEqual(['كرسي سدو', 'الكرسي المطوي']);
  });
});
