import { TruncatePipe } from './truncate.pipe';

describe('TruncatePipe', () => {
  const pipe = new TruncatePipe();

  it('should return full string if within maxLength', () => {
    expect(pipe.transform('EcoCampus', 20)).toBe('EcoCampus');
  });

  it('should truncate long text and append ellipsis', () => {
    expect(pipe.transform('Collecte et recyclage sur le campus universitaire', 15)).toBe('Collecte et rec…');
  });

  it('should handle empty or null input safely', () => {
    expect(pipe.transform(undefined, 10)).toBe('');
  });
});
