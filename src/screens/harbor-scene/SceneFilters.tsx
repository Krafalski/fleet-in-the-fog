// The harbor's color filters, as SVG filters. Safari ignores CSS filter functions (grayscale(), sepia() ...) on SVG
// elements inside the drawing, so the gray next boat and the pale sand shadows use these instead, picked per look
// by theme.css (--scene-next-boat-filter, --scene-shadow-filter).

// Each filter: gray (by luminance), then tinted (each channel times its tint) and brightened.
const LUMA = [0.2126, 0.7152, 0.0722];
const GRAY = [1, 1, 1];
const CREAM = [1.2457, 1.1421, 0.9559]; // what CSS sepia(0.7) does to a gray

export const SCENE_FILTERS: Record<string, { tint: number[]; lift: number }> = {
  'harbor-next-light': { tint: GRAY, lift: 0.9 },
  'harbor-next-dusk': { tint: GRAY, lift: 1 },
  'harbor-next-storm': { tint: GRAY, lift: 1.2 },
  'harbor-shadow-light': { tint: CREAM, lift: 1.15 },
  'harbor-shadow-dusk': { tint: CREAM, lift: 1.3 },
  'harbor-shadow-storm': { tint: CREAM, lift: 1.2 },
};

function matrix(tint: number[], lift: number): string {
  const row = (t: number) => [...LUMA.map((l) => +(l * t * lift).toFixed(4)), 0, 0].join(' ');
  return `${tint.map(row).join('  ')}  0 0 0 1 0`;
}

export function SceneFilters() {
  return (
    <defs>
      {Object.entries(SCENE_FILTERS).map(([id, { tint, lift }]) => (
        <filter key={id} id={id} colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values={matrix(tint, lift)} />
        </filter>
      ))}
    </defs>
  );
}
