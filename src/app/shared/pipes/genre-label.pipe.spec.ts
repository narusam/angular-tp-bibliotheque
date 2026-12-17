import { FullNamePipe } from './full-name.pipe';
import { GenreLabelPipe } from './genre-label.pipe';

/** Un pipe est une simple classe : on l'instancie avec `new` et on appelle `transform`. */
describe('GenreLabelPipe', () => {
  const pipe = new GenreLabelPipe();

  it('traduit un code de genre', () => {
    expect(pipe.transform('SCIENCE_FICTION')).toBe('Science-fiction');
  });

  it('renvoie une chaîne vide pour null', () => {
    expect(pipe.transform(null)).toBe('');
  });
});

describe('FullNamePipe', () => {
  const pipe = new FullNamePipe();
  const hugo = { firstName: 'Victor', lastName: 'Hugo' };

  it('affiche prénom puis nom', () => {
    expect(pipe.transform(hugo)).toBe('Victor Hugo');
  });

  it('format « reverse » : NOM Prénom', () => {
    expect(pipe.transform(hugo, 'reverse')).toBe('HUGO Victor');
  });
});
