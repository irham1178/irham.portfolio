import { Head, Link } from '@inertiajs/react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useAutoTranslate } from '@/hooks/use-auto-translate';
import { useLocale } from '@/hooks/use-locale';
import { formatExperiencePeriod } from '@/lib/experience';
import { cn } from '@/lib/utils';
import { portfolio } from '@/routes';
import type { ExperienceItem } from '@/types/portfolio';

type HomeProps = {
    experiences?: ExperienceItem[];
    translations?: Record<string, string>;
};

const COPY = {
    id: {
        pageTitle: 'Beranda',
        role: 'Fullstack Software Engineer',
        bio: 'Mohammad Irham Fastabie, mahasiswa Informatika UIN Sultan Maulana Hasanuddin Banten. Memiliki ketertarikan pada bidang Software Development, baik itu berbasis website maupun mobile. Memiliki pengalaman langsung dalam membangun proyek aplikasi berbasis website bersama tim mahasiswa dan dosen.',
        skillsHeading: 'Keterampilan',
        skillGroups: [
            {
                label: 'Teknologi',
                items: ['Laravel', 'React', 'Flutter'],
            },
            {
                label: 'Bahasa Pemrograman',
                items: ['HTML', 'PHP', 'TypeScript', 'Dart'],
            },
            {
                label: 'Softskill',
                items: ['Critical Thinking', 'Leadership', 'Creativity'],
            },
            {
                label: 'Bahasa',
                items: ['Indonesia (Native)', 'Inggris', 'Arab'],
            },
        ],
        experienceHeading: 'Pengalaman',
        emptyExperiences: 'Belum ada pengalaman yang ditambahkan.',
        directoryHeading: 'Direktori Portofolio & Sertifikat',
        directoryCta: 'Buka Direktori',
    },
    en: {
        pageTitle: 'Home',
        role: 'Fullstack Software Engineer',
        bio: 'Mohammad Irham Fastabie, an Informatics student at UIN Sultan Maulana Hasanuddin Banten. Passionate about Software Development across both web and mobile platforms, with hands-on experience building web-based application projects alongside teams of students and lecturers.',
        skillsHeading: 'Skills',
        skillGroups: [
            {
                label: 'Technologies',
                items: ['Laravel', 'React', 'Flutter'],
            },
            {
                label: 'Programming Languages',
                items: ['HTML', 'PHP', 'TypeScript', 'Dart'],
            },
            {
                label: 'Soft Skills',
                items: ['Critical Thinking', 'Leadership', 'Creativity'],
            },
            {
                label: 'Languages',
                items: ['Indonesian (Native)', 'English', 'Arabic'],
            },
        ],
        experienceHeading: 'Experience',
        emptyExperiences: 'No experience entries added yet.',
        directoryHeading: 'Portfolio & Certificates Directory',
        directoryCta: 'Open Directory',
    },
} as const;

