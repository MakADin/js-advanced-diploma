import GameController from "../src/js/GameController";

describe("Получаем ячейки игрока и компьютера", () => {
  test("Получаем индексы ячеек игрока", () => {
    const mockGamePlay = { boardSize: 8 };
    const mockStateService = [];
    const controller = new GameController(mockGamePlay, mockStateService);
    const result = controller.getStartPositiones('player');
    expect(result).toEqual([
      0, 1, 8, 9, 16, 17, 24, 25, 32, 33, 40, 41, 48, 49, 56, 57,
    ]);
  });

  test("Получаем индексы ячеек компьютера", () => {
    const mockGamePlay = { boardSize: 8 };
    const mockStateService = [];
    const controller = new GameController(mockGamePlay, mockStateService);
    const result = controller.getStartPositiones('enemy');
    expect(result).toEqual([6, 7, 14, 15, 22, 23, 30, 31, 38, 39, 46, 47, 54, 55, 62, 63])
  });
});
