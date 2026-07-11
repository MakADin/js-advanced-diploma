import themes from "./themes";
import PositionedCharacter from "./PositionedCharacter";
import Bowman from "./characters/Bowman";
import Magician from "./characters/Magician";
import Swordsman from "./characters/Swordsman";
import Daemon from "./characters/Daemon";
import Undead from "./characters/Undead";
import Vampire from "./characters/Vampire";
import { generateTeam } from "./generators";
import GameState from "./GameState";
import GamePlay from "./GamePlay";

export default class GameController {
  constructor(gamePlay, stateService) {
    this.gamePlay = gamePlay;
    this.stateService = stateService;
    this.selectedCharacter = null;
    this.gameState = new GameState();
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

    this.gamePlay.redrawPositions(this.positionedCharacters);

    this.gamePlay.addCellEnterListener(this.onCellEnter);
    this.gamePlay.addCellLeaveListener(this.onCellLeave);
    this.gamePlay.addCellClickListener(this.onCellClick);

    // TODO: add event listeners to gamePlay events
    // TODO: load saved stated from stateService
  }

  getStartPositiones(side) {
    const positions = [];
    const size = this.gamePlay.boardSize;

    for (let i = 0; i < size * size; i += 8) {
      if (side === "player") {
        positions.push(i, i + 1);
      } else if (side === "enemy") {
        positions.push(i + size - 2, i + size - 1);
      }
    }
    return positions;
  }

  onCellClick = (index) => {
    const characterInCell = this.positionedCharacters.find(
      (p) => p.position === index,
    );

    if (characterInCell) {
      const hero = characterInCell.character;

      if (
        hero instanceof Swordsman ||
        hero instanceof Bowman ||
        hero instanceof Magician
      ) {
        if (index === this.gameState.selectedCellIndex) {
          return;
        }
        if (this.gameState.selectedCellIndex !== null) {
          this.gamePlay.deselectCell(this.gameState.selectedCellIndex);
        }
        this.gamePlay.selectCell(index);
        this.gameState.selectedCellIndex = index;
      } else {
        GamePlay.showError("Это персонаж противника! Выберите своего героя.");
      }
    }

    //     if (this.selectedCharacter && this.selectedCharacter.position === index) {
    //       return;
    //     }

    //     if (this.selectedCharacter) {
    //       this.gamePlay.deselectCell(this.selectedCharacter.position);
    //     }

    //     this.selectedCharacter = characterInCell;
    //     this.gamePlay.selectCell(index);
  };

  onCellEnter = (index) => {
    const characterInCell = this.positionedCharacters.find(
      (p) => p.position === index,
    );
    if (characterInCell) {
      const level = characterInCell.character.level;
      const attack = characterInCell.character.attack;
      const defense = characterInCell.character.defense;
      const health = characterInCell.character.health;
      const charTooltip = `\u{1F396} ${level} \u{2694} ${attack} \u{1F6E1} ${defense} \u{2764} ${health}`;

      this.gamePlay.showCellTooltip(charTooltip, index);
    }
    if (this.selectedCharacter && this.selectedCharacter.position === index) {
      this.gamePlay.selectCell(index);
    }
  };

  onCellLeave = (index) => {
    this.gamePlay.hideCellTooltip(index);
    if (this.selectedCharacter && this.selectedCharacter.position === index) {
      this.gamePlay.selectCell(index);
    }
  };
}
