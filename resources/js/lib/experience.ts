import type { Locale } from '@/hooks/use-locale';
import type { ExperienceItem } from '@/types/portfolio';

export const EXPERIENCE_MONTH_OPTIONS: Array<{
    value: number;
    labelId: string;
    shortId: string;
    shortEn: string;
}> = [
    { value: 1, labelId: 'Januari', shortId: 'Jan', shortEn: 'Jan' },
    { value: 2, labelId: 'Februari', shortId: 'Feb', shortEn: 'Feb' },
    { value: 3, labelId: 'Maret', shortId: 'Mar', shortEn: 'Mar' },
    { value: 4, labelId: 'April', shortId: 'Apr', shortEn: 'Apr' },
    { value: 5, labelId: 'Mei', shortId: 'Mei', shortEn: 'May' },
    { value: 6, labelId: 'Juni', shortId: 'Jun', shortEn: 'Jun' },
    { value: 7, labelId: 'Juli', shortId: 'Jul', shortEn: 'Jul' },
    { value: 8, labelId: 'Agustus', shortId: 'Agt', shortEn: 'Aug' },
    { value: 9, labelId: 'September', shortId: 'Sep', shortEn: 'Sep' },
    { value: 10, labelId: 'Oktober', shortId: 'Okt', shortEn: 'Oct' },
    { value: 11, labelId: 'November', shortId: 'Nov', shortEn: 'Nov' },
    { value: 12, labelId: 'Desember', shortId: 'Des', shortEn: 'Dec' },
];

export function getExperienceYearOptions(): number[] {
    const maxYear = new Date().getFullYear() + 2;
    const minYear = 2010;
    const years: number[] = [];

    for (let year = maxYear; year >= minYear; year -= 1) {
        years.push(year);
    }

    return years;
}

function getMonthShort(month: number | null, locale: Locale): string | null {
    if (month === null) {
        return null;
    }

    const found = EXPERIENCE_MONTH_OPTIONS.find((item) => item.value === month);
    if (!found) {
        return null;
    }

    return locale === 'id' ? found.shortId : found.shortEn;
}

export function formatExperiencePeriod(
    item: Pick<
        ExperienceItem,
        | 'period'
        | 'start_month'
        | 'start_year'
        | 'end_month'
        | 'end_year'
        | 'is_current'
    >,
    locale: Locale = 'id',
): string {
    if (item.start_year === null) {
        return item.period;
    }

    const startMonthLabel = getMonthShort(item.start_month, locale);

    if (item.is_current) {
        const currentLabel = locale === 'id' ? 'Sekarang' : 'Now';
        return startMonthLabel
            ? `${startMonthLabel} ${item.start_year} - ${currentLabel}`
            : `${item.start_year} - ${currentLabel}`;
    }

    const endYear = item.end_year ?? item.start_year;
    const endMonthLabel = getMonthShort(item.end_month, locale);

    if (item.start_year === endYear) {
        if (startMonthLabel && endMonthLabel) {
            if (item.start_month === item.end_month) {
                return `${startMonthLabel} ${item.start_year}`;
            }

            return `${startMonthLabel} - ${endMonthLabel} ${item.start_year}`;
        }

        if (startMonthLabel) {
            return `${startMonthLabel} ${item.start_year}`;
        }

        if (endMonthLabel) {
            return `${endMonthLabel} ${item.start_year}`;
        }

        return String(item.start_year);
    }

    const startPart = startMonthLabel
        ? `${startMonthLabel} ${item.start_year}`
        : String(item.start_year);
    const endPart = endMonthLabel
        ? `${endMonthLabel} ${endYear}`
        : String(endYear);

    return `${startPart} - ${endPart}`;
}
