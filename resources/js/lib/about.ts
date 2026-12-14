export type RosterLayout = 'feature' | 'two' | 'three' | 'two-by-two' | 'three-columns' | 'four-plus-three' | 'four';

export function getRosterLayout(count: number, hasTiers = false): RosterLayout {
    if (hasTiers) return 'feature';
    if (count <= 0) return 'feature';
    if (count === 1) return 'feature';
    if (count === 2) return 'two';
    if (count === 3) return 'three';
    if (count === 4) return 'two-by-two';
    if (count <= 6) return 'three-columns';
    if (count === 7) return 'four-plus-three';
    return 'four';
}

export function getMemberSlug(name: string): string {
    return name
        .normalize('NFKD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
}

export function getMemberPosition(position: string, section: string | null): string {
    if (section && position.trim().toLowerCase() === 'head') {
        return `Head of ${section}`;
    }
    if (!section) return position;
    if (position.toLowerCase().includes(section.toLowerCase())) return position;
    return `${position} · ${section}`;
}
