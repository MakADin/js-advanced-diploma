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
import {
  canMove,
  canAttack,
  findBestAttack,
  findBestMove,
  calculateDamage,
  getStartPositiones,
} from "./utils";

export default class GameController {
  constructor(gamePlay, stateService) {
    this.gamePlay = gamePlay;
    this.stateService = stateService;
    this.gameState = new GameState();
    this.positionedCharacters = [];
    this.levelThemes = ["prairie", "desert", "arctic", "mountain"];
    this.currentLevel = 1;
  }

  init() {
    this.currentLevel = 1;
    this.startLevel();
  }

  startLevel() {
    const themeKey =
      this.levelThemes[(this.currentLevel - 1) % this.levelThemes.length];
    this.gamePlay.drawUi(themes[themeKey]);

    const playerPositiones = getStartPositiones(
      "player",
      this.gamePlay.boardSize,
    );
    const enemyPositiones = getStartPositiones(
      "enemy",
      this.gamePlay.boardSize,
    );

    this.positionedCharacters = [];

    const playerTeam = generateTeam([Bowman, Swordsman, Magician], 1, 3);
    const enemyTeam = generateTeam([Daemon, Undead, Vampire], 1, 3);

    this.spawnTeam(playerTeam.characters, playerPositiones);
    this.spawnTeam(enemyTeam.characters, enemyPositiones);

    this.gamePlay.redrawPositions(this.positionedCharacters);
    this.gamePlay.addCellEnterListener(this.onCellEnter);
    this.gamePlay.addCellLeaveListener(this.onCellLeave);
    this.gamePlay.addCellClickListener(this.onCellClick);
  }

  spawnTeam(characters, avaliablePositions) {
    characters.forEach((character) => {
      const randomIndex = Math.floor(Math.random() * avaliablePositions.length);
      const position = avaliablePositions.splice(randomIndex, 1)[0];
      this.positionedCharacters.push(
        new PositionedCharacter(character, position),
      );
    });
  }

  onCellClick = async (index) => {
    if (this.gameState.turn === "computer") return;

    const characterInCell = this.positionedCharacters.find(
      (p) => p.position === index,
    );
    const fromIndex = this.gameState.selectedCellIndex;
    const activeCharacter =
      fromIndex !== null
        ? this.positionedCharacters.find((p) => p.position === fromIndex)
        : null;

    if (characterInCell) {
      if (this.isPlayerHero(characterInCell.character)) {
        if (index === fromIndex) {
          return;
        }
        if (fromIndex !== null) {
          this.gamePlay.deselectCell(fromIndex);
        }
        this.gamePlay.selectCell(index);
        this.gameState.selectedCellIndex = index;
      } else {
        if (fromIndex === null) {
          GamePlay.showError("Это персонаж противника! Выберите своего героя.");
          return;
        }

        const attacker = activeCharacter.character;
        const target = characterInCell.character;

        if (
          canAttack(
            fromIndex,
            index,
            attacker.attackRange,
            this.gamePlay.boardSize,
          )
        ) {
          const damage = Math.max(
            attacker.attack - target.defence,
            attacker.attack * 0.1,
          );
          const roundedDamage = Math.round(damage);

          await this.gamePlay.showDamage(index, roundedDamage);

          target.health -= roundedDamage;

          if (target.health <= 0) {
            this.positionedCharacters = this.positionedCharacters.filter(
              (p) => p.position !== index,
            );
          }

          this.handleActionEnd(fromIndex);
        } else {
          GamePlay.showError("Враг слишком далеко для атаки!");
        }
      }
      return;
    }

    if (activeCharacter) {
      const { moveRange } = activeCharacter.character;
      if (canMove(fromIndex, index, moveRange, this.gamePlay.boardSize)) {
        activeCharacter.position = index;
        this.handleActionEnd(fromIndex);
      } else {
        GamePlay.showError("Сюда переместиться нельзя! Превышен радиус хода.");
      }
    }
  };

  handleActionEnd(fromIndex) {
    this.gamePlay.deselectCell(fromIndex);
    this.gameState.selectedCellIndex = null;
    this.gamePlay.redrawPositions(this.positionedCharacters);
    this.gameState.turn = "computer";
    this.executeComputerTurn();
  }

  executeComputerTurn = async () => {
    if (this.gameState.turn !== "computer") return;

    const boardSize = this.gamePlay.boardSize;
    const computerTeam = this.positionedCharacters.filter(
      (p) => !this.isPlayerHero(p.character),
    );
    const playerTeam = this.positionedCharacters.filter((p) =>
      this.isPlayerHero(p.character),
    );

    if (computerTeam.length === 0 || playerTeam.length === 0) return;

    const bestAttack = findBestAttack(computerTeam, playerTeam, boardSize);

    if (bestAttack) {
      const { attacker, target } = bestAttack;
      const roundedDamage = calculateDamage(
        attacker.character,
        target.character,
      );

      this.gamePlay.selectCell(target.position, "red");
      await this.gamePlay.showDamage(target.position, roundedDamage);
      target.character.health -= roundedDamage;
      this.gamePlay.deselectCell(target.position);

      if (target.character.health <= 0) {
        this.positionedCharacters = this.positionedCharacters.filter(
          (p) => p.position !== target.position,
        );
      }

      this.endComputerTurn();
      return;
    }

    const movement = findBestMove(
      computerTeam,
      playerTeam,
      this.positionedCharacters,
      boardSize,
    );

    if (movement) {
      const { positionedCharacter, targetPosition } = movement;
      positionedCharacter.position = targetPosition;
    }

    this.endComputerTurn();
  };

  endComputerTurn() {
    this.gamePlay.redrawPositions(this.positionedCharacters);
    this.gameState.turn = "player";
  }

  onCellEnter = (index) => {
    const characterInCell = this.positionedCharacters.find(
      (p) => p.position === index,
    );
    const fromIndex = this.gameState.selectedCellIndex;
    const boardSize = this.gamePlay.boardSize;

    if (characterInCell) {
      const { level, attack, defence, health } = characterInCell.character;
      const charTooltip = `\u{1F396} ${level} \u{2694} ${attack} \u{1F6E1} ${defence} \u{2764} ${health}`;
      this.gamePlay.showCellTooltip(charTooltip, index);
    }

    if (fromIndex === null) {
      if (characterInCell) {
        this.gamePlay.setCursor(
          this.isPlayerHero(characterInCell.character)
            ? cursors.pointer
            : cursors.notallowed,
        );
      } else {
        this.gamePlay.setCursor(cursors.auto);
      }
      return;
    }

    const selectedHeroPositioned = this.positionedCharacters.find(
      (p) => p.position === fromIndex,
    );
    const { moveRange, attackRange } = selectedHeroPositioned.character;

    if (characterInCell) {
      if (this.isPlayerHero(characterInCell.character)) {
        this.gamePlay.setCursor(cursors.pointer);
      } else if (canAttack(fromIndex, index, attackRange, boardSize)) {
        this.gamePlay.selectCell(index, "red");
        this.gamePlay.setCursor(cursors.crosshair);
      } else [this.gamePlay.setCursor(cursors.notallowed)];
    } else {
      if (canMove(fromIndex, index, moveRange, boardSize)) {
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
