/**
 * How Greek and Bulgarian are typed on a Latin keyboard: each letter, or pair of letters, and what people type for it.
 * Shared by the build of the tables (scripts/spelling/build.ts) and by the reading of a line (nativeSpelling.ts):
 * the two must agree on every spelling.
 */
export type Letters = Readonly<Record<string, string>>;

export const LETTERS: Readonly<Record<string, Letters>> = {
  el: {
    α: 'a', β: 'v b', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'i h', θ: 'th 8', ι: 'i', κ: 'k', λ: 'l', μ: 'm', ν: 'n',
    ξ: 'x ks 3', ο: 'o', π: 'p', ρ: 'r', σ: 's', τ: 't', υ: 'y u i', φ: 'f ph', χ: 'x h ch', ψ: 'ps', ω: 'o w',
    ου: 'ou u oy', αυ: 'au av af ay', ευ: 'eu ev ef ey', μπ: 'mp b', ντ: 'nt d', γκ: 'gk g', αι: 'ai e', ει: 'ei i', οι: 'oi i', γγ: 'gg g', τζ: 'tz',
  },
  bg: {
    а: 'a', б: 'b', в: 'v w', г: 'g', д: 'd', е: 'e', ж: 'zh j', з: 'z', и: 'i', й: 'y i j', к: 'k', л: 'l', м: 'm', н: 'n',
    о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c ts', ч: 'ch 4', ш: 'sh 6', щ: 'sht 6t', ъ: 'a u y',
    ь: 'i y', ю: 'iu yu', я: 'q ya ia',
  },
};

/** The word without its accents, as it is typed when they are left out. A final sigma is a sigma, and й a letter of its own. */
export const bare = (word: string): string =>
  word.normalize('NFD').replace(/(и\u0306)|\p{M}/gu, '$1').normalize('NFC').replace(/ς/g, 'σ').replace(/ł/g, 'l').replace(/ı/g, 'i').replace(/đ/g, 'd');
