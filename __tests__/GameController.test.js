import { jest, describe, test, expect, beforeEach } from "@jest/globals";
import GameController from "../src/js/GameController";
import GamePlay from "../src/js/GamePlay";

jest.spyOn(GamePlay.prototype, "drawUi").mockImplementation(() => {});
jest.spyOn(GamePlay.prototype, "redrawPositions").mockImplementation(() => {});
jest.spyOn(GamePlay.prototype, "showCellTooltip").mockImplementation(() => {});
jest.spyOn(GamePlay.prototype, "hideCellTooltip").mockImplementation(() => {});
jest.spyOn(GamePlay.prototype, "selectCell").mockImplementation(() => {});
jest.spyOn(GamePlay.prototype, "deselectCell").mockImplementation(() => {});

describe("GameController clicks", () => {
  let gamePlay;
  let controller;

  beforeEach(() => {
    jest.clearAllMocks();
    gamePlay = new GamePlay();
    controller = new GameController(gamePlay, {});
  });

  test("должен выделять персонажа игрока при клике", () => {
    const playerHero = { character: { type: "bowman" }, position: 5 };
    controller.positionedCharacters = [playerHero];
    controller.onCellClick(playerHero.position);
    expect(gamePlay.selectCell).toHaveBeenCalledWith(5);
  });

  test("НЕ должен выделять чужого персонажа при клике", () => {
    const emenyHero = { character: { type: "daemon" }, position: 12 };
    controller.positionedCharacters = [emenyHero];
    controller.onCellClick(emenyHero.position);
    expect(gamePlay.selectCell).not.toHaveBeenCalledWith();
    expect(controller.selectedCharacter).toBeNull();
  });

  test("Должен показывать подсказку при наведении на персонажа", () => {
    const hero = {
      character: { level: 1, attack: 10, defense: 40, health: 50 },
      position: 3,
    };
    controller.positionedCharacters = [hero];
    controller.onCellEnter(3);
    expect(gamePlay.showCellTooltip).toHaveBeenCalledWith(
      "\u{1F396} 1 \u{2694} 10 \u{1F6E1} 40 \u{2764} 50",
      3,
    );
  });

  test("должен скрывать подсказку, когда мышь уходит с ячейки", () => {
    controller.onCellLeave(3);
    expect(gamePlay.hideCellTooltip).toHaveBeenCalledWith(3);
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
