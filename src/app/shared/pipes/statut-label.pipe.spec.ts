import { StatutLabelPipe } from './statut-label.pipe';

describe('StatutLabelPipe', () => {
  const pipe = new StatutLabelPipe();

  it('should map backend enum codes to French labels', () => {
    expect(pipe.transform('EN_ATTENTE')).toBe('En attente');
    expect(pipe.transform('VALIDEE')).toBe('Validée');
    expect(pipe.transform('FUITE_EAU')).toBe('Fuite d’eau');
    expect(pipe.transform('DEBUTANT')).toBe('Débutant');
  });

  it('should fallback safely for null or unknown values', () => {
    expect(pipe.transform(null)).toBe('Inconnu');
    expect(pipe.transform('CUSTOM_STATUS')).toBe('CUSTOM_STATUS');
  });
});
