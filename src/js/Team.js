export default class Team {
  constructor(characters = []) {
    this.members = new Set();

    if (Array.isArray(characters)) {
      characters.forEach((character) => this.members.add(character));
    }
  }

  add(character) {
    this.members.add(character);
  }

  addAll(...characters) {
    characters.forEach((character) => this.members.add(character));
  }

  has(character) {
    return this.members.has(character);
  }

  delete(character) {
    this.members.delete(character);
  }

  clear() {
    this.members.clear();
  }

  get characters() {
    return Array.from(this.members);
  }
}
