import type { SVGAttributes } from 'react';
import { cn } from '@/lib/utils';

export default function AppLogoIcon({ className }: SVGAttributes<SVGElement>) {
    return (
        <img
            src="/images/LogoMaa.png"
            alt="irham.portfolio"
            className={cn('object-contain', className)}
        />
    );
}
