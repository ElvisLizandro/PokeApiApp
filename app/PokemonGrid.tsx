"use client";

import { useState, useEffect, useRef } from "react";
import styles from "./page.module.css";
import Card from "./components/Card";

import { Pokemon, getTypeIcon, getTypeSpanish } from './utils/pokemon';

export default function PokemonGrid({ 
  initialPokemons, 
  masterList 
}: { 
  initialPokemons: Pokemon[],
  masterList: { name: string, url: string }[] 
}) {
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(32);
  const [displayedPokemons, setDisplayedPokemons] = useState<Pokemon[]>(initialPokemons);
  const [isSearching, setIsSearching] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  
  // Keep a local cache so we don't re-fetch the same pokemon repeatedly
  const cacheRef = useRef<Record<string, Pokemon>>({});
  
  useEffect(() => {
    console.log('🔎 Effect triggered, query:', query);

    // Populate initial cache
    initialPokemons.forEach(p => {
      cacheRef.current[p.name] = p;
    });
  }, [initialPokemons]);

  useEffect(() => {
    setLimit(32);
  }, [query]);

  // Init query from URL on first render (preserves desktop behavior)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('q') ?? '';
    if (q && q !== query) {
      setQuery(q);
    }
  }, []);

  // Update URL when query changes (no page reload)
  useEffect(() => {
    const url = new URL(window.location as any);
    if (query) {
      url.searchParams.set('q', query);
    } else {
      url.searchParams.delete('q');
    }
    window.history.replaceState(null, '', url.toString());
  }, [query]);

  useEffect(() => {
    const q = query.toLowerCase().trim();
    const timer = setTimeout(async () => {
      let filteredMaster = masterList;
      if (q) {
        filteredMaster = masterList.filter(m => {
          if (m.name.includes(q)) return true;
          const cached = cacheRef.current[m.name];
          if (cached) {
            return cached.types.some(t => 
              t.toLowerCase().includes(q) || 
              getTypeSpanish(t).toLowerCase().includes(q)
            );
          }
          return false;
        });
      }

      const topItems = filteredMaster.slice(0, limit);
      setHasMore(filteredMaster.length > limit);
      console.log('Fetching details for', topItems.length, 'items');
      const detailedResults = await Promise.all(topItems.map(async (m) => {
        if (cacheRef.current[m.name]) return cacheRef.current[m.name];
        try {
          const res = await fetch(m.url);
          if (!res.ok) { return null; }
          const pData = await res.json();
          console.log('Fetched Pokemon:', pData.name);
          const newPoke: Pokemon = {
            id: pData.id,
            name: pData.name,
            types: pData.types.map((t: any) => t.type.name),
            image: pData.sprites.other['official-artwork'].front_default,
            base_experience: pData.base_experience
          };
          cacheRef.current[m.name] = newPoke;
          return newPoke;
        } catch (e) {
          return null;
        }
      }));

      const validResults = detailedResults.filter(Boolean) as Pokemon[];
      validResults.sort((a, b) => a.id - b.id);
      setDisplayedPokemons(validResults);
      console.log('Setting displayedPokemons, count:', validResults.length);
      setIsSearching(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [query, limit, masterList]);

  // Si no hay resultados y estamos buscando, mostramos loading
  return (
    <>
      <div className={styles.container}>
        <header className={styles.header}>
          <div className={styles.titleWrapper}>
            <div className={styles.pokeballLogo}></div>
            <h1 className={styles.title}>GLOBAL POKÉDEX <span>| CATALOG</span></h1>
          </div>
        </header>

        <div className={styles.searchContainer}>
          <div className={styles.searchWrapper}>
            <input 
              type="search"
              placeholder="BUSCAR POR NOMBRE O TIPO..."
              className={styles.searchInput}
              value={query}
              onInput={(e) => {
                const val = (e.target as HTMLInputElement).value;
                setQuery(val);
              }}
              onChange={(e) => {
                const val = (e.target as HTMLInputElement).value;
                setQuery(val);
              }}
              onCompositionEnd={(e) => setQuery(e.currentTarget.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  const el = document.activeElement as HTMLElement;
                  if (el && el.blur) el.blur();
                }
              }}
              autoComplete="off"
              spellCheck="false"
              autoCorrect="off"
              autoCapitalize="none"
            />
          </div>
        </div>

        <main className={styles.grid}>
          {displayedPokemons.length > 0 ? (
            displayedPokemons.map((pokemon: Pokemon) => {
              const primaryType = pokemon.types[0];
              const borderClass = styles[`cardBorder_${primaryType}`] || styles.cardBorder_normal;
              const badgeClass = styles[`typeBadge_${primaryType}`] || styles.typeBadge_normal;
              const displayName = pokemon.name.toUpperCase();

              return (
                <Card key={pokemon.id} pokemon={pokemon} />
              );
            })
          ) : (
            <div style={{gridColumn: '1 / -1', textAlign: 'center', padding: '50px', fontSize: '18px', color: '#666'}}>
              {isSearching ? "Buscando en la PokeAPI..." : `No se encontraron Pokémon que coincidan con "${query}".`}
            </div>
          )}
        </main>

        {hasMore && (
          <div className={styles.loadMoreContainer}>
            <button className={styles.loadMoreBtn} type="button" onClick={() => setLimit(l => l + 32)} onTouchStart={() => setLimit(l => l + 32)} onTouchEnd={() => setLimit(l => l + 32)}>
             VER MÁS POKÉMON
           </button>
          </div>
        )}
      </div>

      <footer className={styles.footer}>
        CATÁLOGO DE POKÉMON GLOBAL | DATOS DE POKEAPI | © 2024
      </footer>
    </>
  );
}
