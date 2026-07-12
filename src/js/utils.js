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

export function findBestAttack(computerTeam, playerTeam, boardSize) {
  let bestAttack = null;
  for (const enemy of computerTeam) {
    for (const hero of playerTeam) {
      if (
        canAttack(
          enemy.position,
          hero.position,
          enemy.character.attackRange,
          boardSize,
        )
      ) {
        if (
          !bestAttack ||
          hero.character.health < bestAttack.target.character.health
        ) {
          bestAttack = {
            attacker: enemy,
            target: hero,
          };
        }
      }
    }
  }
  return bestAttack;
}

export function findBestMove(
  computerTeam,
  playerTeam,
  positionedCharacters,
  boardSize,
) {
  if (computerTeam.length === 0 || playerTeam.length === 0) return null;

  const activeEnemy =
    computerTeam[0];

  let targetHero = playerTeam[0];
  let minDistance = Infinity;

  playerTeam.forEach((hero) => {
    const dist = Math.abs(activeEnemy.position - hero.position);
    if (dist < minDistance) {
      minDistance = dist;
      targetHero = hero;
    }
  });

  let bestMoveCell = null;
  let minDistanceAfterMove = Infinity;

  for (let cell = 0; cell < boardSize * boardSize; cell++) {
    const isCellBusy = positionedCharacters.some((p) => p.position === cell);

    if (
      !isCellBusy &&
      canMove(
        activeEnemy.position,
        cell,
        activeEnemy.character.moveRange,
        boardSize,
      )
    ) {
      const distance = Math.abs(cell - targetHero.position);
      if (distance < minDistanceAfterMove) {
        minDistanceAfterMove = distance;
        bestMoveCell = cell;
      }
    }
  }

  if (bestMoveCell !== null) {
    return {
      positionedCharacter: activeEnemy,
      targetPosition: bestMoveCell,
    };
  }
  return null;
}
export function calculateDamage(attacker, target) {
  const damage = Math.max(
    attacker.attack - target.defence,
    attacker.attack * 0.1,
  );
  return Math.round(damage);
}

export function getStartPositiones(side, boardSize) {
  const positions = [];

  for (let i = 0; i < boardSize * boardSize; i += boardSize) {
    if (side === "player") {
      positions.push(i, i + 1);
    } else if (side === "enemy") {
      positions.push(i + boardSize - 2, i + boardSize - 1);
    }
  }
  return positions;
}
