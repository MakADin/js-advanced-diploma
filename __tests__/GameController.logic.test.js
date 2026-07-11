import { canAttack, canMove } from "../src/js/utils";
import Swordsman from "../src/js/characters/Swordsman";
import Bowman from "../src/js/characters/Bowman";
import Magician from "../src/js/characters/Magician";

describe("Проверка особенностей движения и атак классов персонажей", () => {
  const boardSize = 8;

  describe("Класс Swordsman (Мечник)", () => {
    let swordsman;
    beforeEach(() => {
      swordsman = new Swordsman(1);
    });

    test("должен ходить по прямой на расстояние до 4 клеток", () => {
      expect(canMove(0, 32, swordsman.moveRange, boardSize)).toBe(true);
    });

    test("НЕ должен ходить дальше чем на 4 клетки", () => {
      expect(canMove(0, 40, swordsman.moveRange, boardSize)).toBe(false);
    });

    test("должен атаковать только соседнюю клетку (дистанция 1)", () => {
      expect(canAttack(0, 9, swordsman.attackRange, boardSize)).toBe(true);
    });

    test("НЕ должен атаковать через клетку (дистанция 2)", () => {
      expect(canAttack(0, 2, swordsman.attackRange, boardSize)).toBe(false);
    });
  });

  describe("Класс Bowman (Лучник)", () => {
    let bowman;
    beforeEach(() => {
      bowman = new Bowman(1);
    });

    test("должен ходить по диагонали на расстояние до 2 клеток", () => {
      expect(canMove(0, 18, bowman.moveRange, boardSize)).toBe(true);
    });

    test("НЕ должен ходить по диагонали дальше 2 клеток", () => {
      expect(canMove(0, 27, bowman.moveRange, boardSize)).toBe(false);
    });

    test("должен атаковать в радиусе 2 клеток", () => {
      expect(canAttack(0, 10, bowman.attackRange, boardSize)).toBe(true);
      expect(canAttack(0, 3, bowman.attackRange, boardSize)).toBe(false);

    });
  });

  describe("Класс Magician (Маг)", () => {
    let magician;
    beforeEach(() => {
      magician = new Magician(1);
    });

    test("должен ходить только на 1 клетку в любом направлении", () => {
      expect(canMove(0, 9, magician.moveRange, boardSize)).toBe(true);
      expect(canMove(0, 2, magician.moveRange, boardSize)).toBe(false);
    });

    test("должен атаковать на дальнее расстояние до 4 клеток", () => {
      expect(canAttack(0, 4, magician.attackRange, boardSize)).toBe(true);
      expect(canAttack(0, 5, magician.attackRange, boardSize)).toBe(false);

    });
  });
});
