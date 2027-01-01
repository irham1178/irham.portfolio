import { Link, usePage } from '@inertiajs/react';
import { ArrowUpRight, Moon, Sun } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { MatrixTrailBackground } from '@/components/public/matrix-trail-background';
import { useAppearance } from '@/hooks/use-appearance';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { useLocale } from '@/hooks/use-locale';
import { buildSocialCards, type SocialPlatform } from '@/lib/social';
import { cn } from '@/lib/utils';
import { home, portfolio } from '@/routes';

const SOCIAL_CARD_STYLES: Record<SocialPlatform, string> = {
    linkedin: 'border-[#0A66C2]/80 bg-[#0A66C2] text-white',
    github: 'border-[#30363D] bg-[#24292F] text-white',
    instagram:
        'border-[#E1306C]/70 bg-gradient-to-br from-[#833AB4] via-[#E1306C] to-[#F77737] text-white',
    whatsapp:
        'border-[#128C7E]/80 bg-gradient-to-br from-[#128C7E] to-[#20B058] text-white',
    gmail: 'border-[#D93025]/80 bg-[#D93025] text-white',
};

function BrandWordmark({ onAmber = false }: { onAmber?: boolean }) {
    return (
        <span
            className={cn(
                'text-[16px] font-semibold tracking-[-0.02em]',
                onAmber ? 'text-[#131C25]' : 'text-foreground',
            )}
        >
            irham
            <span className={onAmber ? 'text-[#0F5E4D]' : 'text-brand-teal'}>
                .portfolio
            </span>
        </span>
    );
}

function ThemeAndLocaleControls({
    className,
    compact = false,
}: {
    className?: string;
    compact?: boolean;
}) {
    const { locale, setLocale } = useLocale();
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isDark = resolvedAppearance === 'dark';

    return (
        <div className={cn('flex items-center gap-1.5', className)}>
            <div
                role="group"
                aria-label={
                    locale === 'id' ? 'Pilih bahasa' : 'Select language'
                }
                className="inline-flex items-center rounded-full border border-brand-teal/25 bg-background/80 p-0.5 text-[11px] font-semibold backdrop-blur-xs"
            >
                <button
                    type="button"
                    onClick={() => setLocale('id')}
                    aria-pressed={locale === 'id'}
                    className={cn(
                        'cursor-pointer rounded-full px-2 py-0.5 tracking-wider transition-all duration-300',
                        locale === 'id'
                            ? 'bg-brand-amber text-[#131C25] shadow-xs'
                            : 'text-muted-foreground hover:text-foreground',
                    )}
                >
                    ID
                </button>
                <button
                    type="button"
                    onClick={() => setLocale('en')}
                    aria-pressed={locale === 'en'}
                    className={cn(
                        'cursor-pointer rounded-full px-2 py-0.5 tracking-wider transition-all duration-300',
                        locale === 'en'
                            ? 'bg-brand-amber text-[#131C25] shadow-xs'
                            : 'text-muted-foreground hover:text-foreground',
                    )}
                >
                    EN
                </button>
            </div>

            <button
                type="button"
                onClick={() => updateAppearance(isDark ? 'light' : 'dark')}
                aria-label={
                    isDark
                        ? locale === 'id'
                            ? 'Aktifkan mode terang'
                            : 'Switch to light mode'
                        : locale === 'id'
                          ? 'Aktifkan mode gelap'
                          : 'Switch to dark mode'
                }
                className={cn(
                    'inline-flex cursor-pointer items-center justify-center rounded-full border border-brand-teal/25 bg-background/80 text-foreground backdrop-blur-xs transition-all duration-300 hover:border-brand-amber hover:text-brand-amber',
                    compact ? 'size-7' : 'size-8',
                )}
            >
                {isDark ? (
                    <Sun className="size-3.5" />
                ) : (
                    <Moon className="size-3.5" />
                )}
            </button>
        </div>
    );
}

