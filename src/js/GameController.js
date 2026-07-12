import themes from "./themes";
import cursors from "./cursors";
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
import { canMove, canAttack } from "./utils";

export default class GameController {
  constructor(gamePlay, stateService) {
    this.gamePlay = gamePlay;
    this.stateService = stateService;
    this.gameState = new GameState();
  }

  init() {
    this.gamePlay.drawUi(themes.prairie);
    this.positionedCharacters = [];
    this.selectedCaracter = null;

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
      if (this.isPlayerHero(characterInCell.character)) {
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
    } else if (this.gameState.selectedCellIndex !== null) {
      const fromIndex = this.gameState.selectedCellIndex;
      const activeCharacter = this.positionedCharacters.find(
        (p) => p.position === fromIndex,
      );
      const { moveRange } = activeCharacter.character;

      if (canMove(fromIndex, index, moveRange, this.gamePlay.boardSize)) {
        this.gamePlay.deselectCell(fromIndex);
        activeCharacter.position = index;
        this.gameState.selectedCellIndex = null;
        this.gamePlay.redrawPositions(this.positionedCharacters);
        this.gameState.turn = "computer";
      } else {
        GamePlay.showError("Сюда переместиться нельзя! Превышен радиус хода.");
      }
    }
  };

  onCellEnter = (index) => {
    const characterInCell = this.positionedCharacters.find(
      (p) => p.position === index,
    );
    // 1. Показываем тултип, если в клетке кто-то есть
    if (characterInCell !== undefined) {
      const { level, attack, defense, health } = characterInCell.character;
      const charTooltip = `\u{1F396} ${level} \u{2694} ${attack} \u{1F6E1} ${defense} \u{2764} ${health}`;
      this.gamePlay.showCellTooltip(charTooltip, index);
    }
    // 2. Ситуация: НИКТО НЕ ВЫБРАН
    if (this.gameState.selectedCellIndex === null) {
      if (characterInCell !== undefined) {
        if (this.isPlayerHero(characterInCell.character)) {
          this.gamePlay.setCursor(cursors.pointer);
        } else {
          this.gamePlay.setCursor(cursors.notallowed);
        }
      } else {
        this.gamePlay.setCursor(cursors.auto);
      }
    }
    // 3. Ситуация: ПЕРСОНАЖ ИГРОКА УЖЕ ВЫБРАН
    if (this.gameState.selectedCellIndex !== null) {
      const selectedHeroPositioned = this.positionedCharacters.find(
        (p) => p.position === this.gameState.selectedCellIndex,
      );
      const { moveRange, attackRange } = selectedHeroPositioned.character;
      const boardSize = this.gamePlay.boardSize;

      // Сценарий А: Мы навели мышь на ДРУГОГО СВОЕГО персонажа
      if (
        characterInCell !== undefined &&
        this.isPlayerHero(characterInCell.character)
      ) {
        this.gamePlay.setCursor(cursors.pointer);
        return;
      }

      // Сценарий Б: Навели мышь на ВРАГА
      if (characterInCell !== undefined) {
        if (
          canAttack(
            this.gameState.selectedCellIndex,
            index,
            attackRange,
            boardSize,
          )
        ) {
          this.gamePlay.selectCell(index, "red");
          this.gamePlay.setCursor(cursors.crosshair);
        } else {
          this.gamePlay.setCursor(cursors.notallowed);
        }
        return;
      }

      // Сценарий В: Навели мышь на ПУСТУЮ КЛЕТКУ
      if (
        canMove(this.gameState.selectedCellIndex, index, moveRange, boardSize)
      ) {
        this.gamePlay.selectCell(index, "green");
        this.gamePlay.setCursor(cursors.pointer);
      } else {
        this.gamePlay.setCursor(cursors.notallowed);
      }
    }
  };

  onCellLeave = (index) => {
    this.gamePlay.hideCellTooltip(index);
    if (index !== this.gameState.selectedCellIndex) {
      this.gamePlay.deselectCell(index);
    }
  };

  isPlayerHero(character) {
    return (
      character &&
      (character instanceof Bowman ||
        character instanceof Swordsman ||
        character instanceof Magician)
    );
  }
}
