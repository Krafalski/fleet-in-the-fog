// Repaints a boat drawing: walks its SVG elements and swaps each fill and stroke through a paint map
// (art/seaPaint.ts). Parts keep their shapes, classes and animations; only colors (and any extra props the map
// gives, like an edge) change.
import { Children, cloneElement, isValidElement } from 'react';
import type { ReactElement, ReactNode } from 'react';
import { paintFor } from './seaPaint';
import type { PaintMap } from './seaPaint';

type Props = { fill?: string; stroke?: string; children?: ReactNode; [prop: string]: unknown };
const isHex = (v: unknown): v is string => typeof v === 'string' && /^#[0-9A-Fa-f]{6}$/.test(v);

// `helpers`: drawing components (like the stack puffs) that draw their own elements, which the walk can't reach.
// They take a `paint` prop instead, and color their parts through it.
export function recolor(
  node: ReactNode,
  map: PaintMap,
  fallback: (hex: string) => string,
  helpers: Set<unknown> = new Set(),
): ReactNode {
  const paintHex = (hex: string) => {
    const paint = paintFor(map, 'g', hex, fallback);
    return typeof paint === 'string' ? paint : paint.fill ?? hex;
  };
  return Children.map(node, (child) => {
    if (!isValidElement<Props>(child)) return child;
    const el = child as ReactElement<Props>;
    if (helpers.has(el.type)) return cloneElement(el, { paint: paintHex });
    const tag = typeof el.type === 'string' ? el.type : '';
    const changes: Partial<Props> = {};
    for (const prop of ['fill', 'stroke'] as const) {
      const value = el.props[prop];
      if (!isHex(value)) continue;
      const paint = paintFor(map, tag, value, fallback);
      if (typeof paint === 'string') changes[prop] = paint;
      else Object.assign(changes, paint);
    }
    const children = el.props.children;
    if (children !== undefined) changes.children = recolor(children, map, fallback, helpers);
    return cloneElement(el, changes);
  });
}
