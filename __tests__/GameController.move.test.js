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
import GameState from "../src/js/GameState";
import Swordsman from "../src/js/characters/Swordsman";
import PositionedCharacter from "../src/js/PositionedCharacter";

jest.spyOn(GamePlay.prototype, "drawUi").mockImplementation(() => {});
jest.spyOn(GamePlay.prototype, "redrawPositions").mockImplementation(() => {});
jest.spyOn(GamePlay.prototype, "showCellTooltip").mockImplementation(() => {});
jest.spyOn(GamePlay.prototype, "hideCellTooltip").mockImplementation(() => {});
jest.spyOn(GamePlay.prototype, "selectCell").mockImplementation(() => {});
jest.spyOn(GamePlay.prototype, "deselectCell").mockImplementation(() => {});
jest.spyOn(GamePlay.prototype, "setCursor").mockImplementation(() => {});

describe("GameController: Тестирование логики физического перемещения персонажа", () => {
  let gamePlayMock;
  let gameState;
  let controller;
  let showErrorSpy;

  beforeEach(() => {
    jest.clearAllMocks();

    gamePlayMock = new GamePlay();
    gamePlayMock.boardSize = 8;
    gameState = new GameState();

    controller = new GameController(gamePlayMock, gameState);

    showErrorSpy = jest.spyOn(GamePlay, "showError").mockImplementation(() => {});
  });

  afterEach(() => {
    showErrorSpy.mockClear();
  })
  test("Должен успешно переместить персонажа на пустую доступную ячейку", () => {
    const playerHero = new Swordsman(1);
    const positionedHero = new PositionedCharacter(playerHero, 0);

    controller.positionedCharacters = [positionedHero];
    controller.gameState.selectedCellIndex = 0;
    controller.gameState.turn = "player";

    controller.onCellClick(1);

    expect(positionedHero.position).toBe(1);
    expect(controller.gameState.selectedCellIndex).toBeNull();
    expect(controller.gameState.turn).toBe("computer");

    expect(gamePlayMock.deselectCell).toHaveBeenCalledWith(0); // Старое выделение убрано
    expect(gamePlayMock.redrawPositions).toHaveBeenCalledWith(
      controller.positionedCharacters,
    );
  });

  test("Не должен перемещать персонажа и должен показать ошибку, если клетка вне радиуса хода", () => {
    const playerHero = new Swordsman(1);
    const positionedHero = new PositionedCharacter(playerHero, 0);

    controller.positionedCharacters = [positionedHero];
    controller.gameState.selectedCellIndex = 0;
    controller.gameState.turn = "player";
    controller.onCellClick(45);

    expect(positionedHero.position).toBe(0);
    expect(controller.gameState.selectedCellIndex).toBe(0);
    expect(controller.gameState.turn).toBe("player");

    expect(gamePlayMock.redrawPositions).not.toHaveBeenCalled();
    expect(GamePlay.showError).toHaveBeenCalledWith(
      "Сюда переместиться нельзя! Превышен радиус хода.",
    );
  });
});
