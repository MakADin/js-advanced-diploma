export default class GameState {
  constructor() {
    this.turn = "player";
    this.selectedCellIndex = null;
  }

  static from(object) {
    if (!object) {
      return null;
    }

    const state = new GameState();

    state.turn = object.turn || "player";
    state.selectedCellIndex =
      object.selectedCellIndex !== undefined ? object.selectedCellIndex : null;

    return state;
  }
}
