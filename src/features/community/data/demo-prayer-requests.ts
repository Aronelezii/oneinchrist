import type { PrayerRequest } from "../types/community";
import { comment } from "./demo-posts";

/** DEMONSTRATION DATA. Invented requests. No real person's situation is described here. */
export const demoPrayerRequests: PrayerRequest[] = [
  {
    id: "mother-moving-in", kind: "prayer", author: "claire_dubois", publishedAt: "2026-12-27T08:15:00Z", category: "family", visibility: "public", praying: 34, topics: ["prayer"],
    title: "My mother is moving in with us",
    body: "She is 91 and leaving the house she was born in. Please pray for patience for all of us, and that she will feel at home and not like a guest.",
    comments: [comment("p1", "sina_faleolo", "2026-12-27T08:50:00Z", "Praying for all of you. Put her own cup on the shelf before she arrives. It helped my grandmother.")],
  },
  {
    id: "waiting-for-results", kind: "prayer", author: null, publishedAt: "2026-12-27T06:40:00Z", category: "health", visibility: "community", praying: 52, topics: ["prayer"],
    title: "Waiting for test results",
    body: "I should hear by Thursday. Please pray for peace while I wait, and for wisdom for the doctors.",
    comments: [comment("p2", "ana_beltran", "2026-12-27T07:10:00Z", "Waiting is its own kind of hard. Praying for you today, and on Thursday.")],
  },
  {
    id: "leading-a-team", kind: "prayer", author: "elira_marku", publishedAt: "2026-12-26T12:00:00Z", category: "work", visibility: "public", praying: 21, topics: ["prayer"],
    title: "First week leading my team",
    body: "I start leading a small team on Tuesday and I'm nervous. Please pray that I listen more than I talk.",
    comments: [comment("p3", "grace_kim", "2026-12-26T13:15:00Z", "Praying that you'll be the kind of leader people tell the truth to.")],
  },
  {
    id: "dry-season", kind: "prayer", author: "jonas_lindqvist", publishedAt: "2026-12-25T21:30:00Z", category: "growth", visibility: "public", praying: 47, topics: ["prayer", "discipleship"],
    title: "Reading, but not hearing much",
    body: "I still open my Bible each morning, but it has felt dry for a couple of months. Pray that I keep showing up, and that I'll recognize God's voice when it comes.",
    comments: [],
  },
  {
    id: "pantry-home", kind: "prayer", author: "mateus_ribeiro", publishedAt: "2026-12-24T11:00:00Z", category: "church", visibility: "public", praying: 63, topics: ["prayer", "missions"],
    title: "A new home for the food pantry",
    body: "Our lease ends in March. We're looking for a building with a kitchen, in the same neighborhood, that we can afford. Please pray for the right door and for unity among the four churches.",
    comments: [comment("p4", "daniel_mensah", "2026-12-24T12:00:00Z", "Our youth group is praying for this on Thursday.")],
  },
  {
    id: "an-old-habit", kind: "prayer", author: null, publishedAt: "2026-12-23T23:45:00Z", category: "struggles", visibility: "community", praying: 71, topics: ["prayer"],
    title: "Letting go of an old habit",
    body: "I've told one friend at church, which was a big step. Please pray that I'm honest with him this week, including on the bad days.",
    comments: [comment("p5", "lukas_brandt", "2026-12-24T07:30:00Z", "Telling someone took real courage. Praying.")],
  },
  {
    id: "my-brother-and-me", kind: "prayer", author: "daniel_mensah", publishedAt: "2026-12-22T17:20:00Z", category: "relationships", visibility: "public", praying: 39, topics: ["prayer"],
    title: "My brother and I are talking again",
    body: "We're meeting for the first time in two years. Pray for soft hearts and for slow answers.",
    comments: [],
  },
  {
    id: "teachers-and-students", kind: "prayer", author: "samuel_tesfaye", publishedAt: "2026-12-20T09:00:00Z", category: "general", visibility: "public", praying: 28, topics: ["prayer", "discipleship"],
    title: "For everyone starting something new",
    body: "Twelve of my students are moving to new cities this month. Please pray that each of them finds a church, and a friend, in the first few weeks.",
    comments: [],
  },
];
