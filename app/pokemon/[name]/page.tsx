import Link from 'next/link';
import { notFound } from 'next/navigation';


async function getPokemon(name: string) {
  const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`, {
    next: { revalidate: 86400 } // cache for a day
  });
  if (!res.ok) return null;
  return res.json();
}

async function getSpecies(name: string) {
  const res = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${name}`, {
    next: { revalidate: 86400 }
  });
  if (!res.ok) return null;
  return res.json();
}

const getTypeIcon = (type: string) => {
  const icons: Record<string, string> = {
    electric: '⚡', fire: '🔥', water: '💧', grass: '🌿', bug: '🐛',
    poison: '☠️', normal: '⭐', flying: '🦅', ground: '⛰️', fairy: '✨',
    fighting: '🥊', psychic: '🔮', rock: '🪨', ghost: '👻', dragon: '🐉',
    ice: '❄️', steel: '🛡️', dark: '🌑'
  };
  return icons[type] || '🌀';
};

const getTypeSpanish = (type: string) => {
  const translations: Record<string, string> = {
    electric: 'ELÉCTRICO', fire: 'FUEGO', water: 'AGUA', grass: 'PLANTA', bug: 'BICHO',
    poison: 'VENENO', normal: 'NORMAL', flying: 'VOLADOR', ground: 'TIERRA',
    fairy: 'HADA', fighting: 'LUCHA', psychic: 'PSÍQUICO', rock: 'ROCA',
    ghost: 'FANTASMA', dragon: 'DRAGÓN', ice: 'HIELO', steel: 'ACERO', dark: 'SINIESTRO'
  };
  return translations[type] || type.toUpperCase();
}

const getTypeColor = (type: string) => {
  const colors: Record<string, string> = {
    normal: 'from-gray-400 to-gray-500',
    fire: 'from-orange-500 to-red-500',
    water: 'from-blue-400 to-blue-600',
    grass: 'from-green-400 to-green-600',
    electric: 'from-yellow-300 to-yellow-500',
    ice: 'from-cyan-300 to-blue-300',
    fighting: 'from-red-600 to-red-800',
    poison: 'from-purple-500 to-purple-700',
    ground: 'from-yellow-600 to-yellow-800',
    flying: 'from-indigo-300 to-purple-400',
    psychic: 'from-pink-400 to-pink-600',
    bug: 'from-lime-500 to-green-600',
    rock: 'from-yellow-700 to-yellow-900',
    ghost: 'from-indigo-600 to-purple-800',
    dragon: 'from-indigo-500 to-indigo-800',
    dark: 'from-gray-700 to-gray-900',
    steel: 'from-gray-400 to-gray-600',
    fairy: 'from-pink-300 to-pink-500',
  };
  return colors[type] || 'from-gray-400 to-gray-600';
};

