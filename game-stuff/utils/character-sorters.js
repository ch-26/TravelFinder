export function sortByStrength(characters) {
    //sorts by health AND score
    return characters.sort((a, b) => {
        const strengthA = (a.health || 0) + (a.score || 0);
        const strengthB = (b.health || 0) + (b.score || 0);
        return strengthB - strengthA; 
    });
}