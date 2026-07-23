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
import Vampire from "../src/js/characters/Vampire";
import PositionedCharacter from "../src/js/PositionedCharacter";

jest.spyOn(GamePlay.prototype, "drawUi").mockImplementation(() => {});
jest.spyOn(GamePlay.prototype, "redrawPositions").mockImplementation(() => {});
jest.spyOn(GamePlay.prototype, "showCellTooltip").mockImplementation(() => {});
jest.spyOn(GamePlay.prototype, "hideCellTooltip").mockImplementation(() => {});
jest.spyOn(GamePlay.prototype, "selectCell").mockImplementation(() => {});
jest.spyOn(GamePlay.prototype, "deselectCell").mockImplementation(() => {});
jest.spyOn(GamePlay.prototype, "setCursor").mockImplementation(() => {});
jest.spyOn(GamePlay.prototype, "showDamage").mockResolvedValue(true);

describe("GameController: Тестирование логики атаки персонажа", () => {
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

    showErrorSpy = jest
      .spyOn(GamePlay, "showError")
      .mockImplementation(() => {});
  });

  afterEach(() => {
    showErrorSpy.mockClear();
  });

  test("Должен успешно успешно нанести урон врагу, обновить здоровье и передать ход", async () => {
    const attackerHero = new Swordsman(1);
    attackerHero.attack = 40;
    attackerHero.defence = 10;
    attackerHero.attackRange = 1;
    const positionedAttacker = new PositionedCharacter(attackerHero, 0);

    const targetHero = new Vampire(1);
    targetHero.attack = 25;
    targetHero.defence = 25;
    targetHero.health = 50;
    const positionedTarget = new PositionedCharacter(targetHero, 1);

    controller.positionedCharacters = [positionedAttacker, positionedTarget];
    controller.gameState.selectedCellIndex = 0;
    controller.gameState.turn = "player";
    const expectedDamage = 15;
    const computerTurnSpy = jest
      .spyOn(controller, "executeComputerTurn")
      .mockImplementation(() => Promise.resolve());
    await controller.onCellClick(1);

    expect(gamePlayMock.showDamage).toHaveBeenCalledWith(1, expectedDamage);
    expect(controller.gameState.turn).toBe("computer");
    expect(targetHero.health).toBe(35);
    expect(controller.gameState.selectedCellIndex).toBeNull();

    computerTurnSpy.mockRestore();
  });
});
