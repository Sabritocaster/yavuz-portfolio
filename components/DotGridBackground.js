'use client';

import { useEffect, useRef } from 'react';

// A grid of small dots that are pushed away from the pointer and spring back.
const SPACING = 24; // px between dots
const DOT_SIZE = 2; // px
const DOT_COLOR = '0, 0, 0';
const DOT_OPACITY = 0.6;
const STRENGTH = 300000; // repel strength (px²)
const REACH = 420; // px; dots further away are not affected
const DRAG = 0.25; // how quickly velocity dies out
const SPRING = 0.25; // how quickly a dot returns home
const OFFSCREEN = -100000; // repel point position when there is no pointer

export default function DotGridBackground({ className = '' }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const reach2 = REACH * REACH;

        let width = 0;
        let height = 0;
        let count = 0;
        let homeX, homeY, posX, posY, velX, velY;

        // Where the pointer is; starts far away so the grid is still until the user moves.
        const point = { x: OFFSCREEN, y: OFFSCREEN };
        let frame = 0;

        const build = () => {
            const rect = canvas.getBoundingClientRect();
            width = Math.max(1, Math.round(rect.width));
            height = Math.max(1, Math.round(rect.height));
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = width * dpr;
            canvas.height = height * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            const cols = Math.ceil(width / SPACING) + 1;
            const rows = Math.ceil(height / SPACING) + 1;
            count = cols * rows;
            homeX = new Float32Array(count);
            homeY = new Float32Array(count);
            posX = new Float32Array(count);
            posY = new Float32Array(count);
            velX = new Float32Array(count);
            velY = new Float32Array(count);

            // Centre the grid so the margins are even on both sides.
            const offsetX = (width - (cols - 1) * SPACING) / 2;
            const offsetY = (height - (rows - 1) * SPACING) / 2;
            for (let i = 0; i < count; i++) {
                const x = offsetX + (i % cols) * SPACING;
                const y = offsetY + Math.floor(i / cols) * SPACING;
                homeX[i] = posX[i] = x;
                homeY[i] = posY[i] = y;
            }
        };

        const draw = () => {
            ctx.clearRect(0, 0, width, height);
            ctx.fillStyle = `rgba(${DOT_COLOR}, ${DOT_OPACITY})`;
            ctx.beginPath();
            const half = DOT_SIZE / 2;
            for (let i = 0; i < count; i++) {
                ctx.rect(posX[i] - half, posY[i] - half, DOT_SIZE, DOT_SIZE);
            }
            ctx.fill();
        };

        const step = () => {
            for (let i = 0; i < count; i++) {
                const dx = point.x - posX[i];
                const dy = point.y - posY[i];
                const d2 = dx * dx + dy * dy;
                if (d2 < reach2) {
                    // Push away, fading smoothly to zero at the edge of the reach.
                    const falloff = 1 - d2 / reach2;
                    const push = (-STRENGTH / Math.max(d2, 100)) * falloff;
                    const d = Math.sqrt(d2) || 1;
                    velX[i] += push * (dx / d);
                    velY[i] += push * (dy / d);
                }
                velX[i] *= DRAG;
                velY[i] *= DRAG;
                posX[i] += velX[i] + (homeX[i] - posX[i]) * SPRING;
                posY[i] += velY[i] + (homeY[i] - posY[i]) * SPRING;
            }

            draw();
            frame = requestAnimationFrame(step);
        };

        const onPointerMove = (event) => {
            const rect = canvas.getBoundingClientRect();
            point.x = event.clientX - rect.left;
            point.y = event.clientY - rect.top;
        };

        // Move the repel point far away so the dots settle back into the grid.
        const releasePoint = () => {
            point.x = OFFSCREEN;
            point.y = OFFSCREEN;
        };
        const onPointerUp = (event) => {
            if (event.pointerType !== 'mouse') releasePoint();
        };
        const onMouseOut = (event) => {
            if (!event.relatedTarget) releasePoint();
        };

        const onResize = () => {
            build();
            if (reduceMotion) draw();
        };

        build();
        const observer = new ResizeObserver(onResize);
        observer.observe(canvas);

        if (reduceMotion) {
            // Static grid only.
            draw();
        } else {
            window.addEventListener('pointermove', onPointerMove, { passive: true });
            window.addEventListener('pointerdown', onPointerMove, { passive: true });
            window.addEventListener('pointerup', onPointerUp, { passive: true });
            window.addEventListener('pointercancel', releasePoint, { passive: true });
            document.addEventListener('mouseout', onMouseOut);
            frame = requestAnimationFrame(step);
        }

        return () => {
            cancelAnimationFrame(frame);
            observer.disconnect();
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('pointerdown', onPointerMove);
            window.removeEventListener('pointerup', onPointerUp);
            window.removeEventListener('pointercancel', releasePoint);
            document.removeEventListener('mouseout', onMouseOut);
        };
    }, []);

    return <canvas ref={canvasRef} aria-hidden="true" className={`pointer-events-none ${className}`} />;
}
