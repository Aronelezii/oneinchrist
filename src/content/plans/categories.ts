import type { PlanCategory } from "@/lib/plans/types";

export const planCategories: readonly PlanCategory[] = [
  { slug: "beginner", name: "Beginner Bible Plans", description: "Short, clear readings for people who are new to the Bible." },
  { slug: "complete-bible", name: "Complete Bible Plans", description: "From Genesis to Revelation, with no chapter left out." },
  { slug: "new-testament", name: "New Testament Plans", description: "The life of Jesus, the first churches and the letters written to them." },
  { slug: "old-testament", name: "Old Testament Plans", description: "The law, the history, the poetry and the prophets." },
  { slug: "30-day", name: "30-Day Plans", description: "A month of reading, one day at a time." },
  { slug: "90-day", name: "90-Day Plans", description: "About three months with the Bible." },
  { slug: "180-day", name: "180-Day Plans", description: "Half a year, at a steady pace." },
  { slug: "365-day", name: "365-Day Plans", description: "A whole year of daily reading." },
  { slug: "prayer-and-faith", name: "Prayer and Faith", description: "Learning to trust God and to talk with him." },
  { slug: "jesus-and-the-gospels", name: "Jesus and the Gospels", description: "Who Jesus is, what he taught and what he did." },
  { slug: "psalms-and-proverbs", name: "Psalms and Proverbs", description: "Songs for every season, and wisdom for ordinary days." },
  { slug: "spiritual-growth", name: "Spiritual Growth", description: "Readings that help a life with Christ put down roots." },
  { slug: "family", name: "Family Bible Reading", description: "Stories to read aloud and talk about together." },
  { slug: "christmas-and-advent", name: "Christmas and Advent", description: "Waiting for, and celebrating, the birth of Jesus." },
  { slug: "easter-and-resurrection", name: "Easter and Resurrection", description: "The last days of Jesus, his death and his rising." },
];
