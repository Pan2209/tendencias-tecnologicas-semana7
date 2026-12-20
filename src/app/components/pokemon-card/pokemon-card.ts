import { Component, computed, input } from '@angular/core';
import { Pokemon } from '../../models/pokemon';

@Component({
  selector: 'app-pokemon-card',
  imports: [],
  templateUrl: './pokemon-card.html',
  styleUrl: './pokemon-card.css'
})
export class PokemonCard {
  readonly pokemon = input.required<Pokemon>();

  readonly number = computed(() => `#${String(this.pokemon().id).padStart(3, '0')}`);
}
