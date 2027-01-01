import type { Dino } from '@entities/Dino';
import { DinoState, ObstacleKind, type Rect } from '@app-types/game.types';
import type { Cactus } from '@entities/Cactus';
import type { Pterodactyl } from '@entities/Pterodactyl';

type Obstacle = Cactus | Pterodactyl;

function intersects(a: Rect, b: Rect): boolean {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

export class CollisionSystem {
  static check(dino: Dino, obstacles: readonly Obstacle[]): Obstacle | null {
    if (dino.state === DinoState.DEAD) return null;
    const dinoBox = dino.getHitbox();
    for (const obs of obstacles) {
      if (obs.kind === ObstacleKind.PTERODACTYL) {
        const ptero = obs as Pterodactyl;
        if (ptero.dodgeableByDuck && dino.state === DinoState.DUCK) {
          const duckBox = dino.getHitbox();
          const pteroBox = ptero.getHitbox();
          if (duckBox.y >= pteroBox.y + pteroBox.height) continue;
        }
      }
      if (intersects(dinoBox, obs.getHitbox())) return obs;
    }
    return null;
  }
}
