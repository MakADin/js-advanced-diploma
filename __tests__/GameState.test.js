import GameState from "../src/js/GameState";

describe("GameState class", () => {
  test("корректно создавать объект с методом static from()", () => {
    const sampleObject = {
      turn: "computer",
      selectedCellIndex: 5,
    };

    const state = GameState.from(sampleObject);

    expect(state).toBeInstanceOf(GameState);
    expect(state.turn).toBe("computer");
    expect(state.selectedCellIndex).toBe(5);
  });

  test("должен возвращать null если null или undefined передан в static from()", () => {
    expect(GameState.from(null)).toBeNull();
    expect(GameState.from(undefined)).toBeNull();
  });
});
