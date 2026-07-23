import Character from "../Character";

export default class Vampire extends Character {
  constructor(level) {
    super(level, "vampire");
    this.attack = 25;
    this.defence = 25;
    this.moveRange = 2;
    this.attackRange = 2;

    if (level > 1) {
      const targetLevel = level;
      this.level = 1;
      for (let i = 1; i < targetLevel; i++) {
        this.levelUp();
      }
    }
  }
}
