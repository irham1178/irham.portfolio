import { Head } from '@inertiajs/react';
import {
    Award,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ExternalLink,
    Maximize2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useAutoTranslate } from '@/hooks/use-auto-translate';
import { useLocale } from '@/hooks/use-locale';
import { cn } from '@/lib/utils';
import type { CertificateItem, PortfolioItem } from '@/types/portfolio';

type PortfolioPageProps = {
    portfolios: PortfolioItem[];
    certificates: CertificateItem[];
    translations?: Record<string, string>;
};

const COPY = {
    id: {
        pageTitle: 'Portofolio & Sertifikat',
        portfolioHeading: 'Portofolio',
        certificateHeading: 'Sertifikat',
        openApp: 'Kunjungi',
        openCertificate: 'Sertifikat',
        openCredential: 'Cek',
        emptyPortfolios: 'Belum ada proyek portofolio yang ditambahkan.',
        emptyCertificates: 'Belum ada sertifikat yang ditambahkan.',
        descriptionToggle: 'Deskripsi',
        showDescription: 'Tampilkan deskripsi',
        hideDescription: 'Sembunyikan deskripsi',
    },
    en: {
        pageTitle: 'Portfolio & Certificates',
        portfolioHeading: 'Portfolio',
        certificateHeading: 'Certificates',
        openApp: 'Visit',
        openCertificate: 'Certificate',
        openCredential: 'Check',
        emptyPortfolios: 'No portfolio projects added yet.',
        emptyCertificates: 'No certificates added yet.',
        descriptionToggle: 'Description',
        showDescription: 'Show description',
        hideDescription: 'Hide description',
    },
} as const;

