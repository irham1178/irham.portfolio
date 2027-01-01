import { Github, Instagram, Linkedin, Mail } from 'lucide-react';
import type { ComponentType } from 'react';
import { WhatsAppIcon } from '@/components/public/whatsapp-icon';

export type SocialPlatform =
    | 'linkedin'
    | 'github'
    | 'instagram'
    | 'whatsapp'
    | 'gmail';

export type SocialLinksMap = Partial<Record<SocialPlatform, string | null>>;

export type ResolvedSocial = {
    platform: SocialPlatform;
    name: string;
    icon: ComponentType<{ className?: string }>;
    href: string | null;
    subtitle: string;
    isExternal: boolean;
};

export function normalizeWhatsApp(raw: string): {
    href: string | null;
    display: string;
} {
    const trimmed = raw.trim();
    if (!trimmed) {
        return { href: null, display: '' };
    }

    if (/^https?:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(trimmed)) {
        return { href: trimmed, display: trimmed.replace(/^https?:\/\//i, '') };
    }

    const digits = trimmed.replace(/\D/g, '');
    if (digits.length < 8 || digits.length > 15) {
        return { href: null, display: trimmed };
    }

    const international = digits.startsWith('0')
        ? `62${digits.slice(1)}`
        : digits;

    return {
        href: `https://wa.me/${international}`,
        display: trimmed,
    };
}

export function normalizeEmail(raw: string): {
    href: string | null;
    display: string;
} {
    const trimmed = raw.trim();
    if (!trimmed) {
        return { href: null, display: '' };
    }

    if (trimmed.toLowerCase().startsWith('mailto:')) {
        return { href: trimmed, display: trimmed.slice(7) };
    }

    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        return { href: `mailto:${trimmed}`, display: trimmed };
    }

    return { href: null, display: trimmed };
}

export function normalizeHttpUrl(raw: string): {
    href: string | null;
    display: string;
} {
    const trimmed = raw.trim();
    if (!trimmed) {
        return { href: null, display: '' };
    }

    const withProtocol = /^https?:\/\//i.test(trimmed)
        ? trimmed
        : `https://${trimmed}`;

    try {
        const parsed = new URL(withProtocol);
        const path = parsed.pathname.replace(/\/$/, '');
        return {
            href: parsed.toString(),
            display: `${parsed.hostname.replace(/^www\./, '')}${path}`,
        };
    } catch {
        return { href: null, display: trimmed };
    }
}

export function buildSocialCards(
    socialLinks: SocialLinksMap | undefined,
    fallbackLabel: string,
    socialOrder?: SocialPlatform[],
): ResolvedSocial[] {
    const definitions: Array<{
        platform: SocialPlatform;
        name: string;
        icon: ComponentType<{ className?: string }>;
    }> = [
        { platform: 'linkedin', name: 'LinkedIn', icon: Linkedin },
        { platform: 'github', name: 'GitHub', icon: Github },
        { platform: 'instagram', name: 'Instagram', icon: Instagram },
        { platform: 'whatsapp', name: 'WhatsApp', icon: WhatsAppIcon },
        { platform: 'gmail', name: 'Gmail', icon: Mail },
    ];

    const orderedDefinitions =
        socialOrder && socialOrder.length > 0
            ? [...definitions].sort((a, b) => {
                  const indexA = socialOrder.indexOf(a.platform);
                  const indexB = socialOrder.indexOf(b.platform);
                  const rankA =
                      indexA === -1 ? Number.MAX_SAFE_INTEGER : indexA;
                  const rankB =
                      indexB === -1 ? Number.MAX_SAFE_INTEGER : indexB;
                  return rankA - rankB;
              })
            : definitions;

    return orderedDefinitions.map(({ platform, name, icon }) => {
        const raw = socialLinks?.[platform]?.trim() ?? '';

        if (!raw) {
            return {
                platform,
                name,
                icon,
                href: null,
                subtitle: fallbackLabel,
                isExternal: false,
            };
        }

        if (platform === 'whatsapp') {
            const wa = normalizeWhatsApp(raw);
            return {
                platform,
                name,
                icon,
                href: wa.href,
                subtitle: wa.display,
                isExternal: Boolean(wa.href),
            };
        }

        if (platform === 'gmail') {
            const mail = normalizeEmail(raw);
            return {
                platform,
                name,
                icon,
                href: mail.href,
                subtitle: mail.display,
                isExternal: false,
            };
        }

        const url = normalizeHttpUrl(raw);
        return {
            platform,
            name,
            icon,
            href: url.href,
            subtitle: url.display,
            isExternal: Boolean(url.href),
        };
    });
}
