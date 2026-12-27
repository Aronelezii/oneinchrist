import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/styles/tokens.css", "utf8");
const colors = Object.fromEntries([...css.matchAll(/--color-([\w-]+):\s*(#[0-9a-f]{6})/g)].map((m) => [m[1], m[2]]));

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const channel = parseInt(hex.slice(i, i + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string) {
  const [light, dark] = [luminance(colors[a]), luminance(colors[b])].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

describe("colour contrast (WCAG AA)", () => {
  it.each([
    ["ink", "canvas"],
    ["ink", "surface-muted"],
    ["ink-muted", "canvas"],
    ["ink-muted", "surface"],
    ["ink-muted", "surface-muted"],
    ["ink-muted", "sage-soft"],
    ["green", "sage-soft"],
    ["primary", "sage-soft"],
    ["primary", "canvas"],
    ["primary", "surface"],
    ["on-dark", "primary"],
    ["on-dark", "forest"],
    ["on-dark-muted", "forest"],
    ["sage", "forest"],
    ["forest", "sage-soft"],
    ["forest", "sage"],
    ["on-dark", "danger"],
    ["danger", "surface"],
    ["danger", "danger-soft"],
    ["success", "success-soft"],
    ["warning", "warning-soft"],
  ])("%s text on %s is at least 4.5:1", (text, background) => {
    expect(contrast(text, background)).toBeGreaterThanOrEqual(4.5);
  });

  it.each([
    ["line-strong", "surface"],
    ["line-strong", "canvas"],
    ["focus", "canvas"],
  ])("%s edges on %s are at least 3:1", (edge, background) => {
    expect(contrast(edge, background)).toBeGreaterThanOrEqual(3);
  });
});
