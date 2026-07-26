import Team from "./Team";
import Bowman from "./characters/Bowman";
import Swordsman from "./characters/Swordsman";
import Magician from "./characters/Magician";
import Vampire from "./characters/Vampire";
import Undead from "./characters/Undead";
import Daemon from "./characters/Daemon";

export default class GameState {
  constructor() {
    this.turn = "player";
    this.selectedCellIndex = null;
    this.currentLevel = 1;
    this.scores = 0;
    this.maxScores = 0;
    this.positionedCharacters = [];

    this.userTeam = new Team();
    this.botTeam = new Team();
  }

  static playerTypes = [Bowman, Swordsman, Magician];
  static enemyTypes = [Daemon, Undead, Vampire];

  static pack(controller) {
    const state = new GameState();
    state.turn = controller.gameState.turn;
    state.selectedCellIndex = controller.gameState.selectedCellIndex;
    state.currentLevel = controller.currentLevel;
    state.scores = controller.gameState.scores;
    state.maxScores = controller.gameState.maxScores;
    state.positionedCharacters = controller.positionedCharacters;
    state.userTeamCharacters = controller.gameState.userTeam.characters;
    state.botTeamCharacters = controller.gameState.botTeam.characters;

    return state;
  }

  static from(object, PositionedCharacterClass) {
    if (!object) return null;

    const state = new GameState();

    state.turn = object.turn || "player";
    state.selectedCellIndex =
      object.selectedCellIndex !== undefined ? object.selectedCellIndex : null;
    state.currentLevel = object.currentLevel || 1;
    state.scores = object.scores || 0;
    state.maxScores = object.maxScores || 0;

    state.userTeam.clear();
    state.botTeam.clear();

    const sides = {
      bowman: "player",
      swordsman: "player",
      magician: "player",
      vampire: "computer",
      undead: "computer",
      daemon: "computer",
    };

    state.positionedCharacters = (object.positionedCharacters || [])
      .map((charData) => {
        const restoredChar = GameState.restoreCharacterClass(
          charData.character,
        );

        if (!restoredChar) {
          console.error(
            "Не удалось восстановить класс для персонажа:",
            charData.character,
          );
          return null;
        }

        const charType = restoredChar.type
          ? restoredChar.type.toLowerCase()
          : "";
        const side = sides[charType];

        if (side === "player") {
          state.userTeam.add(restoredChar);
        } else {
          state.botTeam.add(restoredChar);
        }

        return new PositionedCharacterClass(restoredChar, charData.position);
      })
      .filter((p) => p !== null);

    return state;
  }

  static restoreCharacterClass(data) {
    if (!data) return null;

    let char;
    const type = data.type ? data.type.toLowerCase() : "";
    if (type === "bowman") char = new Bowman(data.level);
    else if (type === "swordsman") char = new Swordsman(data.level);
    else if (type === "magician") char = new Magician(data.level);
    else if (type === "vampire") char = new Vampire(data.level);
    else if (type === "undead") char = new Undead(data.level);
    else if (type === "daemon") char = new Daemon(data.level);

    if (char) {
      char.health = data.health;
      char.attack = data.attack;
      char.defence = data.defence;
    }
    return char;
  }
}
