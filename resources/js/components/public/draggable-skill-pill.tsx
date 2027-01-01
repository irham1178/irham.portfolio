import { type PointerEvent, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

type Offset = {
    x: number;
    y: number;
};

function clamp(value: number, min: number, max: number): number {
    return Math.min(Math.max(value, min), max);
}

export function DraggableSkillPill({ label }: { label: string }) {
    const [offset, setOffset] = useState<Offset>({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const dragStateRef = useRef<{
        pointerId: number | null;
        startX: number;
        startY: number;
    }>({
        pointerId: null,
        startX: 0,
        startY: 0,
    });

    const handlePointerDown = (event: PointerEvent<HTMLSpanElement>) => {
        if (event.pointerType === 'mouse' && event.button !== 0) {
            return;
        }

        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);

        dragStateRef.current = {
            pointerId: event.pointerId,
            startX: event.clientX - offset.x,
            startY: event.clientY - offset.y,
        };
        setIsDragging(true);
    };

    const handlePointerMove = (event: PointerEvent<HTMLSpanElement>) => {
        if (dragStateRef.current.pointerId !== event.pointerId) {
            return;
        }

        setOffset({
            x: event.clientX - dragStateRef.current.startX,
            y: event.clientY - dragStateRef.current.startY,
        });
    };

    const releaseDrag = (event: PointerEvent<HTMLSpanElement>) => {
        if (dragStateRef.current.pointerId !== event.pointerId) {
            return;
        }

        dragStateRef.current.pointerId = null;

        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            event.currentTarget.releasePointerCapture(event.pointerId);
        }

        setIsDragging(false);
        setOffset({ x: 0, y: 0 });
    };

    const rotation = isDragging ? clamp(offset.x * 0.045, -10, 10) : 0;

    return (
        <span
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={releaseDrag}
            onPointerCancel={releaseDrag}
            onLostPointerCapture={releaseDrag}
            style={{
                transform: isDragging
                    ? `translate3d(${offset.x}px, ${offset.y}px, 0) rotate(${rotation}deg) scale(1.06)`
                    : 'translate3d(0px, 0px, 0) rotate(0deg) scale(1)',
                transition: isDragging
                    ? 'box-shadow 150ms ease, border-color 150ms ease, background-color 150ms ease'
                    : 'transform 520ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 250ms ease, border-color 200ms ease, background-color 200ms ease',
            }}
            className={cn(
                'relative inline-block touch-none rounded-md border border-[#2C3E50]/90 bg-[#243342]/75 px-3 py-1 text-[13px] font-medium text-foreground will-change-transform select-none',
                isDragging
                    ? 'z-50 cursor-grabbing border-brand-teal/50 bg-brand-teal/20 shadow-[0_12px_28px_rgba(0,0,0,0.35)] ring-2 ring-brand-teal/25 backdrop-blur-md'
                    : 'z-0 cursor-grab hover:border-brand-teal/40 hover:bg-brand-teal/18 hover:backdrop-blur-md',
            )}
        >
            {label}
        </span>
    );
}
