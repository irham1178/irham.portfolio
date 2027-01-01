import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { initializeTheme } from '@/hooks/use-appearance';
import { initializeLocale } from '@/hooks/use-locale';
import PublicLayout from '@/layouts/public-layout';
import Home from '@/pages/home';
import Portfolio from '@/pages/portfolio';
import type {
    CertificateItem,
    ExperienceItem,
    PortfolioItem,
    SkillGroupItem,
} from '@/types/portfolio';
import staticData from './data.json';
import { useCurrentPath } from './inertia-shim';
import '../../css/app.css';

function normalizePath(pathname: string): string {
    const trimmed = pathname.replace(/\/+$/, '');
    return trimmed === '' ? '/' : trimmed;
}

function StaticApp() {
    const pathname = normalizePath(useCurrentPath());
    const experiences = staticData.experiences as ExperienceItem[];
    const skillGroups = ((staticData as { skillGroups?: SkillGroupItem[] })
        .skillGroups ?? []) as SkillGroupItem[];
    const portfolios = staticData.portfolios as PortfolioItem[];
    const certificates = staticData.certificates as CertificateItem[];
    const translations = staticData.translations as Record<string, string>;

    const page =
        pathname === '/portofolio' ? (
            <Portfolio
                portfolios={portfolios}
                certificates={certificates}
                translations={translations}
            />
        ) : (
            <Home
                experiences={experiences}
                skillGroups={skillGroups}
                translations={translations}
            />
        );

    return (
        <TooltipProvider delayDuration={0}>
            <PublicLayout>{page}</PublicLayout>
            <Toaster />
        </TooltipProvider>
    );
}

initializeTheme();
initializeLocale();

const rootElement = document.getElementById('app');
if (rootElement) {
    createRoot(rootElement).render(
        <StrictMode>
            <StaticApp />
        </StrictMode>,
    );
}
