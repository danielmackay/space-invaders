import { type Particle, type GameState } from '../types/game';
import { PARTICLE_COUNT } from '../constants/game';

export function spawnExplosion(
  state: GameState,
  x: number,
  y: number,
  color: string,
  count: number = PARTICLE_COUNT
): void {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
    const speed = 60 + Math.random() * 120;
    const particle: Particle = {
      id: state.particleIdCounter++,
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 1.0,
      decay: 0.8 + Math.random() * 0.6,
      color,
      radius: 2 + Math.random() * 3,
    };
    state.particles.push(particle);
  }
}

export function updateParticles(state: GameState, delta: number): void {
  const gravity = 60; // px/s² downward
  const survived: Particle[] = [];
  for (const p of state.particles) {
    p.x += p.vx * delta;
    p.y += p.vy * delta;
    p.vy += gravity * delta;
    p.life -= p.decay * delta;
    if (p.life > 0) survived.push(p);
  }
  state.particles = survived;
}
