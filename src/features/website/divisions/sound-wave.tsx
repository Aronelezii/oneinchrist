/** Bar heights in percent; a drawing of speech, not a real recording. */
const bars = [18, 34, 26, 58, 44, 82, 61, 38, 70, 96, 74, 48, 30, 55, 88, 64, 40, 22, 46, 68, 52, 28, 16];

/** A sound wave in the text colour around it. Decorative. */
export function SoundWave({ className }: { className?: string }) {
  return (
    <svg viewBox={`0 0 ${bars.length * 6 - 3} 100`} fill="currentColor" aria-hidden="true" className={className}>
      {bars.map((height, index) => (
        <rect key={index} x={index * 6} y={(100 - height) / 2} width="3" height={height} rx="1.5" />
      ))}
    </svg>
  );
}
