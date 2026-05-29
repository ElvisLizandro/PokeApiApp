import PokemonGrid from "./PokemonGrid";
import { Pokemon } from "./utils/pokemon";

async function getInitialPokemons() {
  const res = await fetch('https://pokeapi.co/api/v2/pokemon?limit=32');
  const data = await res.json();
  
  const detailed = await Promise.all(data.results.map(async (p: any) => {
    const pRes = await fetch(p.url);
    const pData = await pRes.json();
    return {
      name: pData.name,
      id: pData.id,
      types: pData.types.map((t: any) => t.type.name),
      image: pData.sprites.other['official-artwork'].front_default,
      base_experience: pData.base_experience
    };
  }));
  
  return detailed;
}

async function getMasterList() {
  const res = await fetch('https://pokeapi.co/api/v2/pokemon?limit=2000');
  const data = await res.json();
  return data.results;
}

export default async function Home() {
  const [pokemons, masterList] = await Promise.all([getInitialPokemons(), getMasterList()]);

  return <PokemonGrid initialPokemons={pokemons} masterList={masterList} />;
}

