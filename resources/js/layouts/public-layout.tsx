import { Link, usePage } from '@inertiajs/react';
import { ArrowUpRight, Menu, Moon, Sun } from 'lucide-react';
import { type ReactNode, useEffect, useState } from 'react';
import { MatrixTrailBackground } from '@/components/public/matrix-trail-background';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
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
    const [mobileOpen, setMobileOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [islandHovered, setIslandHovered] = useState(false);
    const { locale } = useLocale();
    const { isCurrentUrl } = useCurrentUrl();
    const { socialLinks } = usePage().props;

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
    );

    return (
        <div className="relative isolate flex min-h-screen flex-col bg-background text-foreground">
            <MatrixTrailBackground />

            <header className="pointer-events-none fixed inset-x-0 top-4 z-40 hidden justify-center px-6 md:flex">
                <div
                    onMouseEnter={() => setIslandHovered(true)}
                    onMouseLeave={() => setIslandHovered(false)}
                    className={cn(
                        'pointer-events-auto flex items-center rounded-full border border-brand-teal/30 bg-brand-teal/14 backdrop-blur-xl transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                        isCompact
                            ? 'gap-3 px-3 py-1.5 shadow-[0_10px_30px_rgba(19,28,37,0.22)]'
                            : 'gap-5 px-4 py-2 shadow-[0_6px_24px_rgba(19,28,37,0.12)]',
                    )}
                >
                    <nav
                        aria-label="Navigasi utama"
                        className="flex items-center gap-1"
                    >
                        {navItems.map((item) => {
                            const active = isCurrentUrl(item.href);

                            return (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    className={cn(
                                        'rounded-full text-[13.5px] tracking-[0.01em] whitespace-nowrap transition-all duration-300',
                                        isCompact
                                            ? 'px-3 py-1'
                                            : 'px-3.5 py-1.5',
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

            <div className="fixed top-4 left-4 z-40 md:hidden">
                <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                    <SheetTrigger asChild>
                        <button
                            type="button"
                            aria-label={
                                locale === 'id' ? 'Buka menu' : 'Open menu'
                            }
                            className="inline-flex size-10 cursor-pointer items-center justify-center rounded-full border border-brand-teal/35 bg-brand-teal/20 text-foreground shadow-sm backdrop-blur-md transition-all hover:bg-brand-teal/30"
                        >
                            <Menu className="size-5" />
                        </button>
                    </SheetTrigger>
                    <SheetContent side="left" className="w-72 bg-background">
                        <SheetHeader className="border-b border-border pb-4 text-left">
                            <SheetTitle>
                                <BrandWordmark />
                            </SheetTitle>
                        </SheetHeader>
                        <nav
                            aria-label="Navigasi mobile"
                            className="flex flex-col gap-1.5 px-4 pt-3"
                        >
                            {navItems.map((item) => {
                                const active = isCurrentUrl(item.href);

                                return (
                                    <Link
                                        key={item.label}
                                        href={item.href}
                                        onClick={() => setMobileOpen(false)}
                                        className={cn(
                                            'rounded-full px-4 py-2.5 text-[15px] font-medium transition-colors',
                                            active
                                                ? 'bg-brand-amber font-semibold text-[#131C25]'
                                                : 'text-muted-foreground hover:bg-secondary hover:text-foreground',
                                        )}
                                    >
                                        {item.label}
                                    </Link>
                                );
                            })}
                        </nav>
                    </SheetContent>
                </Sheet>
            </div>

            <div className="fixed right-4 bottom-4 z-40 rounded-full border border-brand-teal/30 bg-brand-teal/14 p-1.5 shadow-md backdrop-blur-xl md:hidden">
                <ThemeAndLocaleControls />
            </div>

            <main className="relative z-10 mx-auto w-full max-w-[1080px] flex-1 px-5 pt-20 pb-14 sm:px-6 md:pt-24 md:pb-16 lg:px-8">
                {children}
            </main>

            <footer
                aria-labelledby="footer-profiles-heading"
                className="relative z-10 border-t border-brand-amber bg-brand-amber/90 text-[#131C25] backdrop-blur-md dark:border-brand-amber/80 dark:bg-brand-amber/85 dark:text-[#131C25]"
            >
                <div className="mx-auto max-w-[1080px] space-y-4 px-5 pt-5 pb-16 sm:px-6 md:py-6 lg:px-8">
                    <div className="space-y-2.5">
                        <h2
                            id="footer-profiles-heading"
                            className="text-center text-base font-semibold tracking-[-0.015em] text-[#131C25]"
                        >
                            {locale === 'id'
                                ? 'Mari Berkolaborasi'
                                : "Let's Collaborate"}
                        </h2>

                        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
                            {socialCards.map((card) => {
                                const Icon = card.icon;
                                const cardClass = cn(
                                    'group flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 shadow-xs transition-all',
                                    SOCIAL_CARD_STYLES[card.platform],
                                    card.href
                                        ? 'hover:-translate-y-0.5 hover:shadow-md hover:brightness-110 focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:outline-none'
                                        : 'opacity-80',
                                );

                                const content = (
                                    <>
                                        <div className="flex min-w-0 items-center gap-2.5">
                                            <Icon className="size-4 shrink-0 text-white" />
                                            <div className="min-w-0">
                                                <p className="text-[13.5px] leading-tight font-semibold tracking-[-0.01em] text-white">
                                                    {card.name}
                                                </p>
                                                <p className="truncate text-[11.5px] text-white/85">
                                                    {card.subtitle}
                                                </p>
                                            </div>
                                        </div>
                                        {card.href && (
                                            <ArrowUpRight className="size-3.5 shrink-0 text-white/80 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white" />
                                        )}
                                    </>
                                );

                                if (!card.href) {
                                    return (
                                        <div
                                            key={card.platform}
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