export default async function PokemonPage({ params }: { params: Promise<{ name: string }> }) {
  const resolvedParams = await params;
  const { name } = resolvedParams;
  
  const pokemon = await getPokemon(name);
  if (!pokemon) return notFound();

  const species = await getSpecies(name);
  const primaryType = pokemon.types[0]?.type.name || 'normal';
  const gradientClass = getTypeColor(primaryType);

  // Description in Spanish
  let description = 'Un Pokémon misterioso...';
  if (species) {
    const entry = species.flavor_text_entries.find((e: any) => e.language.name === 'es');
    if (entry) {
      description = entry.flavor_text.replace(/\f/g, ' ').replace(/\n/g, ' ');
    }
  }

  const image = pokemon.sprites.other['official-artwork'].front_default || pokemon.sprites.front_default;

  // --------------------
  // Evolution chain handling
  // --------------------
  let evolutions: any[] = [];
  if (species?.evolution_chain?.url) {
    try {
      const evoRes = await fetch(species.evolution_chain.url, { next: { revalidate: 86400 } });
      if (evoRes.ok) {
        const evoData = await evoRes.json();
        // Flatten chain recursively
        const collect = (node: any) => {
          evolutions.push({ name: node.species.name });
          if (node.evolves_to && node.evolves_to.length) {
            node.evolves_to.forEach(collect);
          }
        };
        collect(evoData.chain);
        // Remove the current pokemon from the list (it will be first)
        evolutions = evolutions.filter(e => e.name !== name);
        // Fetch minimal data for each evolution (image and id)
        const evoDetails = await Promise.all(
          evolutions.map(async e => {
            const data = await getPokemon(e.name);
            return data ? { name: e.name, id: data.id, image: data.sprites.other['official-artwork'].front_default || data.sprites.front_default } : null;
          })
        );
        evolutions = evoDetails.filter(Boolean) as any[];
      }
    } catch (err) {
      console.error('Failed to load evolution chain', err);
    }
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br ${gradientClass} text-white p-4 md:p-8 flex flex-col items-center justify-center font-sans relative overflow-hidden`}>
      {/* Decorative background elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-black/10 rounded-full blur-3xl pointer-events-none"></div>

      <div className="w-full max-w-4xl flex justify-between items-center mb-8 z-10">
        <Link 
          href="/" 
          className="flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur-md px-4 py-2 rounded-full transition-all text-sm md:text-base font-semibold shadow-lg border border-white/20"
        >
          ← VOLVER AL CATÁLOGO
        </Link>
        <div className="text-white/80 font-mono text-xl md:text-2xl font-bold bg-black/20 px-4 py-1 rounded-full backdrop-blur-sm border border-white/10 shadow-inner">
          #{pokemon.id.toString().padStart(4, '0')}
        </div>
      </div>

      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8 z-10">
        {/* Left Column - Image */}
        <div className="flex flex-col items-center justify-center relative">
          <div className="absolute inset-0 bg-white/20 rounded-full blur-2xl transform scale-75 animate-pulse pointer-events-none"></div>
          {image ? (
            <img 
              src={image} 
              alt={pokemon.name} 
              className="w-64 h-64 md:w-96 md:h-96 object-contain z-10 drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)] hover:scale-105 transition-transform duration-500" 
            />
          ) : (
            <div className="w-64 h-64 md:w-96 md:h-96 flex items-center justify-center bg-black/20 rounded-full backdrop-blur-sm">
              <span className="text-2xl opacity-50">Sin imagen</span>
            </div>
          )}
          
          <h1 className="text-4xl md:text-6xl font-black uppercase tracking-wider mt-6 text-center drop-shadow-md">
            {pokemon.name}
          </h1>
          
          <div className="flex gap-3 mt-4">
            {pokemon.types.map((t: any) => (
              <div 
                key={t.type.name} 
                className="flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-1.5 rounded-full border border-white/30 shadow-sm"
              >
                <span>{getTypeIcon(t.type.name)}</span>
                <span className="font-bold text-sm tracking-wide">{getTypeSpanish(t.type.name)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column - Stats & Info */}
        <div className="flex flex-col gap-6">
          {/* Info Card */}
          <div className="bg-black/30 backdrop-blur-xl p-6 rounded-3xl border border-white/10 shadow-2xl">
            <p className="text-lg md:text-xl font-medium leading-relaxed italic opacity-90">
              "{description}"
            </p>
            
            <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-white/10">
              <div>
                <p className="text-white/50 text-xs font-bold tracking-widest uppercase mb-1">Altura</p>
                <p className="text-2xl font-semibold">{pokemon.height / 10} m</p>
              </div>
              <div>
                <p className="text-white/50 text-xs font-bold tracking-widest uppercase mb-1">Peso</p>
                <p className="text-2xl font-semibold">{pokemon.weight / 10} kg</p>
              </div>
            </div>
          </div>

          {/* Stats Card */}
          <div className="bg-white/10 backdrop-blur-xl p-6 rounded-3xl border border-white/10 shadow-2xl">
            <h3 className="text-xl font-bold mb-5 tracking-wide flex items-center gap-2">
              📊 ESTADÍSTICAS
            </h3>
            <div className="space-y-4">
              {pokemon.stats.map((s: any) => {
                const statName = s.stat.name.toUpperCase();
                const statValue = s.base_stat;
                const percentage = Math.min((statValue / 255) * 100, 100);
                
                return (
                  <div key={s.stat.name}>
                    <div className="flex justify-between text-sm mb-1 font-medium">
                      <span className="opacity-80">{statName}</span>
                      <span className="font-bold">{statValue}</span>
                    </div>
                    <div className="w-full bg-black/30 rounded-full h-3 overflow-hidden border border-white/5">
                      <div 
                        className="bg-white rounded-full h-3 transition-all duration-1000 ease-out" 
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Evolutions Section */}
      {evolutions.length > 0 && (
        <div className="w-full max-w-4xl mt-12 z-10">
          <h2 className="text-2xl font-bold mb-4 text-center">Evoluciones</h2>
          <div className="flex gap-6 overflow-x-auto px-2 py-4 scrollbar-thin scrollbar-thumb-white/30 scrollbar-track-transparent">
            {evolutions.map(evo => (
              <Link
                key={evo.id}
                href={`/pokemon/${evo.name}`}
                className="flex-shrink-0 w-32 text-center hover:scale-105 transition-transform"
              >
                <img
                  src={evo.image}
                  alt={evo.name}
                  className="w-24 h-24 mx-auto rounded-full border border-white/20 bg-white/10"
                />
                <p className="mt-2 capitalize text-sm font-medium text-white/90">{evo.name}</p>
                <p className="text-xs text-white/60">#{evo.id.toString().padStart(4, '0')}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}