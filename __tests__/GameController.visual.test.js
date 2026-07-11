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
import PositionedCharacter from "../src/js/PositionedCharacter";
import Swordsman from "../src/js/characters/Swordsman";
import Vampire from "../src/js/characters/Vampire";
import cursors from "../src/js/cursors";

jest.spyOn(GamePlay.prototype, "drawUi").mockImplementation(() => {});
jest.spyOn(GamePlay.prototype, "redrawPositions").mockImplementation(() => {});
jest.spyOn(GamePlay.prototype, "showCellTooltip").mockImplementation(() => {});
jest.spyOn(GamePlay.prototype, "hideCellTooltip").mockImplementation(() => {});
jest.spyOn(GamePlay.prototype, "selectCell").mockImplementation(() => {});
jest.spyOn(GamePlay.prototype, "deselectCell").mockImplementation(() => {});
jest.spyOn(GamePlay.prototype, "setCursor").mockImplementation(() => {});

describe("Проверка визуального отклика в onCellEnter", () => {
  let gamePlayMock;
  let controller;
  let showErrorSpy;

  beforeEach(() => {
    jest.clearAllMocks();
    gamePlayMock = new GamePlay();
    gamePlayMock.boardSize = 8;
    controller = new GameController(gamePlayMock, {});

    const playerHero = new PositionedCharacter(new Swordsman(1), 10);
    const closeEnemy = new PositionedCharacter(new Vampire(1), 11);
    const farEnemy = new PositionedCharacter(new Vampire(1), 63);

    controller.positionedCharacters = [playerHero, closeEnemy, farEnemy];

    showErrorSpy = jest.spyOn(GamePlay, "showError").mockImplementation(() => {});
  });

  afterEach(() => {
    showErrorSpy.mockClear();
  });

  test("должен подсвечивать пустую доступную клетку зеленым цветом", () => {
    controller.gameState.selectedCellIndex = 10;
    controller.onCellEnter(14);

    expect(gamePlayMock.selectCell).toHaveBeenCalledWith(14, "green");
    expect(gamePlayMock.setCursor).toHaveBeenCalledWith(cursors.pointer);
  });

  test("должен подсвечивать врага в радиусе атаки красным цветом", () => {
    controller.gameState.selectedCellIndex = 10;

    controller.onCellEnter(11);

    expect(gamePlayMock.selectCell).toHaveBeenCalledWith(11, "red");
    expect(gamePlayMock.setCursor).toHaveBeenCalledWith(cursors.crosshair);
  });

  test("должен менять курсор на not-allowed, если враг вне радиуса атаки", () => {
    controller.gameState.selectedCellIndex = 10;

    controller.onCellEnter(63);

    expect(gamePlayMock.selectCell).not.toHaveBeenCalledWith(63, "red");
    expect(gamePlayMock.setCursor).toHaveBeenCalledWith(cursors.notallowed);
  });

  test("должен менять курсор на pointer без подсветки при наведении на своего другого героя", () => {
    const secondPlayerHero = new PositionedCharacter(new Swordsman(1), 3);
    controller.positionedCharacters.push(secondPlayerHero);

    controller.gameState.selectedCellIndex = 10;
    controller.onCellEnter(3);

    expect(gamePlayMock.selectCell).not.toHaveBeenCalled();
    expect(gamePlayMock.setCursor).toHaveBeenCalledWith(cursors.pointer);
  });
});
