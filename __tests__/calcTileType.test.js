import { calcTileType } from "../src/js/utils";

describe("Функция calcTileType", () => {
  const size = 8;

  test("Правильно определяем углы", () => {
    expect(calcTileType(0, size)).toBe("top-left");
    expect(calcTileType(7, size)).toBe("top-right");
    expect(calcTileType(56, size)).toBe("bottom-left");
    expect(calcTileType(63, size)).toBe("bottom-right");
  });

  test("Правильно определяем стороны поля", () => {
    expect(calcTileType(1, size)).toBe("top");
    expect(calcTileType(57, size)).toBe("bottom");
    expect(calcTileType(15, size)).toBe("right");
    expect(calcTileType(8, size)).toBe("left");
  });

  test("Правильно определяем центр поля", () => {
    expect(calcTileType(9, size)).toBe("center");
  });
});
