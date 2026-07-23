import { describe, test, expect } from "@jest/globals";
import Swordsman from "../src/js/characters/Swordsman";

describe("Character: Механика повышения уровня levelUp", () => {
  test("Должен корректно лечить персонажа на +80 здоровья, но не более 100", () => {
    const hero = new Swordsman(1);

    // Ситуация А: Здоровье было 10
    hero.health = 10;
    hero.levelUp();
    expect(hero.health).toBe(90); // 10 + 80 = 90

    // Ситуация Б: Здоровье было 80
    hero.health = 80;
    hero.levelUp();
    expect(hero.health).toBe(100); // 80 + 80 = 160 -> обрезается до 100
  });

  test("Должен увеличивать показатели атаки в зависимости от оставшегося здоровья", () => {
    const hero = new Swordsman(1);
    // Допустим, базовый Swordsman имеет атаку 40
    hero.attack = 40;

    // Ситуация А: У персонажа осталось 50% здоровья перед левелапом
    hero.health = 50;
    // Формула: Math.max(40, 40 * (80 + 50) / 100) = Math.max(40, 40 * 1.3) = 52
    hero.levelUp();
    expect(hero.attack).toBe(52);

    // Ситуация Б: У персонажа остался всего 1% здоровья
    const bruisedHero = new Swordsman(1);
    bruisedHero.attack = 40;
    bruisedHero.health = 1;
    // Формула: Math.max(40, 40 * (80 + 1) / 100) = Math.max(40, 40 * 0.81) = 40 (не должна уменьшаться!)
    bruisedHero.levelUp();
    expect(bruisedHero.attack).toBe(40);
  });

  test("Должен автоматически повышать характеристики при создании персонажа выше 1 уровня", () => {
    // Создаем Swordsman 3-го уровня. Конструктор должен дважды прогнать его через levelUp()
    const highLevelHero = new Swordsman(3);

    expect(highLevelHero.level).toBe(3);
    // Здоровье после цепочки левелапов должно стать максимальным
    expect(highLevelHero.health).toBe(100);
    // Атака должна вырасти (базовая 40 -> после 1-го уровня ~52 -> после 2-го еще выше)
    // expect(highLevelHero.attack).toBeGreaterThan(40);
  });
});
