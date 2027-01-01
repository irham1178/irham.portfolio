import {
    type AnchorHTMLAttributes,
    type MouseEvent,
    type ReactNode,
    useEffect,
    useSyncExternalStore,
} from 'react';
import { type SocialLinksMap, type SocialPlatform } from '@/lib/social';
import staticData from './data.json';

export type InertiaLinkProps = Omit<
    AnchorHTMLAttributes<HTMLAnchorElement>,
    'href'
> & {
    href: string | { url: string; method?: string };
};

function resolveHref(href: InertiaLinkProps['href']): string {
    return typeof href === 'string' ? href : href.url;
}

const listeners = new Set<() => void>();

function readPathname(): string {
    if (typeof window === 'undefined') {
        return '/';
    }

    return window.location.pathname || '/';
}

function subscribe(callback: () => void): () => void {
    listeners.add(callback);

    const handlePopState = () => callback();
    window.addEventListener('popstate', handlePopState);

    return () => {
        listeners.delete(callback);
        window.removeEventListener('popstate', handlePopState);
    };
}

export function navigateTo(href: InertiaLinkProps['href']): void {
    const target = resolveHref(href);

    if (typeof window === 'undefined') {
        return;
    }

    if (window.location.pathname !== target) {
        window.history.pushState({}, '', target);
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
    listeners.forEach((listener) => listener());
}

export function useCurrentPath(): string {
    return useSyncExternalStore(subscribe, readPathname, () => '/');
}

export function Head({
    title,
    children,
}: {
    title?: string;
    children?: ReactNode;
}) {
    useEffect(() => {
        if (typeof document === 'undefined') {
            return;
        }

        const appName = import.meta.env.VITE_APP_NAME || 'irham.portfolio';
        document.title = title ? `${title} - ${appName}` : appName;
    }, [title]);

    return <>{children}</>;
}

export function Link({
    href,
    onClick,
    target,
    children,
    ...props
}: InertiaLinkProps) {
    const url = resolveHref(href);

    const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
        onClick?.(event);

        if (
            event.defaultPrevented ||
            event.button !== 0 ||
            event.metaKey ||
            event.ctrlKey ||
            event.shiftKey ||
            event.altKey ||
            target === '_blank' ||
            url.startsWith('http') ||
            url.startsWith('mailto:') ||
            url.startsWith('tel:')
        ) {
            return;
        }

        event.preventDefault();
        navigateTo(url);
    };

    return (
        <a href={url} target={target} onClick={handleClick} {...props}>
            {children}
        </a>
    );
}

export const router = {
    on: (_event: string, _callback: (event: unknown) => void): (() => void) => {
        return () => {};
    },
};

export function usePage(): {
    url: string;
    props: {
        socialLinks: SocialLinksMap;
        socialOrder: SocialPlatform[];
    };
} {
    const url = useCurrentPath();
    const fallbackOrder: SocialPlatform[] = [
        'linkedin',
        'github',
        'instagram',
        'whatsapp',
        'gmail',
    ];
    const maybeOrder = (staticData as { socialOrder?: SocialPlatform[] })
        .socialOrder;

    return {
        url,
        props: {
            socialLinks: staticData.socialLinks as SocialLinksMap,
            socialOrder:
                maybeOrder && maybeOrder.length > 0
                    ? maybeOrder
                    : fallbackOrder,
        },
    };
}
