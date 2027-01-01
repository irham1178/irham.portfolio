import { Head, router } from '@inertiajs/react';
import {
    ArrowDown,
    ArrowLeft,
    ArrowRight,
    ArrowUp,
    Award,
    Briefcase,
    ExternalLink,
    FolderKanban,
    Images,
    Link2,
    Pencil,
    Plus,
    Trash2,
    Upload,
    Wrench,
    X,
} from 'lucide-react';
import {
    type ChangeEvent,
    type FormEvent,
    type KeyboardEvent,
    useState,
} from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    EXPERIENCE_MONTH_OPTIONS,
    formatExperiencePeriod,
    getExperienceYearOptions,
} from '@/lib/experience';
import { compressImageForUpload } from '@/lib/image-compress';
import {
    normalizeEmail,
    normalizeWhatsApp,
    type SocialLinksMap,
    type SocialPlatform,
} from '@/lib/social';
import { cn } from '@/lib/utils';
import { dashboard } from '@/routes';
import {
    destroy as destroyCertificate,
    store as storeCertificate,
    update as updateCertificate,
} from '@/routes/cms/certificates';
import {
    destroy as destroyExperience,
    store as storeExperience,
    update as updateExperience,
} from '@/routes/cms/experiences';
import {
    destroy as destroyPortfolio,
    store as storePortfolio,
    update as updatePortfolio,
} from '@/routes/cms/portfolios';
import { update as updateSocialLinks } from '@/routes/cms/social-links';
import type {
    CertificateItem,
    ExperienceItem,
    PortfolioImageItem,
    PortfolioItem,
    SkillGroupItem,
} from '@/types/portfolio';

type CmsTab =
    | 'portfolios'
    | 'certificates'
    | 'experiences'
    | 'skills'
    | 'socials';

type DashboardProps = {
    portfolios: PortfolioItem[];
    certificates: CertificateItem[];
    experiences: ExperienceItem[];
    skillGroups: SkillGroupItem[];
    socialLinks: SocialLinksMap;
    socialOrder?: SocialPlatform[];
};

const DEFAULT_SOCIAL_ORDER: SocialPlatform[] = [
    'linkedin',
    'github',
    'instagram',
    'whatsapp',
    'gmail',
];

function moveListItem<T>(list: T[], index: number, delta: -1 | 1): T[] {
    const targetIndex = index + delta;
    if (targetIndex < 0 || targetIndex >= list.length) {
        return list;
    }

    const next = [...list];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved);
    return next;
}

type NewFilePreview = {
    file: File;
    previewUrl: string;
};

type PortfolioFormState = {
    title: string;
    description: string;
    keptImages: PortfolioImageItem[];
    newFiles: NewFilePreview[];
    project_url: string;
    certificate_url: string;
};

type CertificateFormState = {
    title: string;
    issuer: string;
    year: string;
    existingImageUrl: string;
    newFile: NewFilePreview | null;
    credential_url: string;
};

type ExperienceFormState = {
    start_month: string;
    start_year: string;
    end_month: string;
    end_year: string;
    is_current: boolean;
    title: string;
    description: string;
};

type SkillGroupFormState = {
    name: string;
    items: string[];
    draftItem: string;
};

const EMPTY_SKILL_GROUP_FORM: SkillGroupFormState = {
    name: '',
    items: [],
    draftItem: '',
};

const CURRENT_YEAR_STRING = String(new Date().getFullYear());
const EXPERIENCE_YEAR_OPTIONS = getExperienceYearOptions();

const EMPTY_PORTFOLIO_FORM: PortfolioFormState = {
    title: '',
    description: '',
    keptImages: [],
    newFiles: [],
    project_url: '',
    certificate_url: '',
};

const EMPTY_CERTIFICATE_FORM: CertificateFormState = {
    title: '',
    issuer: '',
    year: String(new Date().getFullYear()),
    existingImageUrl: '',
    newFile: null,
    credential_url: '',
};

const EMPTY_EXPERIENCE_FORM: ExperienceFormState = {
    start_month: '',
    start_year: CURRENT_YEAR_STRING,
    end_month: '',
    end_year: CURRENT_YEAR_STRING,
    is_current: false,
    title: '',
    description: '',
};

const SOCIAL_FIELDS: Array<{
    platform: SocialPlatform;
    label: string;
    placeholder: string;
}> = [
    {
        platform: 'linkedin',
        label: 'LinkedIn',
        placeholder: 'https://linkedin.com/in/username',
    },
    {
        platform: 'github',
        label: 'GitHub',
        placeholder: 'https://github.com/username',
    },
    {
        platform: 'instagram',
        label: 'Instagram',
        placeholder: 'https://instagram.com/username',
    },
    {
        platform: 'whatsapp',
        label: 'Nomor WhatsApp',
        placeholder: '081234567890',
    },
    {
        platform: 'gmail',
        label: 'Gmail',
        placeholder: 'nama@gmail.com',
    },
];