export default function PublicLayout({ children }: { children: ReactNode }) {
    const [scrolled, setScrolled] = useState(false);
    const [islandHovered, setIslandHovered] = useState(false);
    const { locale } = useLocale();
    const { isCurrentUrl } = useCurrentUrl();
    const { socialLinks, socialOrder } = usePage().props;

    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 36);
        };

        handleScroll();
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const isCompact = scrolled && !islandHovered;

    const navItems = [
        {
            label: locale === 'id' ? 'Beranda' : 'Home',
            href: home(),
        },
        {
            label:
                locale === 'id'
                    ? 'Portofolio & Sertifikat'
                    : 'Portfolio & Certificates',
            href: portfolio(),
        },
    ];

    const socialCards = buildSocialCards(
        socialLinks,
        locale === 'id' ? 'Diatur via CMS' : 'Managed via CMS',
        socialOrder,
    );

    return (
        <div className="relative isolate flex min-h-screen flex-col bg-background text-foreground">
            <MatrixTrailBackground />

            <header className="pointer-events-none fixed inset-x-0 top-3.5 z-40 flex justify-center px-3 sm:top-4 sm:px-6">
                <div
                    onMouseEnter={() => setIslandHovered(true)}
                    onMouseLeave={() => setIslandHovered(false)}
                    className={cn(
                        'pointer-events-auto flex max-w-full items-center rounded-full border border-brand-teal/30 bg-brand-teal/14 backdrop-blur-xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                        isCompact
                            ? 'gap-2 px-2.5 py-1.5 shadow-[0_10px_30px_rgba(19,28,37,0.22)] sm:gap-3 sm:px-3'
                            : 'gap-2.5 px-3 py-1.5 shadow-[0_6px_24px_rgba(19,28,37,0.12)] sm:gap-5 sm:px-4 sm:py-2',
                    )}
                >
                    <nav
                        aria-label="Navigasi utama"
                        className="flex items-center gap-0.5 sm:gap-1"
                    >
                        {navItems.map((item) => {
                            const active = isCurrentUrl(item.href);

                            return (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    className={cn(
                                        'rounded-full text-[12px] tracking-[0.01em] whitespace-nowrap transition-all duration-300 sm:text-[13.5px]',
                                        isCompact
                                            ? 'px-2.5 py-1 sm:px-3'
                                            : 'px-2.5 py-1 sm:px-3.5 sm:py-1.5',
                                        active
                                            ? 'bg-brand-amber font-semibold text-[#131C25] shadow-xs'
                                            : 'font-medium text-foreground/85 hover:bg-background/60 hover:text-foreground',
                                    )}
                                >
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>

                    <span
                        aria-hidden="true"
                        className="h-4 w-px bg-brand-teal/30"
                    />

                    <ThemeAndLocaleControls compact={isCompact} />
                </div>
            </header>

            <main className="relative z-10 mx-auto w-full max-w-[1080px] flex-1 px-5 pt-20 pb-14 sm:px-6 md:pt-24 md:pb-16 lg:px-8">
                {children}
            </main>

            <footer
                aria-labelledby="footer-profiles-heading"
                className="relative z-10 border-t border-brand-amber bg-brand-amber/90 text-[#131C25] backdrop-blur-md dark:border-brand-amber/80 dark:bg-brand-amber/85 dark:text-[#131C25]"
            >
                <div className="mx-auto max-w-[1080px] space-y-4 px-5 py-6 sm:px-6 lg:px-8">
                    <div className="space-y-2.5">
                        <h2
                            id="footer-profiles-heading"
                            className="text-center text-base font-semibold tracking-[-0.015em] text-[#131C25]"
                        >
                            {locale === 'id'
                                ? 'Mari Berkolaborasi'
                                : "Let's Collaborate"}
                        </h2>

                        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:grid sm:grid-cols-2 lg:grid-cols-5">
                            {socialCards.map((card) => {
                                const Icon = card.icon;
                                const cardClass = cn(
                                    'group flex size-11 items-center justify-center rounded-lg border shadow-xs transition-all sm:size-auto sm:justify-between sm:gap-3 sm:px-3.5 sm:py-2.5',
                                    SOCIAL_CARD_STYLES[card.platform],
                                    card.href
                                        ? 'hover:-translate-y-0.5 hover:shadow-md hover:brightness-110 focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:outline-none'
                                        : 'opacity-80',
                                );

                                const content = (
                                    <>
                                        <div className="flex min-w-0 items-center justify-center sm:justify-start sm:gap-2.5">
                                            <Icon className="size-5 shrink-0 text-white sm:size-4" />
                                            <div className="hidden min-w-0 sm:block">
                                                <p className="text-[13.5px] leading-tight font-semibold tracking-[-0.01em] text-white">
                                                    {card.name}
                                                </p>
                                                <p className="truncate text-[11.5px] text-white/85">
                                                    {card.subtitle}
                                                </p>
                                            </div>
                                        </div>
                                        {card.href && (
                                            <ArrowUpRight className="hidden size-3.5 shrink-0 text-white/80 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white sm:block" />
                                        )}
                                    </>
                                );

                                if (!card.href) {
                                    return (
                                        <div
                                            key={card.platform}
                                            title={card.name}
                                            className={cardClass}
                                        >
                                            {content}
                                        </div>
                                    );
                                }

                                return (
                                    <a
                                        key={card.platform}
                                        href={card.href}
                                        aria-label={card.name}
                                        title={card.name}
                                        target={
                                            card.isExternal
                                                ? '_blank'
                                                : undefined
                                        }
                                        rel={
                                            card.isExternal
                                                ? 'noopener noreferrer'
                                                : undefined
                                        }
                                        className={cardClass}
                                    >
                                        {content}
                                    </a>
                                );
                            })}
                        </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-[#131C25]/20 pt-3.5 text-xs font-medium text-[#131C25]">
                        <span>
                            © {new Date().getFullYear()} Mohammad Irham Fastabie
                        </span>
                        <BrandWordmark onAmber />
                    </div>
                </div>
            </footer>
        </div>
    );
}
