export default class GameState {
  constructor() {
    this.turn = "player";
    this.selectedCellIndex = null;
    this.currentLevel = 1;
    this.scores = 0;
    this.maxScores = 0;
    this.positionedCharacters = [];
  }

  static pack(controller) {
    const state = new GameState();
    state.turn = controller.gameState.turn;
    state.selectedCellIndex = controller.gameState.selectedCellIndex;
    state.currentLevel = controller.currentLevel;
    state.scores = controller.gameState.scores;
    state.maxScores = controller.gameState.maxScores;
    state.positionedCharacters = controller.positionedCharacters;
    return state;
  }

  static from(object) {
    if (!object) {
      return null;
    }

    const state = new GameState();

    state.turn = object.turn || "player";
    state.selectedCellIndex =
      object.selectedCellIndex !== undefined ? object.selectedCellIndex : null;
    state.currentLevel = object.currentLevel || 1;
    state.scores = object.scores || 0;
    state.maxScores = object.maxScores || 0;
    state.positionedCharacters = object.positionedCharacters || [];

    return state;
  }
}
