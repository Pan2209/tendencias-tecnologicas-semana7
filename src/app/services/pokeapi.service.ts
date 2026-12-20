import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, map } from 'rxjs';
import { environment } from '../../environments/environment';
import { Pokemon } from '../models/pokemon';

interface PokemonDetail {
  id: number;
  name: string;
  sprites: {
    front_default: string | null;
    other?: {
      'official-artwork'?: {
        front_default: string | null;
      };
    };
  };
}

interface PokemonSpecies {
  flavor_text_entries: {
    flavor_text: string;
    language: { name: string };
  }[];
}

@Injectable({ providedIn: 'root' })
export class PokeapiService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.pokeApiUrl.replace(/\/+$/, '');

  getPokemons(count = 10): Observable<Pokemon[]> {
    const ids = Array.from({ length: count }, (_, index) => index + 1);
    return forkJoin(ids.map((id) => this.getPokemonById(id)));
  }

  private getPokemonById(id: number): Observable<Pokemon> {
    return forkJoin({
      detail: this.http.get<PokemonDetail>(`${this.baseUrl}/pokemon/${id}`),
      species: this.http.get<PokemonSpecies>(`${this.baseUrl}/pokemon-species/${id}`),
    }).pipe(
      map(({ detail, species }) => ({
        id: detail.id,
        name: detail.name,
        image:
          detail.sprites.other?.['official-artwork']?.front_default ??
          detail.sprites.front_default ??
          '',
        description: this.extractDescription(species),
      })),
    );
  }

  private extractDescription(species: PokemonSpecies): string {
    const entries = species.flavor_text_entries ?? [];
    const entry =
      entries.find((item) => item.language.name === 'es') ??
      entries.find((item) => item.language.name === 'en');
    if (!entry) {
      return 'Sin descripción disponible.';
    }
    return entry.flavor_text
      .replace(/[\n\f\u0000-\u001f]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
}