function ProjectCard({
    item,
    title,
    description,
    openAppLabel,
    openCertificateLabel,
    descriptionToggleLabel,
    showDescriptionLabel,
    hideDescriptionLabel,
}: {
    item: PortfolioItem;
    title: string;
    description: string | null;
    openAppLabel: string;
    openCertificateLabel: string;
    descriptionToggleLabel: string;
    showDescriptionLabel: string;
    hideDescriptionLabel: string;
}) {
    const [activeIndex, setActiveIndex] = useState(0);
    const [paused, setPaused] = useState(false);
    const [showDescription, setShowDescription] = useState(false);
    const hasSlider = item.images.length > 1;

    useEffect(() => {
        if (!hasSlider || paused) {
            return;
        }

        const timer = window.setInterval(() => {
            setActiveIndex((current) => (current + 1) % item.images.length);
        }, 3000);

        return () => window.clearInterval(timer);
    }, [hasSlider, paused, item.images.length]);

    const currentIndex = activeIndex < item.images.length ? activeIndex : 0;
    const hasActions = Boolean(item.project_url || item.certificate_url);

    const stepSlide = (delta: number) => {
        setActiveIndex(
            (current) =>
                (current + delta + item.images.length) % item.images.length,
        );
    };

    return (
        <article
            onMouseEnter={() => hasSlider && setPaused(true)}
            onMouseLeave={() => hasSlider && setPaused(false)}
            className="group/card flex flex-col overflow-hidden rounded-xl border border-[#2C3E50] bg-[#1B2733]/95 shadow-xs backdrop-blur-[2px] transition-all hover:border-brand-teal/75 hover:shadow-sm"
        >
            <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-[#2C3E50]/70 bg-[#223140]">
                {item.images.map((image, index) => (
                    <img
                        key={image.id}
                        src={image.url}
                        alt={title}
                        className={cn(
                            'absolute inset-0 h-full w-full object-cover transition-opacity duration-500',
                            index === currentIndex
                                ? 'opacity-100'
                                : 'pointer-events-none opacity-0',
                        )}
                    />
                ))}

                {hasSlider && (
                    <>
                        <button
                            type="button"
                            onClick={() => stepSlide(-1)}
                            aria-label="Foto sebelumnya"
                            className="absolute top-1/2 left-2.5 z-10 inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-brand-primary/75 text-[#F7F9F9] opacity-0 backdrop-blur-xs transition-opacity group-hover/card:opacity-100 hover:bg-brand-primary focus-visible:opacity-100"
                        >
                            <ChevronLeft className="size-4" />
                        </button>
                        <button
                            type="button"
                            onClick={() => stepSlide(1)}
                            aria-label="Foto berikutnya"
                            className="absolute top-1/2 right-2.5 z-10 inline-flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-brand-primary/75 text-[#F7F9F9] opacity-0 backdrop-blur-xs transition-opacity group-hover/card:opacity-100 hover:bg-brand-primary focus-visible:opacity-100"
                        >
                            <ChevronRight className="size-4" />
                        </button>

                        <div
                            aria-label="Slide foto proyek"
                            className="absolute right-3 bottom-3 z-10 flex items-center gap-1.5 rounded-full bg-brand-primary/80 px-2.5 py-1.5 backdrop-blur-xs"
                        >
                            {item.images.map((image, index) => (
                                <button
                                    key={image.id}
                                    type="button"
                                    onClick={() => setActiveIndex(index)}
                                    aria-label={`Slide ${index + 1}`}
                                    aria-current={index === currentIndex}
                                    className={cn(
                                        'h-1.5 cursor-pointer rounded-full transition-all',
                                        index === currentIndex
                                            ? 'w-4 bg-brand-amber'
                                            : 'w-1.5 bg-[#F7F9F9]/50 hover:bg-[#F7F9F9]',
                                    )}
                                />
                            ))}
                        </div>
                    </>
                )}
            </div>

            <div className="flex flex-1 flex-col justify-between gap-5 p-6">
                <div className="space-y-3">
                    <div className="flex flex-col items-start gap-2.5 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                        <h3 className="text-xl leading-snug font-semibold tracking-[-0.015em] text-foreground">
                            {title}
                        </h3>
                        {description && (
                            <button
                                type="button"
                                onClick={() =>
                                    setShowDescription((current) => !current)
                                }
                                aria-expanded={showDescription}
                                aria-controls={`portfolio-desc-${item.id}`}
                                aria-label={
                                    showDescription
                                        ? hideDescriptionLabel
                                        : showDescriptionLabel
                                }
                                className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-md border border-[#2C3E50] bg-[#243342]/75 px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-brand-teal/60 hover:text-foreground"
                            >
                                <span>{descriptionToggleLabel}</span>
                                <ChevronDown
                                    className={cn(
                                        'size-3.5 transition-transform duration-200',
                                        showDescription &&
                                            'rotate-180 text-brand-teal',
                                    )}
                                />
                            </button>
                        )}
                    </div>
                    {description && showDescription && (
                        <p
                            id={`portfolio-desc-${item.id}`}
                            className="text-[14.5px] leading-[1.7] text-muted-foreground"
                        >
                            {description}
                        </p>
                    )}
                </div>

                {hasActions && (
                    <div className="flex flex-wrap items-center gap-2.5 border-t border-[#2C3E50]/70 pt-4">
                        {item.project_url && (
                            <a
                                href={item.project_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-brand-teal px-4 py-2.5 text-xs font-semibold text-[#131C25] transition-colors hover:bg-[#16A085]"
                            >
                                <span>{openAppLabel}</span>
                                <ExternalLink className="size-3.5" />
                            </a>
                        )}
                        {item.certificate_url && (
                            <a
                                href={item.certificate_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border border-[#2C3E50] bg-[#243342]/75 px-4 py-2.5 text-xs font-semibold text-foreground transition-colors hover:border-brand-amber hover:text-brand-amber"
                            >
                                <Award className="size-3.5" />
                                <span>{openCertificateLabel}</span>
                            </a>
                        )}
                    </div>
                )}
            </div>
        </article>
    );
}

export default function Portfolio({
    portfolios,
    certificates,
    translations = {},
}: PortfolioPageProps) {
    const { locale } = useLocale();
    const t = COPY[locale];
    const [selectedCertificate, setSelectedCertificate] =
        useState<CertificateItem | null>(null);
    const translatableTexts = useMemo(
        () => [
            ...portfolios.flatMap((item) => [item.title, item.description]),
            ...certificates.map((cert) => cert.title),
        ],
        [portfolios, certificates],
    );
    const tr = useAutoTranslate(translatableTexts, translations);

    return (
        <>
            <Head title={t.pageTitle} />

            <div className="space-y-14 md:space-y-16">
                <section
                    aria-labelledby="portfolio-heading"
                    className="space-y-6"
                >
                    <div className="space-y-2">
                        <h1
                            id="portfolio-heading"
                            className="text-3xl font-semibold tracking-[-0.025em] text-foreground sm:text-[34px]"
                        >
                            {t.portfolioHeading}
                        </h1>
                        <div
                            aria-hidden="true"
                            className="h-[3px] w-12 rounded-full bg-brand-teal"
                        />
                    </div>

                    {portfolios.length === 0 ? (
                        <p className="rounded-xl border border-dashed border-[#2C3E50] bg-[#1B2733]/92 px-6 py-10 text-center text-sm text-muted-foreground">
                            {t.emptyPortfolios}
                        </p>
                    ) : (
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                            {portfolios.map((item) => (
                                <ProjectCard
                                    key={item.id}
                                    item={item}
                                    title={tr(item.title)}
                                    description={
                                        item.description
                                            ? tr(item.description)
                                            : null
                                    }
                                    openAppLabel={t.openApp}
                                    openCertificateLabel={t.openCertificate}
                                    descriptionToggleLabel={t.descriptionToggle}
                                    showDescriptionLabel={t.showDescription}
                                    hideDescriptionLabel={t.hideDescription}
                                />
                            ))}
                        </div>
                    )}
                </section>

                <section
                    aria-labelledby="certificates-heading"
                    className="space-y-6 border-t border-border/80 pt-10"
                >
                    <div className="space-y-2">
                        <h2
                            id="certificates-heading"
                            className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]"
                        >
                            {t.certificateHeading}
                        </h2>
                        <div
                            aria-hidden="true"
                            className="h-[3px] w-10 rounded-full bg-brand-amber"
                        />
                    </div>

                    {certificates.length === 0 ? (
                        <p className="rounded-xl border border-dashed border-[#2C3E50] bg-[#1B2733]/92 px-6 py-10 text-center text-sm text-muted-foreground">
                            {t.emptyCertificates}
                        </p>
                    ) : (
                        <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
                            {certificates.map((cert) => (
                                <article
                                    key={cert.id}
                                    className="flex flex-col overflow-hidden rounded-xl border border-[#2C3E50] bg-[#1B2733]/95 shadow-xs backdrop-blur-[2px] transition-all hover:-translate-y-0.5 hover:border-brand-teal/75 hover:shadow-sm"
                                >
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setSelectedCertificate(cert)
                                        }
                                        className="group relative aspect-[1.414/1] w-full cursor-pointer overflow-hidden border-b border-[#2C3E50]/70 bg-[#223140]/80 p-2 text-left focus-visible:ring-2 focus-visible:ring-brand-teal focus-visible:outline-none sm:p-2.5"
                                    >
                                        <img
                                            src={cert.image_url}
                                            alt={tr(cert.title)}
                                            className="h-full w-full rounded-[3px] object-contain shadow-[0_1px_4px_rgba(0,0,0,0.08)] transition-transform duration-300 group-hover:scale-[1.02]"
                                        />
                                        <span
                                            aria-hidden="true"
                                            className="absolute top-2.5 right-2.5 inline-flex size-6 items-center justify-center rounded-md bg-brand-primary/80 text-[#F7F9F9] opacity-0 backdrop-blur-xs transition-opacity group-hover:opacity-100"
                                        >
                                            <Maximize2 className="size-3" />
                                        </span>
                                    </button>

                                    <div className="flex flex-1 flex-col justify-between gap-3 p-3.5 sm:p-4">
                                        <div className="space-y-1">
                                            <h3 className="line-clamp-2 text-[13.5px] leading-snug font-semibold tracking-[-0.01em] text-foreground sm:text-[14.5px]">
                                                {tr(cert.title)}
                                            </h3>
                                            <p className="text-xs font-medium text-muted-foreground tabular-nums">
                                                {cert.issuer} · {cert.year}
                                            </p>
                                        </div>

                                        {cert.credential_url && (
                                            <a
                                                href={cert.credential_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex w-fit items-center gap-1 text-xs font-semibold text-brand-teal hover:underline"
                                            >
                                                <span>{t.openCredential}</span>
                                                <ExternalLink className="size-3" />
                                            </a>
                                        )}
                                    </div>
                                </article>
                            ))}
                        </div>
                    )}
                </section>
            </div>

            <Dialog
                open={selectedCertificate !== null}
                onOpenChange={(open) => {
                    if (!open) {
                        setSelectedCertificate(null);
                    }
                }}
            >
                <DialogContent className="max-w-3xl p-5 sm:p-6">
                    {selectedCertificate && (
                        <>
                            <DialogHeader>
                                <DialogTitle className="pr-6 text-lg font-semibold tracking-[-0.015em]">
                                    {tr(selectedCertificate.title)}
                                </DialogTitle>
                                <p className="text-xs font-medium text-muted-foreground tabular-nums">
                                    {selectedCertificate.issuer} ·{' '}
                                    {selectedCertificate.year}
                                </p>
                            </DialogHeader>

                            <div className="overflow-hidden rounded-lg border border-border bg-brand-surface/80 p-3">
                                <img
                                    src={selectedCertificate.image_url}
                                    alt={tr(selectedCertificate.title)}
                                    className="max-h-[72vh] w-full rounded-xs object-contain"
                                />
                            </div>

                            {selectedCertificate.credential_url && (
                                <div className="flex justify-end">
                                    <a
                                        href={
                                            selectedCertificate.credential_url
                                        }
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 rounded-md bg-brand-primary px-4 py-2 text-xs font-semibold text-[#F7F9F9] transition-colors hover:bg-brand-secondary dark:bg-brand-teal dark:text-[#131C25]"
                                    >
                                        <span>{t.openCredential}</span>
                                        <ExternalLink className="size-3.5" />
                                    </a>
                                </div>
                            )}
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}
