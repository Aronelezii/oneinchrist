/** What the emoji picker offers. Screen readers know each emoji's name. */
export const emojiGroups = {
  faith: ["🙏", "🙌", "✝️", "📖", "🕊️", "⛪", "🕯️", "🌿"],
  feelings: ["😊", "😂", "🥹", "😅", "😇", "🤗", "😢", "😮", "😌", "🥳", "😴", "🤔"],
  gestures: ["❤️", "💚", "👍", "👋", "👏", "🤝", "💪", "✨"],
  life: ["☕", "🍞", "🎶", "⚽", "🌧️", "☀️", "❄️", "🎄", "🎂", "🏡", "✈️", "📷"],
} as const;

export type EmojiGroup = keyof typeof emojiGroups;
