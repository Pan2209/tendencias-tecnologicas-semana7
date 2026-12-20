import { TestBed } from '@angular/core/testing';
import { PokemonCard } from './pokemon-card';

describe('PokemonCard', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PokemonCard],
    }).compileComponents();
  });

  it('should create the component', () => {
    const fixture = TestBed.createComponent(PokemonCard);
    fixture.componentRef.setInput('pokemon', {
      id: 1,
      name: 'bulbasaur',
      image: 'https://example.com/bulbasaur.png',
      description: 'Un Pokémon de tipo planta.',
    });
    expect(fixture.componentInstance).toBeTruthy();
  });
});
