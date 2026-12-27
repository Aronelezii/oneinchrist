import type { Comment, QuestionPost, StandardPost, VersePost } from "../types/community";

/** DEMONSTRATION DATA. Invented posts by invented people. Scripture is quoted from the King James Version. */

/** Builds a comment; replies come last. */
export function comment(id: string, author: string, publishedAt: string, body: string, replies: Comment[] = []): Comment {
  return { id, author, publishedAt, body, replies };
}

export const demoPosts: (StandardPost | QuestionPost | VersePost)[] = [
  {
    id: "sunday-lunch", kind: "general", author: "sina_faleolo", publishedAt: "2026-12-27T11:25:00Z", topics: ["fellowship"],
    body: "We set the table for nine today and seventeen people came. Nobody went home hungry and I still don't know how.\n\nIf you're on your own this week, tell someone at church. There is nearly always a chair.",
    image: { photo: "cafe" }, reactions: { like: 41, encourage: 18, love: 63 },
    comments: [
      comment("c1", "daniel_mensah", "2026-12-27T11:40:00Z", "Loaves and fishes, but with taro. This made my morning."),
      comment("c2", "lukas_brandt", "2026-12-27T11:48:00Z", "I was the one on my own last Christmas. Someone did this for me and it's a big part of why I'm still here.", [
        comment("c3", "sina_faleolo", "2026-12-27T11:52:00Z", "Lukas, I'm so glad they did. You'd have a chair here too."),
      ]),
    ],
  },
  {
    id: "new-every-morning", kind: "verse", author: "grace_kim", publishedAt: "2026-12-27T09:05:00Z", topics: ["bibleStudy", "prayer"],
    body: "It is of the LORD's mercies that we are not consumed, because his compassions fail not. They are new every morning: great is thy faithfulness.",
    reference: "Lamentations 3:22–23, KJV", reflection: "Jeremiah wrote this in the ruins of a city, not on a good day. That changes how I hear it.",
    reactions: { like: 72, encourage: 34, love: 58 },
    comments: [comment("c4", "claire_dubois", "2026-12-27T09:50:00Z", "Thank you. I have sung these words for fifty years and forgot where he was standing when he wrote them.")],
  },
  {
    id: "where-to-start-reading", kind: "question", author: "lukas_brandt", publishedAt: "2026-12-26T19:30:00Z", topics: ["bibleStudy", "christianLiving"],
    title: "Where did you start reading the Bible?",
    body: "I tried Genesis to Revelation and got stuck somewhere in Leviticus. Did you begin with a Gospel? And do you read a little every day, or more on fewer days?",
    reactions: { like: 38, encourage: 21, love: 6 },
    comments: [
      comment("c5", "samuel_tesfaye", "2026-12-26T20:05:00Z", "Mark. It's short and it moves quickly. Read it like you've never heard how it ends. Then John, slowly.", [
        comment("c6", "lukas_brandt", "2026-12-26T20:20:00Z", "Mark tonight, then. Thank you."),
      ]),
      comment("c7", "jonas_lindqvist", "2026-12-26T21:10:00Z", "One paragraph a day, after breakfast. It took me two years to get through Luke and I'd do it again."),
      comment("c8", "priya_thomas", "2026-12-27T04:15:00Z", "Reading with one other person helped me more than any plan did."),
    ],
  },
  {
    id: "you-are-not-behind", kind: "encouragement", author: "miriam_okafor", publishedAt: "2026-12-26T16:00:00Z", topics: ["christianLiving"],
    body: "To the one who feels behind in faith: God isn't comparing you with the person in the next row. Bring him today. That is enough for today.",
    reactions: { like: 96, encourage: 121, love: 143 },
    comments: [comment("c9", "ana_beltran", "2026-12-26T17:12:00Z", "Reading this after a night shift. I needed it.")],
  },
  {
    id: "first-violin-sunday", kind: "general", author: "priya_thomas", publishedAt: "2026-12-26T08:40:00Z", topics: ["worship"],
    body: "My violin string snapped in the middle of the second song. The congregation just kept singing without us, louder than before. I put the bow down and sang too. Best worship I've been part of all year.",
    image: { photo: "worship" }, reactions: { like: 64, encourage: 22, love: 71 },
    comments: [comment("c10", "miriam_okafor", "2026-12-26T09:30:00Z", "Every choir leader's secret hope is that they won't need us. Beautiful.")],
  },
  {
    id: "coffee-and-names", kind: "general", author: "elira_marku", publishedAt: "2026-12-25T18:20:00Z", topics: ["fellowship"],
    body: "Small thing I've been trying on the welcome team: learn three names every Sunday and remember them the next week. It turns out people notice.",
    reactions: { like: 27, encourage: 12, love: 15 },
    comments: [comment("c11", "daniel_mensah", "2026-12-25T19:02:00Z", "Stealing this for youth night.")],
  },
  {
    id: "fear-thou-not", kind: "verse", author: "samuel_tesfaye", publishedAt: "2026-12-25T07:00:00Z", topics: ["bibleStudy"],
    body: "Fear thou not; for I am with thee: be not dismayed; for I am thy God.",
    reference: "Isaiah 41:10, KJV", reactions: { like: 88, encourage: 67, love: 52 }, comments: [],
  },
  {
    id: "disagreeing-well", kind: "question", author: "claire_dubois", publishedAt: "2026-12-24T14:45:00Z", topics: ["fellowship", "discipleship"],
    title: "How do you stay close to a believer you disagree with?",
    body: "My oldest friend and I read some passages very differently. We've prayed together for thirty years and I don't want to lose that. What has helped you keep both honesty and love?",
    reactions: { like: 53, encourage: 40, love: 19 },
    comments: [
      comment("c12", "mateus_ribeiro", "2026-12-24T15:30:00Z", "Work side by side at something. Our four churches agree on soup, and it gave us the patience for the rest."),
      comment("c13", "samuel_tesfaye", "2026-12-24T16:02:00Z", "We take turns explaining the other person's view until they say \"yes, that's it\". Only then do we answer.", [
        comment("c14", "claire_dubois", "2026-12-24T16:40:00Z", "I'm going to try that this week."),
      ]),
      comment("c15", "jonas_lindqvist", "2026-12-24T19:15:00Z", "Thirty years of praying together sounds like most of the answer already."),
      comment("c16", "grace_kim", "2026-12-25T00:20:00Z", "Asking what the passage means to them before saying what it means to me."),
    ],
  },
  {
    id: "wall-finished", kind: "general", author: "ana_beltran", publishedAt: "2026-12-23T22:10:00Z", topics: ["missions"],
    body: "Eleven Saturdays, one wall, and a family that can sleep through the rain. Thank you to everyone who came, especially those who had never held a brush.",
    image: { photo: "painting" }, reactions: { like: 112, encourage: 47, love: 86 },
    comments: [comment("c17", "mateus_ribeiro", "2026-12-23T23:00:00Z", "Faith you can lean on. Literally.")],
  },
  {
    id: "quiet-is-allowed", kind: "encouragement", author: "claire_dubois", publishedAt: "2026-12-22T06:30:00Z", topics: ["prayer"],
    body: "If you have no words for prayer today, sit quietly with God. He has heard silence before.",
    reactions: { like: 58, encourage: 77, love: 69 }, comments: [],
  },
  {
    id: "football-and-psalms", kind: "general", author: "daniel_mensah", publishedAt: "2026-12-21T20:00:00Z", topics: ["fellowship", "discipleship"],
    body: "We read one psalm at half time every Thursday. Last week two of the boys asked if they could choose the next one. I went to my car and thanked God for about ten minutes.",
    reactions: { like: 131, encourage: 55, love: 94 },
    comments: [comment("c18", "elira_marku", "2026-12-21T20:45:00Z", "Which one did they choose?", [
      comment("c19", "daniel_mensah", "2026-12-21T21:00:00Z", "Psalm 23. \"Because it's short.\" I'll take it."),
    ])],
  },
  {
    id: "consider-one-another", kind: "verse", author: "daniel_mensah", publishedAt: "2026-12-20T10:15:00Z", topics: ["fellowship", "bibleStudy"],
    body: "And let us consider one another to provoke unto love and to good works.",
    reference: "Hebrews 10:24, KJV", reactions: { like: 36, encourage: 29, love: 17 }, comments: [],
  },
  {
    id: "phone-in-the-drawer", kind: "question", author: "priya_thomas", publishedAt: "2026-12-19T13:00:00Z", topics: ["christianLiving", "prayer"],
    title: "What helps you pray when your mind won't settle?",
    body: "I sit down to pray and five minutes later I'm planning dinner. I've started leaving my phone in a drawer. What works for you?",
    reactions: { like: 49, encourage: 31, love: 12 },
    comments: [
      comment("c20", "grace_kim", "2026-12-19T13:40:00Z", "I write the distraction down and pray about that too. It was often what I needed to talk about."),
      comment("c21", "elira_marku", "2026-12-19T15:05:00Z", "Walking. My feet are busy, so my head slows down."),
    ],
  },
];
