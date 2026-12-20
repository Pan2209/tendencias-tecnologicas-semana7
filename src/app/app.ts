import { Component, OnInit, inject, signal } from '@angular/core';
import { PokemonCard } from './components/pokemon-card/pokemon-card';
import { Pokemon } from './models/pokemon';
import { PokeapiService } from './services/pokeapi.service';

@Component({
  selector: 'app-root',
  imports: [PokemonCard],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private readonly pokeapiService = inject(PokeapiService);

  readonly pokemons = signal<Pokemon[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  ngOnInit(): void {
    this.pokeapiService.getPokemons().subscribe({
      next: (pokemons) => {
        this.pokemons.set(pokemons);
        this.loading.set(false);
      },
      error: (err) => {
        console.error(err);
        this.error.set('No se pudieron cargar los Pokémon. Intenta de nuevo más tarde.');
        this.loading.set(false);
      },
    });
  }
}