export default function Home({
    experiences = [],
    translations = {},
}: HomeProps) {
    const { locale } = useLocale();
    const t = COPY[locale];
    const [expandedExperiences, setExpandedExperiences] = useState<
        Record<number, boolean>
    >({});
    const translatableTexts = useMemo(
        () => experiences.flatMap((item) => [item.title, item.description]),
        [experiences],
    );
    const tr = useAutoTranslate(translatableTexts, translations);

    const toggleExperience = (id: number) => {
        setExpandedExperiences((current) => ({
            ...current,
            [id]: !current[id],
        }));
    };

    return (
        <>
            <Head title={t.pageTitle} />

            <div className="space-y-10 md:space-y-12">
                <section
                    aria-label="Profil"
                    className="grid gap-6 border-b border-border/80 md:grid-cols-[1.3fr_0.78fr] md:items-end md:gap-12"
                >
                    <div className="order-2 space-y-4 pb-8 md:order-1 md:pb-12">
                        <p className="text-xs font-semibold tracking-[0.2em] text-brand-teal uppercase">
                            {t.role}
                        </p>

                        <h1 className="text-3xl leading-[1.1] font-semibold tracking-[-0.03em] text-foreground sm:text-4xl lg:text-[42px]">
                            Mohammad Irham Fastabie
                        </h1>

                        <div
                            aria-hidden="true"
                            className="h-[3px] w-12 rounded-full bg-brand-amber"
                        />

                        <p className="max-w-[56ch] text-[15.5px] leading-[1.75] text-muted-foreground sm:text-[16.5px]">
                            {t.bio}
                        </p>
                    </div>

                    <div className="order-1 self-end md:order-2">
                        <div className="mx-auto w-full max-w-[240px] sm:max-w-[270px] md:mr-8 md:ml-auto md:max-w-[300px] lg:mr-10">
                            <img
                                src="/images/profile.png"
                                alt="Mohammad Irham Fastabie"
                                className="block h-auto w-full [mask-image:linear-gradient(to_bottom,black_68%,transparent_100%)] object-contain object-bottom select-none [-webkit-mask-image:linear-gradient(to_bottom,black_68%,transparent_100%)]"
                            />
                        </div>
                    </div>
                </section>

                <section
                    aria-label="Pengalaman dan Keterampilan"
                    className="grid grid-cols-1 gap-8 lg:grid-cols-[1.2fr_0.85fr] lg:items-stretch lg:gap-8"
                >
                    <div
                        aria-labelledby="experience-heading"
                        className="flex flex-col gap-4"
                    >
                        <h2
                            id="experience-heading"
                            className="text-2xl font-semibold tracking-[-0.02em] text-foreground"
                        >
                            {t.experienceHeading}
                        </h2>

                        {experiences.length === 0 ? (
                            <p className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-[#2C3E50] bg-[#1B2733]/92 px-6 py-10 text-center text-sm text-muted-foreground">
                                {t.emptyExperiences}
                            </p>
                        ) : (
                            <div className="flex-1 rounded-xl border border-[#2C3E50] bg-[#1B2733]/92 p-6 shadow-xs backdrop-blur-[2px]">
                                <ol className="space-y-0">
                                    {experiences.map((item, index) => {
                                        const isLast =
                                            index === experiences.length - 1;
                                        const isCurrent =
                                            item.is_current || isLast;
                                        const periodLabel =
                                            formatExperiencePeriod(
                                                item,
                                                locale,
                                            );
                                        const isExpanded = Boolean(
                                            expandedExperiences[item.id],
                                        );
                                        const descId = `experience-desc-${item.id}`;

                                        return (
                                            <li
                                                key={item.id}
                                                className="relative grid grid-cols-[18px_1fr] gap-x-3.5 sm:grid-cols-[136px_18px_1fr] sm:gap-x-4"
                                            >
                                                <div className="col-start-2 pb-1 sm:col-start-1 sm:pt-0.5 sm:pb-6 sm:text-right">
                                                    <span
                                                        className={cn(
                                                            'inline-block text-xs tracking-wide tabular-nums sm:text-[13px]',
                                                            isCurrent
                                                                ? 'font-semibold text-brand-teal'
                                                                : 'font-medium text-muted-foreground',
                                                        )}
                                                    >
                                                        {periodLabel}
                                                    </span>
                                                </div>

                                                <div className="col-start-1 row-span-2 row-start-1 flex flex-col items-center sm:col-start-2 sm:row-span-1">
                                                    <span
                                                        aria-hidden="true"
                                                        className={cn(
                                                            'mt-1.5 size-2.5 shrink-0 rounded-full',
                                                            isCurrent
                                                                ? 'bg-brand-teal ring-4 ring-brand-teal/20'
                                                                : 'border-2 border-[#9FB1C1] bg-[#1B2733]',
                                                        )}
                                                    />
                                                    {!isLast && (
                                                        <span
                                                            aria-hidden="true"
                                                            className="mt-2 w-px flex-1 bg-border"
                                                        />
                                                    )}
                                                </div>

                                                <div
                                                    className={cn(
                                                        'col-start-2 sm:col-start-3',
                                                        isLast
                                                            ? 'pb-0'
                                                            : 'pb-6',
                                                    )}
                                                >
                                                    <div className="flex items-start justify-between gap-2">
                                                        <h3 className="text-[15.5px] leading-snug font-semibold tracking-[-0.015em] text-foreground">
                                                            {tr(item.title)}
                                                        </h3>
                                                        {item.description && (
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    toggleExperience(
                                                                        item.id,
                                                                    )
                                                                }
                                                                aria-expanded={
                                                                    isExpanded
                                                                }
                                                                aria-controls={
                                                                    descId
                                                                }
                                                                aria-label={
                                                                    isExpanded
                                                                        ? locale ===
                                                                          'id'
                                                                            ? 'Sembunyikan keterangan'
                                                                            : 'Hide description'
                                                                        : locale ===
                                                                            'id'
                                                                          ? 'Tampilkan keterangan'
                                                                          : 'Show description'
                                                                }
                                                                className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-[#2C3E50] bg-[#243342]/70 text-muted-foreground transition-colors hover:border-brand-teal/60 hover:text-foreground"
                                                            >
                                                                <ChevronDown
                                                                    className={cn(
                                                                        'size-4 transition-transform duration-200',
                                                                        isExpanded &&
                                                                            'rotate-180 text-brand-teal',
                                                                    )}
                                                                />
                                                            </button>
                                                        )}
                                                    </div>
                                                    {item.description &&
                                                        isExpanded && (
                                                            <p
                                                                id={descId}
                                                                className="mt-1.5 text-[14px] leading-[1.65] text-muted-foreground"
                                                            >
                                                                {tr(
                                                                    item.description,
                                                                )}
                                                            </p>
                                                        )}
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ol>
                            </div>
                        )}
                    </div>

                    <div
                        aria-labelledby="skills-heading"
                        className="flex flex-col gap-4"
                    >
                        <h2
                            id="skills-heading"
                            className="text-2xl font-semibold tracking-[-0.02em] text-foreground"
                        >
                            {t.skillsHeading}
                        </h2>

                        <dl className="flex flex-1 flex-col justify-between divide-y divide-[#2C3E50]/80 overflow-hidden rounded-xl border border-[#2C3E50] bg-[#1B2733]/92 shadow-xs backdrop-blur-[2px]">
                            {t.skillGroups.map((group) => (
                                <div
                                    key={group.label}
                                    className="space-y-2.5 px-5 py-4.5 sm:px-6"
                                >
                                    <dt className="text-[12px] font-semibold tracking-[0.06em] text-muted-foreground uppercase">
                                        {group.label}
                                    </dt>
                                    <dd className="flex flex-wrap gap-2">
                                        {group.items.map((skill) => (
                                            <span
                                                key={skill}
                                                className="rounded-md border border-[#2C3E50]/90 bg-[#243342]/75 px-3 py-1 text-[13px] font-medium text-foreground"
                                            >
                                                {skill}
                                            </span>
                                        ))}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </div>
                </section>

                <section aria-labelledby="directory-cta-heading">
                    <div className="flex flex-col justify-between gap-6 rounded-xl border border-l-4 border-[#2C3E50] border-l-brand-amber bg-[#1B2733]/92 px-6 py-7 text-foreground shadow-sm backdrop-blur-[2px] sm:flex-row sm:items-center sm:px-8 sm:py-8">
                        <div className="space-y-1.5">
                            <h2
                                id="directory-cta-heading"
                                className="text-xl font-semibold tracking-[-0.02em] sm:text-2xl"
                            >
                                {t.directoryHeading}
                            </h2>
                        </div>

                        <Link
                            href={portfolio()}
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-brand-teal px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#138D75] focus-visible:ring-2 focus-visible:ring-brand-amber focus-visible:outline-none"
                        >
                            <span>{t.directoryCta}</span>
                            <ArrowRight className="size-4" />
                        </Link>
                    </div>
                </section>
            </div>
        </>
    );
}
