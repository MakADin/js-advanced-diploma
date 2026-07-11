/**
 * @todo
 * @param index - индекс поля
 * @param boardSize - размер квадратного поля (в длину или ширину)
 * @returns строка - тип ячейки на поле:
 *
 * top-left
 * top-right
 * top
 * bottom-left
 * bottom-right
 * bottom
 * right
 * left
 * center
 *
 * @example
 * ```js
 * calcTileType(0, 8); // 'top-left'
 * calcTileType(1, 8); // 'top'
 * calcTileType(63, 8); // 'bottom-right'
 * calcTileType(7, 7); // 'left'
 * ```
 * */
export function calcTileType(index, boardSize) {
  const row = Math.floor(index / boardSize);
  const col = index % boardSize;

  if (row === 0 && col === 0) return "top-left";
  if (row === 0 && col === boardSize - 1) return "top-right";
  if (row === boardSize - 1 && col === 0) return "bottom-left";
  if (row === boardSize - 1 && col === boardSize - 1) return "bottom-right";

  if (row === 0) return "top";
  if (row === boardSize - 1) return "bottom";
  if (col === 0) return "left";
  if (col === boardSize - 1) return "right";

  return "center";
}

export function getCoordinates(index, boardSize) {
  return {
    x: index % boardSize,
    y: Math.floor(index / boardSize),
  };
}

export function canMove(startIndex, targetIndex, maxRange, boardSize) {
  if (startIndex === targetIndex) return false;

  const start = getCoordinates(startIndex, boardSize);
  const target = getCoordinates(targetIndex, boardSize);

  const dX = Math.abs(start.x - target.x);
  const dY = Math.abs(start.y - target.y);

  const isValidDirection = dX === 0 || dY === 0 || dX === dY;

  return isValidDirection && dX <= maxRange && dY <= maxRange;
}

export function canAttack(startIndex, targetIndex, maxRange, boardSize) {
  if (startIndex === targetIndex) return false;

  const start = getCoordinates(startIndex, boardSize);
  const target = getCoordinates(targetIndex, boardSize);

  const dX = Math.abs(start.x - target.x);
  const dY = Math.abs(start.y - target.y);

  return dX <= maxRange && dY <= maxRange;
}

export function calcHealthLevel(health) {
  if (health < 15) {
    return "critical";
  }

  if (health < 50) {
    return "normal";
  }

  return "high";
}
