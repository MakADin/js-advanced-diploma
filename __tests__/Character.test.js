import Character from "../src/js/Character";
import SuperBowman from "../src/js/characters/Bowman";

describe("Класс Character и его наследники", () => {
  test("Выброс ошибки в случае вызова new Character()", () => {
    expect(() => new Character()).toThrow(
      "Нельзя создавать объекты класса Character напрямую через new",
    );
  });

  test("Корректное создание персонажа Bowman", () => {
    const hero = new SuperBowman(1);
    expect(hero.level).toBe(1);
    expect(hero.health).toBe(50);
    expect(hero.attack).toBe(25);
    expect(hero.defence).toBe(25);
    expect(hero.type).toBe("bowman");
  });
});
