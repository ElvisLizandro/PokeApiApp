export interface Pokemon {
  id: number;
  name: string;
  types: string[];
  image: string;
  base_experience: number;
}

/**
 * Returns the emoji icon for a Pokémon type.
 */
export const getTypeIcon = (type: string): string => {
  const icons: Record<string, string> = {
    electric: '⚡', fire: '🔥', water: '💧', grass: '🌿', bug: '🐛',
    poison: '☠️', normal: '⭐', flying: '🦅', ground: '⛰️', fairy: '✨',
    fighting: '🥊', psychic: '🔮', rock: '🪨', ghost: '👻', dragon: '🐉',
    ice: '❄️', steel: '🛡️', dark: '🌑'
  };
  return icons[type] ?? '🌀';
};

/**
 * Returns the Spanish translation (uppercase) for a Pokémon type.
 */
export const getTypeSpanish = (type: string): string => {
  const translations: Record<string, string> = {
    electric: 'ELÉCTRICO', fire: 'FUEGO', water: 'AGUA', grass: 'PLANTA', bug: 'BICHO',
    poison: 'VENENO', normal: 'NORMAL', flying: 'VOLADOR', ground: 'TIERRA',
    fairy: 'HADA', fighting: 'LUCHA', psychic: 'PSÍQUICO', rock: 'ROCA',
    ghost: 'FANTASMA', dragon: 'DRAGÓN', ice: 'HIELO', steel: 'ACERO', dark: 'SINIESTRO'
  };
  return translations[type] ?? type.toUpperCase();
};
