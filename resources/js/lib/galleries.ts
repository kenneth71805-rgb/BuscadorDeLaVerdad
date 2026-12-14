export type CollectionLayout = 'empty' | 'feature' | 'two' | 'three' | 'grid';

export function getCollectionLayout(count: number): CollectionLayout {
    if (count === 0) return 'empty';
    if (count === 1) return 'feature';
    if (count === 2) return 'two';
    if (count === 3) return 'three';
    return 'grid';
}

export function formatPhotoCount(count: number): string {
    return `${count} ${count === 1 ? 'photo' : 'photos'}`;
}

export function parsePhotoParam(value: string | null, photoCount: number): number | null {
    if (!value || !/^\d+$/.test(value)) return null;
    const position = Number(value);
    return position >= 1 && position <= photoCount ? position : null;
}

export function buildAltText(title: string, index: number, total: number, alt: string | null): string {
    return alt?.trim() || `${title}, photo ${index + 1} of ${total}`;
}

export type JustifiedPhoto = {
    index: number;
    width: number;
};

export function buildJustifiedRows(
    ratios: number[],
    containerWidth: number,
    targetRowHeight: number,
    gap: number,
): JustifiedPhoto[][] {
    if (ratios.length === 0 || containerWidth <= 0) return [];
    const rows: JustifiedPhoto[][] = [];
    let row: JustifiedPhoto[] = [];
    let rowRatio = 0;

    ratios.forEach((ratio, index) => {
        const safeRatio = ratio > 0 ? ratio : 1.5;
        row.push({ index, width: safeRatio });
        rowRatio += safeRatio;
        const projectedWidth = rowRatio * targetRowHeight + gap * (row.length - 1);
        if (projectedWidth >= containerWidth * 0.92 || index === ratios.length - 1) {
            const scale = (containerWidth - gap * (row.length - 1)) / rowRatio;
            rows.push(row.map((item) => ({ ...item, width: Math.max(1, item.width * scale) })));
            row = [];
            rowRatio = 0;
        }
    });
    return rows;
}
