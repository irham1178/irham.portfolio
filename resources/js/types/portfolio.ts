export type PortfolioImageItem = {
    id: number;
    url: string;
};

export type PortfolioItem = {
    id: number;
    title: string;
    description: string | null;
    images: PortfolioImageItem[];
    project_url: string | null;
    certificate_url: string | null;
};

export type CertificateItem = {
    id: number;
    title: string;
    issuer: string;
    year: number;
    image_url: string;
    credential_url: string | null;
};

export type ExperienceItem = {
    id: number;
    period: string;
    start_month: number | null;
    start_year: number | null;
    end_month: number | null;
    end_year: number | null;
    is_current: boolean;
    title: string;
    description: string | null;
};

export type SkillGroupItem = {
    id: number;
    name: string;
    items: string[];
};
