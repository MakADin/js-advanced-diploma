import {
  jest,
  describe,
  test,
  expect,
  beforeEach,
  afterEach,
} from "@jest/globals";
import GameController from "../src/js/GameController";
import GamePlay from "../src/js/GamePlay";
import Bowman from "../src/js/characters/Bowman";
import Vampire from "../src/js/characters/Vampire";
import PositionedCharacter from "../src/js/PositionedCharacter";

jest.spyOn(GamePlay.prototype, "drawUi").mockImplementation(() => {});
jest.spyOn(GamePlay.prototype, "redrawPositions").mockImplementation(() => {});
jest.spyOn(GamePlay.prototype, "showCellTooltip").mockImplementation(() => {});
jest.spyOn(GamePlay.prototype, "hideCellTooltip").mockImplementation(() => {});
jest.spyOn(GamePlay.prototype, "selectCell").mockImplementation(() => {});
jest.spyOn(GamePlay.prototype, "deselectCell").mockImplementation(() => {});
jest.spyOn(GamePlay.prototype, "setCursor").mockImplementation(() => {});

describe("Проверка выбора персонажа и кликов в GameController", () => {
  let gamePlayMock;
  let controller;
  let showErrorSpy;

  beforeEach(() => {
    jest.clearAllMocks();
    gamePlayMock = new GamePlay();
    jest.spyOn(gamePlayMock, "showCellTooltip").mockImplementation(() => {});
    controller = new GameController(gamePlayMock, {});
    showErrorSpy = jest
      .spyOn(GamePlay, "showError")
      .mockImplementation(() => {});
  });

  afterEach(() => {
    showErrorSpy.mockClear();
  });

  test("Успешно выделаем героя игрока при клике", () => {
    const playerHero = new PositionedCharacter(new Bowman(1), 10);
    controller.positionedCharacters = [playerHero];

    controller.onCellClick(10);

    expect(gamePlayMock.selectCell).toHaveBeenCalledWith(10);
    expect(controller.gameState.selectedCellIndex).toBe(10);
  });

  test("Получаем ошибку и НЕ выделяем ячейку при клике на вражеском герое", () => {
    const enemyHero = new PositionedCharacter(new Vampire(1), 15);
    controller.positionedCharacters = [enemyHero];

    controller.onCellClick(15);

    expect(showErrorSpy).toHaveBeenCalledWith(
      "Это персонаж противника! Выберите своего героя.",
    );
    expect(gamePlayMock.selectCell).not.toHaveBeenCalled();
  });

  test("Должен снимать выделение с предыдущего персонажа при выборе нового", () => {
    const hero1 = new PositionedCharacter(new Bowman(1), 5);
    const hero2 = new PositionedCharacter(new Bowman(1), 8);
    controller.positionedCharacters = [hero1, hero2];

    controller.gameState.selectedCellIndex = 5;

    controller.onCellClick(8);

    expect(gamePlayMock.deselectCell).toHaveBeenCalledWith(5);
    expect(gamePlayMock.selectCell).toHaveBeenCalledWith(8);
    expect(controller.gameState.selectedCellIndex).toBe(8);
  });

  test("Должен показывать подсказку при наведении на персонажа", () => {
    const hero = {
      character: { level: 1, attack: 10, defense: 40, health: 50 },
      position: 3,
    };
    controller.positionedCharacters = [hero];
    controller.onCellEnter(3);
    expect(gamePlayMock.showCellTooltip).toHaveBeenCalledWith(
      "\u{1F396} 1 \u{2694} 10 \u{1F6E1} 40 \u{2764} 50",
      3,
    );
  });

  test("должен скрывать подсказку, когда мышь уходит с ячейки", () => {
    controller.onCellLeave(3);
    expect(gamePlayMock.hideCellTooltip).toHaveBeenCalledWith(3);
  });
});

describe("Получаем ячейки игрока и компьютера", () => {
  test("Получаем индексы ячеек игрока", () => {
    const mockGamePlay = { boardSize: 8 };
    const mockStateService = [];
    const controller = new GameController(mockGamePlay, mockStateService);
    const result = controller.getStartPositiones("player");
    expect(result).toEqual([
      0, 1, 8, 9, 16, 17, 24, 25, 32, 33, 40, 41, 48, 49, 56, 57,
    ]);
  });

  test("Получаем индексы ячеек компьютера", () => {
    const mockGamePlay = { boardSize: 8 };
    const mockStateService = [];
    const controller = new GameController(mockGamePlay, mockStateService);
    const result = controller.getStartPositiones("enemy");
    expect(result).toEqual([
      6, 7, 14, 15, 22, 23, 30, 31, 38, 39, 46, 47, 54, 55, 62, 63,
    ]);
  });
});