export default function Dashboard({
    portfolios,
    certificates,
    experiences,
    skillGroups,
    socialLinks,
    socialOrder,
}: DashboardProps) {
    const [activeTab, setActiveTab] = useState<CmsTab>('portfolios');
    const [submitting, setSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const [portfolioDialogOpen, setPortfolioDialogOpen] = useState(false);
    const [editingPortfolioId, setEditingPortfolioId] = useState<number | null>(
        null,
    );
    const [portfolioForm, setPortfolioForm] =
        useState<PortfolioFormState>(EMPTY_PORTFOLIO_FORM);

    const [certificateDialogOpen, setCertificateDialogOpen] = useState(false);
    const [editingCertificateId, setEditingCertificateId] = useState<
        number | null
    >(null);
    const [certificateForm, setCertificateForm] =
        useState<CertificateFormState>(EMPTY_CERTIFICATE_FORM);

    const [experienceDialogOpen, setExperienceDialogOpen] = useState(false);
    const [editingExperienceId, setEditingExperienceId] = useState<
        number | null
    >(null);
    const [experienceForm, setExperienceForm] = useState<ExperienceFormState>(
        EMPTY_EXPERIENCE_FORM,
    );

    const [skillDialogOpen, setSkillDialogOpen] = useState(false);
    const [editingSkillId, setEditingSkillId] = useState<number | null>(null);
    const [skillForm, setSkillForm] = useState<SkillGroupFormState>(
        EMPTY_SKILL_GROUP_FORM,
    );

    const [socialOrderState, setSocialOrderState] = useState<SocialPlatform[]>(
        () =>
            socialOrder && socialOrder.length > 0
                ? socialOrder
                : DEFAULT_SOCIAL_ORDER,
    );

    const [socialForm, setSocialForm] = useState<
        Record<SocialPlatform, string>
    >(() => ({
        linkedin: socialLinks.linkedin ?? '',
        github: socialLinks.github ?? '',
        instagram: socialLinks.instagram ?? '',
        whatsapp: socialLinks.whatsapp ?? '',
        gmail: socialLinks.gmail ?? '',
    }));

    const revokePortfolioPreviews = (files: NewFilePreview[]) => {
        for (const item of files) {
            URL.revokeObjectURL(item.previewUrl);
        }
    };

    const openCreatePortfolio = () => {
        revokePortfolioPreviews(portfolioForm.newFiles);
        setErrors({});
        setEditingPortfolioId(null);
        setPortfolioForm(EMPTY_PORTFOLIO_FORM);
        setPortfolioDialogOpen(true);
    };

    const openEditPortfolio = (item: PortfolioItem) => {
        revokePortfolioPreviews(portfolioForm.newFiles);
        setErrors({});
        setEditingPortfolioId(item.id);
        setPortfolioForm({
            title: item.title,
            description: item.description ?? '',
            keptImages: [...item.images],
            newFiles: [],
            project_url: item.project_url ?? '',
            certificate_url: item.certificate_url ?? '',
        });
        setPortfolioDialogOpen(true);
    };

    const closePortfolioDialog = (open: boolean) => {
        if (!open) {
            revokePortfolioPreviews(portfolioForm.newFiles);
            setErrors({});
        }
        setPortfolioDialogOpen(open);
    };

    const handlePortfolioImagesChange = async (
        event: ChangeEvent<HTMLInputElement>,
    ) => {
        const files = Array.from(event.target.files ?? []);
        event.target.value = '';
        if (files.length === 0) {
            return;
        }

        const optimized = await Promise.all(
            files.map((file) => compressImageForUpload(file)),
        );

        const added = optimized.map((file) => ({
            file,
            previewUrl: URL.createObjectURL(file),
        }));

        setErrors((current) => {
            const next = { ...current };
            delete next.images;
            for (const key of Object.keys(next)) {
                if (key.startsWith('images.')) {
                    delete next[key];
                }
            }
            return next;
        });

        setPortfolioForm((current) => ({
            ...current,
            newFiles: [...current.newFiles, ...added],
        }));
    };

    const handleSavePortfolio = (event: FormEvent) => {
        event.preventDefault();
        setErrors({});

        const totalImages =
            portfolioForm.keptImages.length + portfolioForm.newFiles.length;

        if (totalImages === 0) {
            setErrors({ images: 'Minimal 1 foto project wajib dipilih.' });
            return;
        }

        const payload: Record<string, unknown> = {
            title: portfolioForm.title,
            description: portfolioForm.description,
            project_url: portfolioForm.project_url,
            certificate_url: portfolioForm.certificate_url,
            images: portfolioForm.newFiles.map((item) => item.file),
        };

        const url =
            editingPortfolioId === null
                ? storePortfolio.url()
                : updatePortfolio.url(editingPortfolioId);

        if (editingPortfolioId !== null) {
            payload._method = 'put';
            payload.kept_image_ids = portfolioForm.keptImages.map(
                (img) => img.id,
            );
        }

        router.post(url, payload as never, {
            forceFormData: true,
            preserveScroll: true,
            onStart: () => setSubmitting(true),
            onFinish: () => setSubmitting(false),
            onError: (serverErrors) => setErrors(serverErrors),
            onSuccess: () => closePortfolioDialog(false),
        });
    };

    const handleDeletePortfolio = (id: number) => {
        router.delete(destroyPortfolio.url(id), {
            preserveScroll: true,
        });
    };

    const openCreateCertificate = () => {
        if (certificateForm.newFile) {
            URL.revokeObjectURL(certificateForm.newFile.previewUrl);
        }
        setErrors({});
        setEditingCertificateId(null);
        setCertificateForm(EMPTY_CERTIFICATE_FORM);
        setCertificateDialogOpen(true);
    };

    const openEditCertificate = (item: CertificateItem) => {
        if (certificateForm.newFile) {
            URL.revokeObjectURL(certificateForm.newFile.previewUrl);
        }
        setErrors({});
        setEditingCertificateId(item.id);
        setCertificateForm({
            title: item.title,
            issuer: item.issuer,
            year: String(item.year),
            existingImageUrl: item.image_url,
            newFile: null,
            credential_url: item.credential_url ?? '',
        });
        setCertificateDialogOpen(true);
    };

    const closeCertificateDialog = (open: boolean) => {
        if (!open) {
            if (certificateForm.newFile) {
                URL.revokeObjectURL(certificateForm.newFile.previewUrl);
            }
            setErrors({});
        }
        setCertificateDialogOpen(open);
    };

    const handleCertificateImageChange = async (
        event: ChangeEvent<HTMLInputElement>,
    ) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) {
            return;
        }

        const optimized = await compressImageForUpload(file);

        if (certificateForm.newFile) {
            URL.revokeObjectURL(certificateForm.newFile.previewUrl);
        }

        setErrors((current) => {
            const next = { ...current };
            delete next.image;
            return next;
        });

        setCertificateForm((current) => ({
            ...current,
            newFile: {
                file: optimized,
                previewUrl: URL.createObjectURL(optimized),
            },
        }));
    };

    const handleSaveCertificate = (event: FormEvent) => {
        event.preventDefault();
        setErrors({});

        if (editingCertificateId === null && !certificateForm.newFile) {
            setErrors({ image: 'Foto sertifikat wajib dipilih.' });
            return;
        }

        const payload: Record<string, unknown> = {
            title: certificateForm.title,
            issuer: certificateForm.issuer,
            year: certificateForm.year,
            credential_url: certificateForm.credential_url,
        };

        if (certificateForm.newFile) {
            payload.image = certificateForm.newFile.file;
        }

        const url =
            editingCertificateId === null
                ? storeCertificate.url()
                : updateCertificate.url(editingCertificateId);

        if (editingCertificateId !== null) {
            payload._method = 'put';
        }

        router.post(url, payload as never, {
            forceFormData: true,
            preserveScroll: true,
            onStart: () => setSubmitting(true),
            onFinish: () => setSubmitting(false),
            onError: (serverErrors) => setErrors(serverErrors),
            onSuccess: () => closeCertificateDialog(false),
        });
    };

    const handleDeleteCertificate = (id: number) => {
        router.delete(destroyCertificate.url(id), {
            preserveScroll: true,
        });
    };

    const openCreateExperience = () => {
        setErrors({});
        setEditingExperienceId(null);
        setExperienceForm(EMPTY_EXPERIENCE_FORM);
        setExperienceDialogOpen(true);
    };

    const openEditExperience = (item: ExperienceItem) => {
        setErrors({});
        setEditingExperienceId(item.id);
        setExperienceForm({
            start_month:
                item.start_month !== null ? String(item.start_month) : '',
            start_year:
                item.start_year !== null
                    ? String(item.start_year)
                    : CURRENT_YEAR_STRING,
            end_month: item.end_month !== null ? String(item.end_month) : '',
            end_year:
                item.end_year !== null
                    ? String(item.end_year)
                    : item.start_year !== null
                      ? String(item.start_year)
                      : CURRENT_YEAR_STRING,
            is_current: item.is_current,
            title: item.title,
            description: item.description ?? '',
        });
        setExperienceDialogOpen(true);
    };

    const closeExperienceDialog = (open: boolean) => {
        if (!open) {
            setErrors({});
        }
        setExperienceDialogOpen(open);
    };

    const handleSaveExperience = (event: FormEvent) => {
        event.preventDefault();
        setErrors({});

        const payload = {
            start_month: experienceForm.start_month
                ? Number(experienceForm.start_month)
                : null,
            start_year: Number(experienceForm.start_year),
            end_month:
                !experienceForm.is_current && experienceForm.end_month
                    ? Number(experienceForm.end_month)
                    : null,
            end_year: !experienceForm.is_current
                ? Number(experienceForm.end_year)
                : null,
            is_current: experienceForm.is_current,
            title: experienceForm.title,
            description: experienceForm.description,
        };

        if (editingExperienceId === null) {
            router.post(storeExperience.url(), payload, {
                preserveScroll: true,
                onStart: () => setSubmitting(true),
                onFinish: () => setSubmitting(false),
                onError: (serverErrors) => setErrors(serverErrors),
                onSuccess: () => closeExperienceDialog(false),
            });
            return;
        }

        router.put(updateExperience.url(editingExperienceId), payload, {
            preserveScroll: true,
            onStart: () => setSubmitting(true),
            onFinish: () => setSubmitting(false),
            onError: (serverErrors) => setErrors(serverErrors),
            onSuccess: () => closeExperienceDialog(false),
        });
    };

    const handleDeleteExperience = (id: number) => {
        router.delete(destroyExperience.url(id), {
            preserveScroll: true,
        });
    };

    const handleMovePortfolio = (index: number, delta: -1 | 1) => {
        const reordered = moveListItem(portfolios, index, delta);
        if (reordered === portfolios) {
            return;
        }

        router.put(
            '/cms/portfolios/reorder',
            { ids: reordered.map((item) => item.id) },
            {
                preserveScroll: true,
                onStart: () => setSubmitting(true),
                onFinish: () => setSubmitting(false),
            },
        );
    };

    const handleMoveCertificate = (index: number, delta: -1 | 1) => {
        const reordered = moveListItem(certificates, index, delta);
        if (reordered === certificates) {
            return;
        }

        router.put(
            '/cms/certificates/reorder',
            { ids: reordered.map((item) => item.id) },
            {
                preserveScroll: true,
                onStart: () => setSubmitting(true),
                onFinish: () => setSubmitting(false),
            },
        );
    };

    const handleMoveSocial = (index: number, delta: -1 | 1) => {
        setSocialOrderState((current) => moveListItem(current, index, delta));
    };

    const openCreateSkillGroup = () => {
        setErrors({});
        setEditingSkillId(null);
        setSkillForm(EMPTY_SKILL_GROUP_FORM);
        setSkillDialogOpen(true);
    };

    const openEditSkillGroup = (group: SkillGroupItem) => {
        setErrors({});
        setEditingSkillId(group.id);
        setSkillForm({
            name: group.name,
            items: [...group.items],
            draftItem: '',
        });
        setSkillDialogOpen(true);
    };

    const closeSkillDialog = (open: boolean) => {
        if (!open) {
            setErrors({});
        }
        setSkillDialogOpen(open);
    };

    const commitDraftSkillItems = () => {
        const raw = skillForm.draftItem.trim();
        if (!raw) {
            return;
        }

        const parts = raw
            .split(',')
            .map((part) => part.trim())
            .filter((part) => part !== '');

        if (parts.length === 0) {
            return;
        }

        setErrors((current) => {
            const next = { ...current };
            delete next.items;
            return next;
        });

        setSkillForm((current) => {
            const merged = [...current.items];
            for (const part of parts) {
                if (!merged.includes(part)) {
                    merged.push(part);
                }
            }
            return {
                ...current,
                items: merged,
                draftItem: '',
            };
        });
    };

    const handleSkillDraftKeyDown = (
        event: KeyboardEvent<HTMLInputElement>,
    ) => {
        if (event.key === 'Enter' || event.key === ',') {
            event.preventDefault();
            commitDraftSkillItems();
        }
    };

    const handleRemoveSkillItem = (index: number) => {
        setSkillForm((current) => ({
            ...current,
            items: current.items.filter((_, idx) => idx !== index),
        }));
    };

    const handleMoveSkillItem = (index: number, delta: -1 | 1) => {
        setSkillForm((current) => ({
            ...current,
            items: moveListItem(current.items, index, delta),
        }));
    };

    const handleSaveSkillGroup = (event: FormEvent) => {
        event.preventDefault();
        setErrors({});

        const draftParts = skillForm.draftItem
            .split(',')
            .map((part) => part.trim())
            .filter((part) => part !== '');
        const finalItems = [...skillForm.items];
        for (const part of draftParts) {
            if (!finalItems.includes(part)) {
                finalItems.push(part);
            }
        }

        if (finalItems.length === 0) {
            setErrors({ items: 'Tambahkan minimal 1 item keterampilan.' });
            return;
        }

        const payload = {
            name: skillForm.name,
            items: finalItems,
        };

        if (editingSkillId === null) {
            router.post('/cms/skills', payload, {
                preserveScroll: true,
                onStart: () => setSubmitting(true),
                onFinish: () => setSubmitting(false),
                onError: (serverErrors) => setErrors(serverErrors),
                onSuccess: () => closeSkillDialog(false),
            });
            return;
        }

        router.put(`/cms/skills/${editingSkillId}`, payload, {
            preserveScroll: true,
            onStart: () => setSubmitting(true),
            onFinish: () => setSubmitting(false),
            onError: (serverErrors) => setErrors(serverErrors),
            onSuccess: () => closeSkillDialog(false),
        });
    };

    const handleDeleteSkillGroup = (id: number) => {
        router.delete(`/cms/skills/${id}`, {
            preserveScroll: true,
        });
    };

    const handleMoveSkillGroup = (index: number, delta: -1 | 1) => {
        const reordered = moveListItem(skillGroups, index, delta);
        if (reordered === skillGroups) {
            return;
        }

        router.put(
            '/cms/skills/reorder',
            { ids: reordered.map((group) => group.id) },
            {
                preserveScroll: true,
                onStart: () => setSubmitting(true),
                onFinish: () => setSubmitting(false),
            },
        );
    };

    const handleSaveSocials = (event: FormEvent) => {
        event.preventDefault();
        setErrors({});

        router.put(
            updateSocialLinks.url(),
            {
                ...socialForm,
                order: socialOrderState,
            },
            {
                preserveScroll: true,
                onStart: () => setSubmitting(true),
                onFinish: () => setSubmitting(false),
                onError: (serverErrors) => setErrors(serverErrors),
            },
        );
    };

    const waPreview = normalizeWhatsApp(socialForm.whatsapp);
    const gmailPreview = normalizeEmail(socialForm.gmail);

    const tabs: Array<{
        key: CmsTab;
        label: string;
        count: number;
        icon: typeof FolderKanban;
    }> = [
        {
            key: 'portfolios',
            label: 'Portofolio',
            count: portfolios.length,
            icon: FolderKanban,
        },
        {
            key: 'certificates',
            label: 'Sertifikat',
            count: certificates.length,
            icon: Award,
        },
        {
            key: 'experiences',
            label: 'Pengalaman',
            count: experiences.length,
            icon: Briefcase,
        },
        {
            key: 'skills',
            label: 'Keterampilan',
            count: skillGroups.length,
            icon: Wrench,
        },
        {
            key: 'socials',
            label: 'Link Profil',
            count: SOCIAL_FIELDS.length,
            icon: Link2,
        },
    ];

    const certificatePreviewUrl =
        certificateForm.newFile?.previewUrl ?? certificateForm.existingImageUrl;

    return (
        <>
            <Head title="CMS Portofolio" />

            <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 p-4 md:p-6">
                <div className="flex flex-col gap-4 border-b border-border pb-4 lg:flex-row lg:items-center lg:justify-between">
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                        Kelola Konten
                    </h1>

                    <div
                        role="tablist"
                        aria-label="Kategori konten CMS"
                        className="inline-flex w-fit flex-wrap items-center gap-1 rounded-lg border border-border bg-secondary/70 p-1"
                    >
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            const isActive = activeTab === tab.key;

                            return (
                                <button
                                    key={tab.key}
                                    type="button"
                                    role="tab"
                                    aria-selected={isActive}
                                    onClick={() => {
                                        setErrors({});
                                        setActiveTab(tab.key);
                                    }}
                                    className={cn(
                                        'inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                                        isActive
                                            ? 'bg-brand-primary text-[#F7F9F9] dark:bg-brand-teal dark:text-[#131C25]'
                                            : 'text-muted-foreground hover:text-foreground',
                                    )}
                                >
                                    <Icon className="size-3.5" />
                                    <span>{tab.label}</span>
                                    <span
                                        className={cn(
                                            'text-xs tabular-nums',
                                            isActive
                                                ? 'opacity-80'
                                                : 'text-muted-foreground',
                                        )}
                                    >
                                        ({tab.count})
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {activeTab === 'portfolios' && (
                    <section className="space-y-4">
                        <div className="flex justify-end">
                            <Button
                                type="button"
                                onClick={openCreatePortfolio}
                                className="bg-brand-primary text-[#F7F9F9] hover:bg-brand-secondary dark:bg-brand-teal dark:text-[#131C25] dark:hover:bg-[#16A085]"
                            >
                                <Plus className="size-4" />
                                <span>Tambah Portofolio</span>
                            </Button>
                        </div>

                        {portfolios.length === 0 ? (
                            <div className="rounded-lg border border-dashed border-border bg-card px-6 py-10 text-center text-sm text-muted-foreground">
                                Belum ada data portofolio.
                            </div>
                        ) : (
                            <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
                                {portfolios.map((item, index) => (
                                    <div
                                        key={item.id}
                                        className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div className="flex min-w-0 items-start gap-4">
                                            <div className="relative h-16 w-28 shrink-0 overflow-hidden rounded-md border border-border bg-brand-surface">
                                                {item.images[0] && (
                                                    <img
                                                        src={item.images[0].url}
                                                        alt={item.title}
                                                        className="h-full w-full object-cover"
                                                    />
                                                )}
                                                <span className="absolute right-1 bottom-1 inline-flex items-center gap-1 rounded bg-brand-primary/85 px-1.5 py-0.5 text-[10px] font-medium text-[#F7F9F9]">
                                                    <Images className="size-2.5" />
                                                    {item.images.length}
                                                </span>
                                            </div>

                                            <div className="min-w-0 space-y-1">
                                                <h2 className="truncate text-sm font-semibold text-foreground">
                                                    {item.title}
                                                </h2>
                                                {item.description && (
                                                    <p className="line-clamp-1 text-xs text-muted-foreground">
                                                        {item.description}
                                                    </p>
                                                )}
                                                <div className="flex flex-wrap items-center gap-3 pt-0.5 text-xs">
                                                    {item.project_url && (
                                                        <a
                                                            href={
                                                                item.project_url
                                                            }
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center gap-1 text-brand-teal hover:underline"
                                                        >
                                                            <span>
                                                                Link Aplikasi
                                                            </span>
                                                            <ExternalLink className="size-3" />
                                                        </a>
                                                    )}
                                                    {item.certificate_url && (
                                                        <a
                                                            href={
                                                                item.certificate_url
                                                            }
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="inline-flex items-center gap-1 text-brand-amber hover:underline"
                                                        >
                                                            <span>
                                                                Link Sertifikat
                                                            </span>
                                                            <ExternalLink className="size-3" />
                                                        </a>
                                                    )}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="icon"
                                                className="size-8"
                                                disabled={
                                                    submitting || index === 0
                                                }
                                                onClick={() =>
                                                    handleMovePortfolio(
                                                        index,
                                                        -1,
                                                    )
                                                }
                                                aria-label="Geser portofolio ke atas"
                                            >
                                                <ArrowUp className="size-3.5" />
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="icon"
                                                className="size-8"
                                                disabled={
                                                    submitting ||
                                                    index ===
                                                        portfolios.length - 1
                                                }
                                                onClick={() =>
                                                    handleMovePortfolio(
                                                        index,
                                                        1,
                                                    )
                                                }
                                                aria-label="Geser portofolio ke bawah"
                                            >
                                                <ArrowDown className="size-3.5" />
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    openEditPortfolio(item)
                                                }
                                            >
                                                <Pencil className="size-3.5" />
                                                <span>Ubah</span>
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    handleDeletePortfolio(
                                                        item.id,
                                                    )
                                                }
                                                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                            >
                                                <Trash2 className="size-3.5" />
                                                <span>Hapus</span>
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {activeTab === 'certificates' && (
                    <section className="space-y-4">
                        <div className="flex justify-end">
                            <Button
                                type="button"
                                onClick={openCreateCertificate}
                                className="bg-brand-primary text-[#F7F9F9] hover:bg-brand-secondary dark:bg-brand-teal dark:text-[#131C25] dark:hover:bg-[#16A085]"
                            >
                                <Plus className="size-4" />
                                <span>Tambah Sertifikat</span>
                            </Button>
                        </div>

                        {certificates.length === 0 ? (
                            <div className="rounded-lg border border-dashed border-border bg-card px-6 py-10 text-center text-sm text-muted-foreground">
                                Belum ada data sertifikat.
                            </div>
                        ) : (
                            <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
                                {certificates.map((cert, index) => (
                                    <div
                                        key={cert.id}
                                        className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between"
                                    >
                                        <div className="flex min-w-0 items-center gap-4">
                                            <div className="aspect-[1.414/1] w-20 shrink-0 overflow-hidden rounded-md border border-border bg-brand-surface p-1">
                                                <img
                                                    src={cert.image_url}
                                                    alt={cert.title}
                                                    className="h-full w-full object-contain"
                                                />
                                            </div>

                                            <div className="min-w-0 space-y-1">
                                                <h2 className="truncate text-sm font-semibold text-foreground">
                                                    {cert.title}
                                                </h2>
                                                <p className="text-xs text-muted-foreground">
                                                    {cert.issuer} · {cert.year}
                                                </p>
                                                {cert.credential_url && (
                                                    <a
                                                        href={
                                                            cert.credential_url
                                                        }
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="inline-flex items-center gap-1 text-xs text-brand-teal hover:underline"
                                                    >
                                                        <span>
                                                            Link Kredensial
                                                        </span>
                                                        <ExternalLink className="size-3" />
                                                    </a>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="icon"
                                                className="size-8"
                                                disabled={
                                                    submitting || index === 0
                                                }
                                                onClick={() =>
                                                    handleMoveCertificate(
                                                        index,
                                                        -1,
                                                    )
                                                }
                                                aria-label="Geser sertifikat ke atas"
                                            >
                                                <ArrowUp className="size-3.5" />
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="icon"
                                                className="size-8"
                                                disabled={
                                                    submitting ||
                                                    index ===
                                                        certificates.length - 1
                                                }
                                                onClick={() =>
                                                    handleMoveCertificate(
                                                        index,
                                                        1,
                                                    )
                                                }
                                                aria-label="Geser sertifikat ke bawah"
                                            >
                                                <ArrowDown className="size-3.5" />
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    openEditCertificate(cert)
                                                }
                                            >
                                                <Pencil className="size-3.5" />
                                                <span>Ubah</span>
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    handleDeleteCertificate(
                                                        cert.id,
                                                    )
                                                }
                                                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                            >
                                                <Trash2 className="size-3.5" />
                                                <span>Hapus</span>
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {activeTab === 'experiences' && (
                    <section className="space-y-4">
                        <div className="flex items-center justify-between gap-4">
                            <p className="text-sm text-muted-foreground">
                                Urutan timeline otomatis tersusun berdasarkan
                                bulan & tahun mulai dari yang paling terdahulu
                                hingga terbaru (FIFO).
                            </p>
                            <Button
                                type="button"
                                onClick={openCreateExperience}
                                className="bg-brand-primary text-[#F7F9F9] hover:bg-brand-secondary dark:bg-brand-teal dark:text-[#131C25] dark:hover:bg-[#16A085]"
                            >
                                <Plus className="size-4" />
                                <span>Tambah Pengalaman</span>
                            </Button>
                        </div>

                        {experiences.length === 0 ? (
                            <div className="rounded-lg border border-dashed border-border bg-card px-6 py-10 text-center text-sm text-muted-foreground">
                                Belum ada data pengalaman.
                            </div>
                        ) : (
                            <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
                                {experiences.map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:justify-between"
                                    >
                                        <div className="min-w-0 space-y-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="rounded bg-secondary px-2 py-0.5 text-xs font-medium text-foreground tabular-nums">
                                                    {formatExperiencePeriod(
                                                        item,
                                                        'id',
                                                    )}
                                                </span>
                                                <h2 className="text-sm font-semibold text-foreground">
                                                    {item.title}
                                                </h2>
                                            </div>
                                            {item.description && (
                                                <p className="text-xs leading-relaxed text-muted-foreground">
                                                    {item.description}
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    openEditExperience(item)
                                                }
                                            >
                                                <Pencil className="size-3.5" />
                                                <span>Ubah</span>
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    handleDeleteExperience(
                                                        item.id,
                                                    )
                                                }
                                                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                            >
                                                <Trash2 className="size-3.5" />
                                                <span>Hapus</span>
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {activeTab === 'skills' && (
                    <section className="space-y-4">
                        <div className="flex items-center justify-between gap-4">
                            <p className="text-sm text-muted-foreground">
                                Kelola kategori dan daftar keterampilan yang
                                tampil di halaman utama beserta urutannya.
                            </p>
                            <Button
                                type="button"
                                onClick={openCreateSkillGroup}
                                className="bg-brand-primary text-[#F7F9F9] hover:bg-brand-secondary dark:bg-brand-teal dark:text-[#131C25] dark:hover:bg-[#16A085]"
                            >
                                <Plus className="size-4" />
                                <span>Tambah Kategori</span>
                            </Button>
                        </div>

                        {skillGroups.length === 0 ? (
                            <div className="rounded-lg border border-dashed border-border bg-card px-6 py-10 text-center text-sm text-muted-foreground">
                                Belum ada kategori keterampilan.
                            </div>
                        ) : (
                            <div className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
                                {skillGroups.map((group, index) => (
                                    <div
                                        key={group.id}
                                        className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:justify-between"
                                    >
                                        <div className="min-w-0 space-y-2">
                                            <h2 className="text-sm font-semibold text-foreground">
                                                {group.name}
                                            </h2>
                                            <div className="flex flex-wrap gap-1.5">
                                                {group.items.map((skill) => (
                                                    <span
                                                        key={skill}
                                                        className="rounded-md border border-border bg-secondary/70 px-2.5 py-0.5 text-xs font-medium text-foreground"
                                                    >
                                                        {skill}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="icon"
                                                className="size-8"
                                                disabled={
                                                    submitting || index === 0
                                                }
                                                onClick={() =>
                                                    handleMoveSkillGroup(
                                                        index,
                                                        -1,
                                                    )
                                                }
                                                aria-label="Geser kategori ke atas"
                                            >
                                                <ArrowUp className="size-3.5" />
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="icon"
                                                className="size-8"
                                                disabled={
                                                    submitting ||
                                                    index ===
                                                        skillGroups.length - 1
                                                }
                                                onClick={() =>
                                                    handleMoveSkillGroup(
                                                        index,
                                                        1,
                                                    )
                                                }
                                                aria-label="Geser kategori ke bawah"
                                            >
                                                <ArrowDown className="size-3.5" />
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    openEditSkillGroup(group)
                                                }
                                            >
                                                <Pencil className="size-3.5" />
                                                <span>Ubah</span>
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    handleDeleteSkillGroup(
                                                        group.id,
                                                    )
                                                }
                                                className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                            >
                                                <Trash2 className="size-3.5" />
                                                <span>Hapus</span>
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>
                )}

                {activeTab === 'socials' && (
                    <section>
                        <form
                            onSubmit={handleSaveSocials}
                            className="max-w-2xl space-y-5 rounded-xl border border-border bg-card p-6"
                        >
                            <p className="text-xs text-muted-foreground">
                                Atur urutan tampil kartu link profil di footer
                                dengan tombol panah, lalu klik Simpan Perubahan.
                            </p>
                            {socialOrderState.map((platform, index) => {
                                const field = SOCIAL_FIELDS.find(
                                    (item) => item.platform === platform,
                                );
                                if (!field) {
                                    return null;
                                }

                                return (
                                    <div
                                        key={field.platform}
                                        className="space-y-2 rounded-lg border border-border/70 bg-secondary/20 p-3.5"
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <Label
                                                htmlFor={`social-${field.platform}`}
                                            >
                                                {index + 1}. {field.label}
                                            </Label>
                                            <div className="flex items-center gap-1.5">
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="icon"
                                                    className="size-8"
                                                    disabled={
                                                        submitting ||
                                                        index === 0
                                                    }
                                                    onClick={() =>
                                                        handleMoveSocial(
                                                            index,
                                                            -1,
                                                        )
                                                    }
                                                    aria-label={`Geser ${field.label} ke atas`}
                                                >
                                                    <ArrowUp className="size-3.5" />
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    size="icon"
                                                    className="size-8"
                                                    disabled={
                                                        submitting ||
                                                        index ===
                                                            socialOrderState.length -
                                                                1
                                                    }
                                                    onClick={() =>
                                                        handleMoveSocial(
                                                            index,
                                                            1,
                                                        )
                                                    }
                                                    aria-label={`Geser ${field.label} ke bawah`}
                                                >
                                                    <ArrowDown className="size-3.5" />
                                                </Button>
                                            </div>
                                        </div>
                                        <Input
                                            id={`social-${field.platform}`}
                                            value={socialForm[field.platform]}
                                            onChange={(event) =>
                                                setSocialForm((current) => ({
                                                    ...current,
                                                    [field.platform]:
                                                        event.target.value,
                                                }))
                                            }
                                            placeholder={field.placeholder}
                                        />
                                        <InputError
                                            message={errors[field.platform]}
                                        />
                                        {field.platform === 'whatsapp' &&
                                            socialForm.whatsapp.trim() !==
                                                '' && (
                                                <p className="text-xs text-muted-foreground">
                                                    {waPreview.href
                                                        ? `Tautan otomatis: ${waPreview.href}`
                                                        : `Ditampilkan sebagai teks: ${waPreview.display}`}
                                                </p>
                                            )}
                                        {field.platform === 'gmail' &&
                                            socialForm.gmail.trim() !== '' && (
                                                <p className="text-xs text-muted-foreground">
                                                    {gmailPreview.href
                                                        ? `Tautan otomatis: ${gmailPreview.href}`
                                                        : 'Masukkan alamat email yang valid.'}
                                                </p>
                                            )}
                                    </div>
                                );
                            })}

                            <div className="pt-2">
                                <Button
                                    type="submit"
                                    disabled={submitting}
                                    className="bg-brand-primary text-[#F7F9F9] hover:bg-brand-secondary dark:bg-brand-teal dark:text-[#131C25] dark:hover:bg-[#16A085]"
                                >
                                    Simpan Perubahan
                                </Button>
                            </div>
                        </form>
                    </section>
                )}
            </div>

            <Dialog
                open={portfolioDialogOpen}
                onOpenChange={closePortfolioDialog}
            >
                <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>
                            {editingPortfolioId === null
                                ? 'Tambah Portofolio'
                                : 'Ubah Portofolio'}
                        </DialogTitle>
                    </DialogHeader>

                    <form onSubmit={handleSavePortfolio} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="portfolio-title">
                                Nama Project
                            </Label>
                            <Input
                                id="portfolio-title"
                                required
                                value={portfolioForm.title}
                                onChange={(event) =>
                                    setPortfolioForm((current) => ({
                                        ...current,
                                        title: event.target.value,
                                    }))
                                }
                                placeholder="Contoh: Sistem Informasi Akademik"
                            />
                            <InputError message={errors.title} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="portfolio-description">
                                Deskripsi Singkat (Opsional)
                            </Label>
                            <textarea
                                id="portfolio-description"
                                rows={3}
                                value={portfolioForm.description}
                                onChange={(event) =>
                                    setPortfolioForm((current) => ({
                                        ...current,
                                        description: event.target.value,
                                    }))
                                }
                                placeholder="Ringkasan singkat aplikasi..."
                                className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                            />
                            <InputError message={errors.description} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="portfolio-images">
                                Foto Project (Bisa lebih dari 1)
                            </Label>
                            <label
                                htmlFor="portfolio-images"
                                className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-border bg-secondary/40 px-4 py-3 text-xs font-medium text-muted-foreground transition-colors hover:border-brand-teal hover:text-foreground"
                            >
                                <Upload className="size-4" />
                                <span>Pilih satu atau beberapa gambar</span>
                                <input
                                    id="portfolio-images"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    multiple
                                    onChange={handlePortfolioImagesChange}
                                    className="sr-only"
                                />
                            </label>
                            <InputError
                                message={errors.images ?? errors['images.0']}
                            />

                            {(portfolioForm.keptImages.length > 0 ||
                                portfolioForm.newFiles.length > 0) && (
                                <div className="grid grid-cols-3 gap-2 pt-1">
                                    {portfolioForm.keptImages.map((img) => (
                                        <div
                                            key={`kept-${img.id}`}
                                            className="relative aspect-video overflow-hidden rounded-md border border-border bg-brand-surface"
                                        >
                                            <img
                                                src={img.url}
                                                alt="Foto tersimpan"
                                                className="h-full w-full object-cover"
                                            />
                                            <button
                                                type="button"
                                                aria-label="Hapus foto tersimpan"
                                                onClick={() =>
                                                    setPortfolioForm(
                                                        (current) => ({
                                                            ...current,
                                                            keptImages:
                                                                current.keptImages.filter(
                                                                    (item) =>
                                                                        item.id !==
                                                                        img.id,
                                                                ),
                                                        }),
                                                    )
                                                }
                                                className="absolute top-1 right-1 inline-flex size-5 cursor-pointer items-center justify-center rounded-full bg-brand-primary/85 text-white hover:bg-destructive"
                                            >
                                                <X className="size-3" />
                                            </button>
                                        </div>
                                    ))}

                                    {portfolioForm.newFiles.map(
                                        (item, index) => (
                                            <div
                                                key={`new-${item.previewUrl}`}
                                                className="relative aspect-video overflow-hidden rounded-md border border-border bg-brand-surface"
                                            >
                                                <img
                                                    src={item.previewUrl}
                                                    alt={`Preview ${index + 1}`}
                                                    className="h-full w-full object-cover"
                                                />
                                                <button
                                                    type="button"
                                                    aria-label={`Hapus foto baru ${index + 1}`}
                                                    onClick={() => {
                                                        URL.revokeObjectURL(
                                                            item.previewUrl,
                                                        );
                                                        setPortfolioForm(
                                                            (current) => ({
                                                                ...current,
                                                                newFiles:
                                                                    current.newFiles.filter(
                                                                        (
                                                                            _,
                                                                            idx,
                                                                        ) =>
                                                                            idx !==
                                                                            index,
                                                                    ),
                                                            }),
                                                        );
                                                    }}
                                                    className="absolute top-1 right-1 inline-flex size-5 cursor-pointer items-center justify-center rounded-full bg-brand-primary/85 text-white hover:bg-destructive"
                                                >
                                                    <X className="size-3" />
                                                </button>
                                            </div>
                                        ),
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="portfolio-project-url">
                                Link Aplikasi / Demo / Repo (Opsional)
                            </Label>
                            <Input
                                id="portfolio-project-url"
                                type="url"
                                value={portfolioForm.project_url}
                                onChange={(event) =>
                                    setPortfolioForm((current) => ({
                                        ...current,
                                        project_url: event.target.value,
                                    }))
                                }
                                placeholder="https://..."
                            />
                            <InputError message={errors.project_url} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="portfolio-certificate-url">
                                Link Sertifikat (Opsional)
                            </Label>
                            <Input
                                id="portfolio-certificate-url"
                                type="url"
                                value={portfolioForm.certificate_url}
                                onChange={(event) =>
                                    setPortfolioForm((current) => ({
                                        ...current,
                                        certificate_url: event.target.value,
                                    }))
                                }
                                placeholder="https://..."
                            />
                            <InputError message={errors.certificate_url} />
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => closePortfolioDialog(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={submitting}
                                className="bg-brand-primary text-[#F7F9F9] hover:bg-brand-secondary dark:bg-brand-teal dark:text-[#131C25]"
                            >
                                Simpan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog
                open={certificateDialogOpen}
                onOpenChange={closeCertificateDialog}
            >
                <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>
                            {editingCertificateId === null
                                ? 'Tambah Sertifikat'
                                : 'Ubah Sertifikat'}
                        </DialogTitle>
                    </DialogHeader>

                    <form
                        onSubmit={handleSaveCertificate}
                        className="space-y-4"
                    >
                        <div className="space-y-2">
                            <Label htmlFor="cert-title">Nama Sertifikat</Label>
                            <Input
                                id="cert-title"
                                required
                                value={certificateForm.title}
                                onChange={(event) =>
                                    setCertificateForm((current) => ({
                                        ...current,
                                        title: event.target.value,
                                    }))
                                }
                                placeholder="Contoh: Belajar Membuat Aplikasi Web dengan React"
                            />
                            <InputError message={errors.title} />
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <div className="space-y-2 sm:col-span-2">
                                <Label htmlFor="cert-issuer">Penerbit</Label>
                                <Input
                                    id="cert-issuer"
                                    required
                                    value={certificateForm.issuer}
                                    onChange={(event) =>
                                        setCertificateForm((current) => ({
                                            ...current,
                                            issuer: event.target.value,
                                        }))
                                    }
                                    placeholder="Contoh: Dicoding Indonesia"
                                />
                                <InputError message={errors.issuer} />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="cert-year">Tahun</Label>
                                <Input
                                    id="cert-year"
                                    type="number"
                                    min={2000}
                                    max={2100}
                                    required
                                    value={certificateForm.year}
                                    onChange={(event) =>
                                        setCertificateForm((current) => ({
                                            ...current,
                                            year: event.target.value,
                                        }))
                                    }
                                />
                                <InputError message={errors.year} />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="cert-image">
                                Foto Sertifikat (1 Foto)
                            </Label>
                            <label
                                htmlFor="cert-image"
                                className="flex cursor-pointer items-center justify-center gap-2 rounded-md border border-dashed border-border bg-secondary/40 px-4 py-3 text-xs font-medium text-muted-foreground transition-colors hover:border-brand-teal hover:text-foreground"
                            >
                                <Upload className="size-4" />
                                <span>Pilih gambar sertifikat</span>
                                <input
                                    id="cert-image"
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handleCertificateImageChange}
                                    className="sr-only"
                                />
                            </label>
                            <InputError message={errors.image} />

                            {certificatePreviewUrl && (
                                <div className="relative aspect-[1.414/1] w-48 overflow-hidden rounded-md border border-border bg-brand-surface p-1.5">
                                    <img
                                        src={certificatePreviewUrl}
                                        alt="Preview sertifikat"
                                        className="h-full w-full object-contain"
                                    />
                                </div>
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="cert-credential-url">
                                Link Kredensial (Opsional)
                            </Label>
                            <Input
                                id="cert-credential-url"
                                type="url"
                                value={certificateForm.credential_url}
                                onChange={(event) =>
                                    setCertificateForm((current) => ({
                                        ...current,
                                        credential_url: event.target.value,
                                    }))
                                }
                                placeholder="https://..."
                            />
                            <InputError message={errors.credential_url} />
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => closeCertificateDialog(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={submitting}
                                className="bg-brand-primary text-[#F7F9F9] hover:bg-brand-secondary dark:bg-brand-teal dark:text-[#131C25]"
                            >
                                Simpan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog
                open={experienceDialogOpen}
                onOpenChange={closeExperienceDialog}
            >
                <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>
                            {editingExperienceId === null
                                ? 'Tambah Pengalaman'
                                : 'Ubah Pengalaman'}
                        </DialogTitle>
                    </DialogHeader>

                    <form onSubmit={handleSaveExperience} className="space-y-4">
                        <div className="space-y-3 rounded-lg border border-border bg-secondary/25 p-3.5">
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div className="space-y-1.5">
                                    <Label htmlFor="exp-start-month">
                                        Bulan Mulai (Opsional)
                                    </Label>
                                    <select
                                        id="exp-start-month"
                                        value={experienceForm.start_month}
                                        onChange={(event) =>
                                            setExperienceForm((current) => ({
                                                ...current,
                                                start_month: event.target.value,
                                            }))
                                        }
                                        className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                    >
                                        <option value="">
                                            Tanpa bulan (hanya tahun)
                                        </option>
                                        {EXPERIENCE_MONTH_OPTIONS.map(
                                            (month) => (
                                                <option
                                                    key={month.value}
                                                    value={String(month.value)}
                                                >
                                                    {month.labelId}
                                                </option>
                                            ),
                                        )}
                                    </select>
                                    <InputError message={errors.start_month} />
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="exp-start-year">
                                        Tahun Mulai
                                    </Label>
                                    <select
                                        id="exp-start-year"
                                        required
                                        value={experienceForm.start_year}
                                        onChange={(event) =>
                                            setExperienceForm((current) => ({
                                                ...current,
                                                start_year: event.target.value,
                                            }))
                                        }
                                        className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                    >
                                        {EXPERIENCE_YEAR_OPTIONS.map((year) => (
                                            <option
                                                key={year}
                                                value={String(year)}
                                            >
                                                {year}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.start_year} />
                                </div>
                            </div>

                            <label className="flex cursor-pointer items-center gap-2 text-sm text-foreground select-none">
                                <input
                                    type="checkbox"
                                    checked={experienceForm.is_current}
                                    onChange={(event) =>
                                        setExperienceForm((current) => ({
                                            ...current,
                                            is_current: event.target.checked,
                                        }))
                                    }
                                    className="size-4 rounded border-input accent-brand-teal"
                                />
                                <span>
                                    Masih berlangsung hingga sekarang (Now)
                                </span>
                            </label>

                            {!experienceForm.is_current && (
                                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="exp-end-month">
                                            Bulan Selesai (Opsional)
                                        </Label>
                                        <select
                                            id="exp-end-month"
                                            value={experienceForm.end_month}
                                            onChange={(event) =>
                                                setExperienceForm(
                                                    (current) => ({
                                                        ...current,
                                                        end_month:
                                                            event.target.value,
                                                    }),
                                                )
                                            }
                                            className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                        >
                                            <option value="">
                                                Tanpa bulan (hanya tahun)
                                            </option>
                                            {EXPERIENCE_MONTH_OPTIONS.map(
                                                (month) => (
                                                    <option
                                                        key={month.value}
                                                        value={String(
                                                            month.value,
                                                        )}
                                                    >
                                                        {month.labelId}
                                                    </option>
                                                ),
                                            )}
                                        </select>
                                        <InputError
                                            message={errors.end_month}
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="exp-end-year">
                                            Tahun Selesai
                                        </Label>
                                        <select
                                            id="exp-end-year"
                                            required={
                                                !experienceForm.is_current
                                            }
                                            value={experienceForm.end_year}
                                            onChange={(event) =>
                                                setExperienceForm(
                                                    (current) => ({
                                                        ...current,
                                                        end_year:
                                                            event.target.value,
                                                    }),
                                                )
                                            }
                                            className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                                        >
                                            {EXPERIENCE_YEAR_OPTIONS.map(
                                                (year) => (
                                                    <option
                                                        key={year}
                                                        value={String(year)}
                                                    >
                                                        {year}
                                                    </option>
                                                ),
                                            )}
                                        </select>
                                        <InputError message={errors.end_year} />
                                    </div>
                                </div>
                            )}

                            <p className="text-xs text-muted-foreground">
                                Pratinjau tampilan waktu:{' '}
                                <span className="font-semibold text-foreground tabular-nums">
                                    {formatExperiencePeriod(
                                        {
                                            period: '',
                                            start_month:
                                                experienceForm.start_month
                                                    ? Number(
                                                          experienceForm.start_month,
                                                      )
                                                    : null,
                                            start_year:
                                                Number(
                                                    experienceForm.start_year,
                                                ) ||
                                                Number(CURRENT_YEAR_STRING),
                                            end_month: experienceForm.end_month
                                                ? Number(
                                                      experienceForm.end_month,
                                                  )
                                                : null,
                                            end_year: experienceForm.end_year
                                                ? Number(
                                                      experienceForm.end_year,
                                                  )
                                                : null,
                                            is_current:
                                                experienceForm.is_current,
                                        },
                                        'id',
                                    )}
                                </span>
                            </p>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="exp-title">Judul / Peran</Label>
                            <Input
                                id="exp-title"
                                required
                                value={experienceForm.title}
                                onChange={(event) =>
                                    setExperienceForm((current) => ({
                                        ...current,
                                        title: event.target.value,
                                    }))
                                }
                                placeholder="Contoh: Manajer Proyek (PM)"
                            />
                            <InputError message={errors.title} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="exp-description">
                                Deskripsi (Opsional)
                            </Label>
                            <textarea
                                id="exp-description"
                                rows={4}
                                value={experienceForm.description}
                                onChange={(event) =>
                                    setExperienceForm((current) => ({
                                        ...current,
                                        description: event.target.value,
                                    }))
                                }
                                placeholder="Ringkasan peran dan tanggung jawab..."
                                className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                            />
                            <InputError message={errors.description} />
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => closeExperienceDialog(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={submitting}
                                className="bg-brand-primary text-[#F7F9F9] hover:bg-brand-secondary dark:bg-brand-teal dark:text-[#131C25]"
                            >
                                Simpan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={skillDialogOpen} onOpenChange={closeSkillDialog}>
                <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>
                            {editingSkillId === null
                                ? 'Tambah Kategori Keterampilan'
                                : 'Ubah Kategori Keterampilan'}
                        </DialogTitle>
                    </DialogHeader>

                    <form onSubmit={handleSaveSkillGroup} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="skill-group-name">
                                Nama Kategori
                            </Label>
                            <Input
                                id="skill-group-name"
                                required
                                value={skillForm.name}
                                onChange={(event) =>
                                    setSkillForm((current) => ({
                                        ...current,
                                        name: event.target.value,
                                    }))
                                }
                                placeholder="Contoh: Teknologi, Bahasa Pemrograman, Softskill"
                            />
                            <InputError message={errors.name} />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="skill-item-draft">
                                Daftar Keterampilan
                            </Label>
                            <div className="flex gap-2">
                                <Input
                                    id="skill-item-draft"
                                    value={skillForm.draftItem}
                                    onChange={(event) =>
                                        setSkillForm((current) => ({
                                            ...current,
                                            draftItem: event.target.value,
                                        }))
                                    }
                                    onKeyDown={handleSkillDraftKeyDown}
                                    placeholder="Ketik lalu tekan Enter atau pisahkan dengan koma..."
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={commitDraftSkillItems}
                                >
                                    Tambah
                                </Button>
                            </div>
                            <InputError message={errors.items} />

                            {skillForm.items.length > 0 && (
                                <div className="flex flex-wrap gap-2 pt-2">
                                    {skillForm.items.map((item, index) => (
                                        <span
                                            key={item}
                                            className="inline-flex items-center gap-1 rounded-md border border-border bg-secondary/70 py-1 pr-1.5 pl-2.5 text-xs font-medium text-foreground"
                                        >
                                            <span>{item}</span>
                                            <button
                                                type="button"
                                                disabled={index === 0}
                                                onClick={() =>
                                                    handleMoveSkillItem(
                                                        index,
                                                        -1,
                                                    )
                                                }
                                                aria-label={`Geser ${item} ke kiri`}
                                                className="inline-flex size-4 cursor-pointer items-center justify-center rounded text-muted-foreground hover:text-foreground disabled:opacity-30"
                                            >
                                                <ArrowLeft className="size-3" />
                                            </button>
                                            <button
                                                type="button"
                                                disabled={
                                                    index ===
                                                    skillForm.items.length - 1
                                                }
                                                onClick={() =>
                                                    handleMoveSkillItem(
                                                        index,
                                                        1,
                                                    )
                                                }
                                                aria-label={`Geser ${item} ke kanan`}
                                                className="inline-flex size-4 cursor-pointer items-center justify-center rounded text-muted-foreground hover:text-foreground disabled:opacity-30"
                                            >
                                                <ArrowRight className="size-3" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    handleRemoveSkillItem(index)
                                                }
                                                aria-label={`Hapus ${item}`}
                                                className="inline-flex size-4 cursor-pointer items-center justify-center rounded text-muted-foreground hover:text-destructive"
                                            >
                                                <X className="size-3" />
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => closeSkillDialog(false)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                disabled={submitting}
                                className="bg-brand-primary text-[#F7F9F9] hover:bg-brand-secondary dark:bg-brand-teal dark:text-[#131C25]"
                            >
                                Simpan
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Kelola Konten',
            href: dashboard(),
        },
    ],
};
