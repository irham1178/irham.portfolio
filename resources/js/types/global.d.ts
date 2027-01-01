import type { SocialLinksMap, SocialPlatform } from '@/lib/social';
import type { Auth } from '@/types/auth';

declare module 'react' {
    interface InputHTMLAttributes<T> {
        passwordrules?: string;
    }
}

declare module '@inertiajs/core' {
    export interface InertiaConfig {
        sharedPageProps: {
            name: string;
            auth: Auth;
            sidebarOpen: boolean;
            socialLinks?: SocialLinksMap;
            socialOrder?: SocialPlatform[];
            [key: string]: unknown;
        };
    }
}
