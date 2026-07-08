import themes from "./themes";
import PositionedCharacter from "./PositionedCharacter";
import Bowman from "./characters/Bowman";
import Magician from "./characters/Magician";
import Swordsman from "./characters/Swordsman";
import Daemon from "./characters/Daemon";
import Undead from "./characters/Undead";
import Vampire from "./characters/Vampire";
import { generateTeam } from "./generators";

export default class GameController {
  constructor(gamePlay, stateService) {
    this.gamePlay = gamePlay;
    this.stateService = stateService;
    this.boardSize = this.gamePlay.boardSize;
    this.positionedCharacters = [];
  }

  init() {
    this.gamePlay.drawUi(themes.prairie);
    this.positionedCharacters = [];

    const playerTypes = [Bowman, Swordsman, Magician];
    const enemyTypes = [Daemon, Undead, Vampire];

    const playerTeam = generateTeam(playerTypes, 1, 3);
    const enemyTeam = generateTeam(enemyTypes, 1, 3);

    const playerPositiones = this.getStartPositiones("player");
    const enemyPositiones = this.getStartPositiones("enemy");

    playerTeam.characters.forEach((character) => {
      const randomIndex = Math.floor(Math.random() * playerPositiones.length);
      const position = playerPositiones.splice(randomIndex, 1)[0];
      this.positionedCharacters.push(
        new PositionedCharacter(character, position),
      );
    });

    enemyTeam.characters.forEach((character) => {
      const randomIndex = Math.floor(Math.random() * playerPositiones.length);
      const position = enemyPositiones.splice(randomIndex, 1)[0];
      this.positionedCharacters.push(
        new PositionedCharacter(character, position),
      );
    });

    this.gamePlay.redrawPositions(this.positionedCharacters)

    // TODO: add event listeners to gamePlay events
    // TODO: load saved stated from stateService
  }

  getStartPositiones(side) {
    const positions = [];
    const size = this.boardSize;

    for (let i = 0; i < size * size; i += 8) {
      if (side === "player") {
        positions.push(i, i + 1);
      } else if (side === "enemy") {
        positions.push(i + size - 2, i + size - 1);
      }
    }
    return positions;
  }

  onCellClick(index) {
    // TODO: react to click
  }

  onCellEnter(index) {
    // TODO: react to mouse enter
  }

  onCellLeave(index) {
    // TODO: react to mouse leave
  }
}
