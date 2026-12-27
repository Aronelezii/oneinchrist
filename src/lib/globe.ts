const radians = Math.PI / 180;

/**
 * SVG path of the lines of latitude and longitude on a globe of radius 100,
 * centred on 0,0. Only the side facing the viewer is drawn.
 */
export function globeGrid({ spacing = 20, step = 5, tilt = 24, turn = 8 } = {}) {
  const sinTilt = Math.sin(tilt * radians);
  const cosTilt = Math.cos(tilt * radians);

  function project(lat: number, lon: number) {
    const [phi, lambda] = [lat * radians, (lon - turn) * radians];
    const facing = sinTilt * Math.sin(phi) + cosTilt * Math.cos(phi) * Math.cos(lambda);
    if (facing < 0) return null;
    const x = 100 * Math.cos(phi) * Math.sin(lambda);
    const y = -100 * (cosTilt * Math.sin(phi) - sinTilt * Math.cos(phi) * Math.cos(lambda));
    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  }

  function line(points: (string | null)[]) {
    let drawing = false;
    return points
      .map((point) => {
        const command = point && `${drawing ? "L" : "M"}${point}`;
        drawing = Boolean(point);
        return command ?? "";
      })
      .join("");
  }

  const range = (from: number, to: number, by: number) =>
    Array.from({ length: Math.floor((to - from) / by) + 1 }, (_, i) => from + i * by);

  const meridians = range(-180, 180 - spacing, spacing).map((lon) => line(range(-80, 80, step).map((lat) => project(lat, lon))));
  const parallels = range(-80, 80, spacing).map((lat) => line(range(-180, 180, step).map((lon) => project(lat, lon))));
  return [...meridians, ...parallels].join("");
}
