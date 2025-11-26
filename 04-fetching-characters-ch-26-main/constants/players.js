export const PLAYER_ONE = {
  name: "player1",
  totalScore: 1,
  totalHealth: 100,
  Stats: {
    resilience: 1,
    exhaustion: 1,
    defense: 0,
  },
  imgElement: "../public/player1.png",
  updateScore(scoreAmount) {
    this.totalScore += scoreAmount;
  },
  loseHealth(attackAmount) {
    const damage =
      (attackAmount * this.Stats.exhaustion - this.Stats.defense) /
      this.Stats.resilience;
      this.totalHealth = this.totalHealth - damage;
  },
  gainHealth(healthAmount) {
    const heal = (healthAmount / this.Stats.exhaustion) * this.Stats.resilience;
    this.totalHealth = this.totalHealth + heal;
  },
};

export const PLAYER_TWO = {
  name: "player2",
  totalScore: 1,
  totalHealth: 100,
  Stats: {
    resilience: 1,
    exhaustion: 1,
    defense: 0,
  },

  imgElement: "../public/eyeofcthulu.webp",
  updateScore(scoreAmount) {
    this.totalScore += scoreAmount;
  },
  loseHealth(attackAmount) {
    const damage =
      (attackAmount * this.Stats.exhaustion - this.Stats.defense) /
      this.Stats.resilience;
      this.totalHealth = this.totalHealth - damage;
  },
  gainHealth(healthAmount) {
    const heal = (healthAmount / this.Stats.exhaustion) * this.Stats.resilience;
    this.totalHealth = this.totalHealth + heal;
  },
};

//DO ES MODULE AND EXPORT
