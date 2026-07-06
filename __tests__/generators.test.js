import { characterGenerator, generateTeam } from "../src/js/generators";
import Bowman from "../src/js/characters/Bowman";
import Swordsman from "../src/js/characters/Swordsman";

describe("Generators", () => {
  test("Генератор должен создавать персонажей только разрешенных типов и уровней", () => {
    const allowed = [Bowman, Swordsman];
    const generator = characterGenerator(allowed, 3);

    for (let i = 0; i < 20; i++) {
      const character = generator.next().value;

      const isValidClass =
        character instanceof Bowman || character instanceof Swordsman;

      expect(isValidClass).toBe(true);
      expect(character.level).toBeGreaterThanOrEqual(1);
      expect(character.level).toBeLessThanOrEqual(3);
    }
  });
});
