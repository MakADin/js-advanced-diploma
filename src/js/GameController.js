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
    this.gamePlay.addNewGameListener(this.onNewGame.bind(this));
    this.gamePlay.addSaveGameListener(this.onSaveGame.bind(this));
    this.gamePlay.addLoadGameListener(this.onLoadGame.bind(this));

    this.onNewGame();
  }

  onNewGame() {
    const previousMaxScore = this.gameState ? this.gameState.maxScores : 0;
    this.gameState = new GameState();
    this.gameState.maxScores = previousMaxScore;
    this.currentLevel = 1;
    this.startLevel();
  }

  onSaveGame() {
    const stateObject = GameState.pack(this);

    this.stateService.save(stateObject);

    GamePlay.showMessage("Игра успешно сохранена!");
  }

  onLoadGame() {
    try {
      const rawState = this.stateService.load();

      if (!rawState) {
        GamePlay.showError("Сохранений не найдено!");
        return;
      }

      const loadedState = GameState.from(rawState);

      // 3. Восстанавливаем простые свойства в контроллере
      this.currentLevel = loadedState.currentLevel;
      this.gameState.turn = loadedState.turn;
      this.gameState.selectedCellIndex = loadedState.selectedCellIndex;
      this.gameState.scores = loadedState.scores;
      this.gameState.maxScores = loadedState.maxScores;

      this.positionedCharacters = loadedState.positionedCharacters.map(
        (charData) => {
          const character = charData.character;
          let restoredChar;

          if (character.type === "bowman")
            restoredChar = new Bowman(character.level);
          else if (character.type === "swordsman")
            restoredChar = new Swordsman(character.level);
          else if (character.type === "magician")
            restoredChar = new Magician(character.level);
          else if (character.type === "vampire")
            restoredChar = new Vampire(character.level);
          else if (character.type === "undead")
            restoredChar = new Undead(character.level);
          else if (character.type === "daemon")
            restoredChar = new Daemon(character.level);

          restoredChar.health = character.health;
          restoredChar.attack = character.attack;
          restoredChar.defence = character.defence;

          return new PositionedCharacter(restoredChar, charData.position);
        },
      );

      const themeKey =
        this.levelThemes[(this.currentLevel - 1) % this.levelThemes.length];
      this.gamePlay.drawUi(themes[themeKey]);
      this.gamePlay.redrawPositions(this.positionedCharacters);

      if (this.gameState.selectedCellIndex !== null) {
        this.gamePlay.selectCell(this.gameState.selectedCellIndex);
      }

      GamePlay.showMessage("Игра успешно загружена!");
    } catch (error) {
      GamePlay.showError(
        "Не удалось загрузить игру: файл сохранения поврежден!",
      );
    }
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

    if (this.currentLevel === 1) {
      this.positionedCharacters = [];
      const playerTeam = generateTeam([Bowman, Swordsman, Magician], 1, 3);
      this.spawnTeam(playerTeam.characters, playerPositiones);
    } else {
      this.positionedCharacters.forEach((positionedHero) => {
        positionedHero.character.levelUp();
        const randomIndex = Math.floor(Math.random() * playerPositiones.length);
        positionedHero.position = playerPositiones.splice(randomIndex, 1)[0];
      });
    }

    const enemyTeam = generateTeam(
      [Daemon, Undead, Vampire],
      this.currentLevel,
      3,
    );
    this.spawnTeam(enemyTeam.characters, enemyPositiones);

    this.gameState.selectedCellIndex = null;
    this.gameState.turn = "player";
    this.gamePlay.redrawPositions(this.positionedCharacters);

    if (this.currentLevel === 1) {
      this.gamePlay.addCellEnterListener(this.onCellEnter);
      this.gamePlay.addCellLeaveListener(this.onCellLeave);
      this.gamePlay.addCellClickListener(this.onCellClick);
    }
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

  nextLevel() {
    const roundScores = this.positionedCharacters.reduce(
      (sum, p) => sum + p.character.health,
      0,
    );
    this.gameState.scores = roundScores;
    if (this.gameState.scores > this.gameState.maxScores) {
      this.gameState.maxScores = this.gameState.scores;
    }

    this.currentLevel += 1;
    if (this.currentLevel > 4) {
      GamePlay.showMessage(
        `Поздравляем! Вы прошли все уровни!\n Вы набрали ${this.gameState.scores} очков.\n Рекорд: ${this.gameState.maxScores}`,
      );
      this.gameState.turn = "none";
      return;
    }
    GamePlay.showMessage(
      `Уровень пройден!\n 
      Переход на уровень ${this.currentLevel}\n 
      Набрано очков: ${this.gameState.scores}`,
    );
    this.startLevel();
  }

  onCellClick = async (index) => {
    if (this.gameState.turn === "computer" || this.gameState.turn === "none")
      return;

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

          const enemyTeam = this.positionedCharacters.filter(
            (p) => !this.isPlayerHero(p.character),
          );
          if (enemyTeam.length === 0) {
            this.gamePlay.deselectCell(fromIndex);
            this.nextLevel();
            return;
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

    if (computerTeam.length === 0 || playerTeam.length === 0) {
      if (computerTeam.length === 0) {
        this.nextLevel();
      } else if (playerTeam.length === 0) {
        GamePlay.showMessage(
          `Игра окончена! Ваша команда полностью уничтожена. Очков набрано: ${this.gameState.scores}`,
        );
        this.gameState.turn = "none";
      }
      return;
    }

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

        const updatedPlayerTeam = this.positionedCharacters.filter((p) =>
          this.isPlayerHero(p.character),
        );
        if (updatedPlayerTeam === 0) {
          GamePlay.showMessage(
            `Игра окончена! Ваша команда полностью уничтожена. Очков набрано: ${this.gameState.scores}`,
          );
          this.gameState.turn = "none"; // Намертво блокируем игровое поле
          return;
        }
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
    if (this.gameState.turn === "computer" || this.gameState.turn === "none")
      return;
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
