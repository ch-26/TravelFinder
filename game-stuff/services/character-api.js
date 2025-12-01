export async function fetchCharacters() {
    try {
        //step 1 request
        const response = await fetch("https://pokeapi.co/api/v2/pokemon?limit=20");
        const data = await response.json();

        //step 2 fetfch details foreach pokemon
        const characters = await Promise.all(
            data.results.map(async (pokemon) => {
                const res = await fetch(pokemon.url);
                const details = await res.json();

                //map pokemon stats
                const score = details.base_experience; // using base experience as score
                const health = details.stats.find((s) => s.stat.name === "hp")?.base_stat || 0;
                const resilience = details.stats.find((s) => s.stat.name === "special-defense")?.base_stat || 0;
                const exhaustion = details.weight; // using weight for exhaustion
                const defense = details.stats.find((s) => s.stat.name === "defense")?.base_stat || 0;

                return {
                    id: details.id,
                    name: details.name,
                    score,
                    health,
                    resilience,
                    exhaustion,
                    defense,
                    strength: details.stats.reduce((acc, s) => acc + s.base_stat, 0),
                    image: details.sprites.front_default,
                };
            })
        );

        //step 3 return mapped characters
        return characters;
    }   catch (error) {
        console.error("Error fetching characters:", error);
        return [];
    }
}