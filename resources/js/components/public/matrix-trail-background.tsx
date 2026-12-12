import { useEffect, useRef } from 'react';
import { useAppearance } from '@/hooks/use-appearance';

const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const CELL_SIZE = 22;
const BRUSH_RADIUS = CELL_SIZE * 3.1;
const FADE_SPEED = 0.9;
const SCRAMBLE_RATE = 4.5;

type RainDrop = {
    col: number;
    row: number;
    speed: number;
    lastRow: number;
};

export function MatrixTrailBackground() {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const { resolvedAppearance } = useAppearance();
    const isDarkRef = useRef(resolvedAppearance === 'dark');
    const redrawStaticRef = useRef<(() => void) | null>(null);

    useEffect(() => {
        isDarkRef.current = resolvedAppearance === 'dark';
        redrawStaticRef.current?.();
    }, [resolvedAppearance]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) {
            return;
        }

        const ctx = canvas.getContext('2d');
        if (!ctx) {
            return;
        }

        const reducedMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        ).matches;

        let width = 0;
        let height = 0;
        let cols = 0;
        let rows = 0;
        let energy = new Float32Array(0);
        let charIndex = new Uint8Array(0);
        let drops: RainDrop[] = [];
        let lastPointer: { x: number; y: number } | null = null;
        let animationFrameId = 0;
        let lastTime = performance.now();

        const randomCharIndex = () => Math.floor(Math.random() * CHARS.length);

        const spawnDrop = (startRandomRow: boolean): RainDrop => {
            const col = Math.floor(Math.random() * Math.max(1, cols));
            const row = startRandomRow
                ? Math.random() * rows
                : -Math.random() * Math.max(8, rows * 0.5);
            return {
                col,
                row,
                speed: 5 + Math.random() * 6,
                lastRow: Math.floor(row),
            };
        };

        const resize = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            cols = Math.ceil(width / CELL_SIZE) + 1;
            rows = Math.ceil(height / CELL_SIZE) + 1;
            const total = cols * rows;
            energy = new Float32Array(total);
            charIndex = new Uint8Array(total);
            for (let i = 0; i < total; i++) {
                charIndex[i] = randomCharIndex();
            }

            const dropCount = Math.max(4, Math.floor(cols / 16));
            drops = Array.from({ length: dropCount }, () => spawnDrop(true));
        };

        const ignitePoint = (px: number, py: number) => {
            const minCol = Math.max(
                0,
                Math.floor((px - BRUSH_RADIUS) / CELL_SIZE),
            );
            const maxCol = Math.min(
                cols - 1,
                Math.ceil((px + BRUSH_RADIUS) / CELL_SIZE),
            );
            const minRow = Math.max(
                0,
                Math.floor((py - BRUSH_RADIUS) / CELL_SIZE),
            );
            const maxRow = Math.min(
                rows - 1,
                Math.ceil((py + BRUSH_RADIUS) / CELL_SIZE),
            );

            for (let r = minRow; r <= maxRow; r++) {
                const cy = r * CELL_SIZE + CELL_SIZE * 0.5;
                const dy = cy - py;

                for (let c = minCol; c <= maxCol; c++) {
                    const cx = c * CELL_SIZE + CELL_SIZE * 0.5;
                    const dx = cx - px;
                    const dist = Math.hypot(dx, dy);

                    if (dist >= BRUSH_RADIUS) {
                        continue;
                    }

                    const intensity =
                        (1 - dist / BRUSH_RADIUS) *
                        (0.78 + Math.random() * 0.22);
                    const idx = r * cols + c;

                    if (intensity > energy[idx]) {
                        energy[idx] = Math.min(1, intensity);
                        charIndex[idx] = randomCharIndex();
                    }
                }
            }
        };

        const handlePointerMove = (event: PointerEvent) => {
            const x = event.clientX;
            const y = event.clientY;

            if (!lastPointer) {
                ignitePoint(x, y);
                lastPointer = { x, y };
                return;
            }

            const dx = x - lastPointer.x;
            const dy = y - lastPointer.y;
            const dist = Math.hypot(dx, dy);
            const step = CELL_SIZE * 0.6;
            const steps = Math.max(1, Math.min(20, Math.ceil(dist / step)));

            for (let i = 1; i <= steps; i++) {
                const t = i / steps;
                ignitePoint(lastPointer.x + dx * t, lastPointer.y + dy * t);
            }

            lastPointer = { x, y };
        };

        const handlePointerLeave = () => {
            lastPointer = null;
        };

        const drawStaticDots = () => {
            ctx.clearRect(0, 0, width, height);
            const dark = isDarkRef.current;
            ctx.fillStyle = dark
                ? 'rgba(159, 177, 193, 0.14)'
                : 'rgba(44, 62, 80, 0.11)';

            for (let r = 0; r < rows; r++) {
                const y = r * CELL_SIZE + CELL_SIZE * 0.5;
                for (let c = 0; c < cols; c++) {
                    const x = c * CELL_SIZE + CELL_SIZE * 0.5;
                    ctx.fillRect(x - 0.75, y - 0.75, 1.5, 1.5);
                }
            }
        };

        const render = (now: number) => {
            animationFrameId = window.requestAnimationFrame(render);

            if (document.hidden) {
                lastTime = now;
                return;
            }

            const dt = Math.min(0.05, (now - lastTime) / 1000);
            lastTime = now;

            for (let i = 0; i < drops.length; i++) {
                const drop = drops[i];
                drop.row += drop.speed * dt;
                const currentRow = Math.floor(drop.row);

                if (currentRow !== drop.lastRow) {
                    const startRow = Math.max(0, drop.lastRow + 1);
                    const endRow = Math.min(rows - 1, currentRow);

                    for (let r = startRow; r <= endRow; r++) {
                        const idx = r * cols + drop.col;
                        if (idx >= 0 && idx < energy.length) {
                            energy[idx] = Math.max(
                                energy[idx],
                                0.68 + Math.random() * 0.27,
                            );
                            charIndex[idx] = randomCharIndex();
                        }
                    }

                    drop.lastRow = currentRow;
                }

                if (drop.row > rows + 4) {
                    drops[i] = spawnDrop(false);
                }
            }

            ctx.clearRect(0, 0, width, height);
            const dark = isDarkRef.current;
            const dotColor = dark
                ? 'rgba(159, 177, 193, 0.13)'
                : 'rgba(44, 62, 80, 0.1)';

            ctx.font =
                '600 11px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            for (let r = 0; r < rows; r++) {
                const cy = r * CELL_SIZE + CELL_SIZE * 0.5;
                const rowOffset = r * cols;

                for (let c = 0; c < cols; c++) {
                    const idx = rowOffset + c;
                    let e = energy[idx];
                    const cx = c * CELL_SIZE + CELL_SIZE * 0.5;

                    if (e <= 0.03) {
                        energy[idx] = 0;
                        ctx.fillStyle = dotColor;
                        ctx.fillRect(cx - 0.75, cy - 0.75, 1.5, 1.5);
                        continue;
                    }

                    e = Math.max(0, e - dt * FADE_SPEED);
                    energy[idx] = e;

                    if (e > 0.25 && Math.random() < dt * SCRAMBLE_RATE) {
                        charIndex[idx] = randomCharIndex();
                    }

                    if (dark) {
                        if (e > 0.78) {
                            ctx.fillStyle = `rgba(224, 250, 245, ${Math.min(0.85, e)})`;
                        } else {
                            ctx.fillStyle = `rgba(26, 188, 156, ${e * 0.68})`;
                        }
                    } else if (e > 0.78) {
                        ctx.fillStyle = `rgba(44, 62, 80, ${e * 0.52})`;
                    } else {
                        ctx.fillStyle = `rgba(22, 160, 133, ${e * 0.48})`;
                    }

                    ctx.fillText(CHARS[charIndex[idx]], cx, cy);
                }
            }
        };

        resize();
        window.addEventListener('resize', resize);

        if (reducedMotion) {
            const handleReducedResize = () => {
                resize();
                drawStaticDots();
            };
            redrawStaticRef.current = drawStaticDots;
            drawStaticDots();
            window.removeEventListener('resize', resize);
            window.addEventListener('resize', handleReducedResize);
            return () => {
                redrawStaticRef.current = null;
                window.removeEventListener('resize', handleReducedResize);
            };
        }

        window.addEventListener('pointermove', handlePointerMove, {
            passive: true,
        });
        window.addEventListener('pointerleave', handlePointerLeave);
        animationFrameId = window.requestAnimationFrame(render);

        return () => {
            window.cancelAnimationFrame(animationFrameId);
            window.removeEventListener('resize', resize);
            window.removeEventListener('pointermove', handlePointerMove);
            window.removeEventListener('pointerleave', handlePointerLeave);
        };
    }, []);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-0"
        />
    );
}
