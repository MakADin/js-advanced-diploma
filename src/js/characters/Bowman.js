import Character from "../Character";

export default class Bowman extends Character {
  constructor(level) {
    super(level, "bowman");
    this.attack = 250;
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
