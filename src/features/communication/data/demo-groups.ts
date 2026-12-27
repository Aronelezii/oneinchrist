import { currentMemberId as me } from "@/features/community/data/demo-members";
import type { GroupConversation, GroupInfo } from "../types/communication";
import { buildMessages, type Line } from "./build";

/* DEMONSTRATION DATA. Private group conversations between invented people. */

type Setup = GroupInfo & Pick<GroupConversation, "owner" | "members"> & Partial<GroupConversation>;

const group = (id: string, setup: Setup, lines: readonly Line[]): GroupConversation => ({
  id, kind: "group", unread: 0, pinned: false, archived: false, removed: false, notify: "all", ...setup, messages: buildMessages(id, lines),
});

export const demoGroups: GroupConversation[] = [
  group("bible-study", {
    name: "Bible Study Community", image: { photo: "studyTable" }, owner: "samuel_tesfaye", unread: 3, pinned: true,
    description: "We read one book together, a few chapters a week, and bring our questions on Sunday.",
    members: ["samuel_tesfaye", me, "claire_dubois", "jonas_lindqvist", "priya_thomas", "lukas_brandt"],
  }, [
    ["samuel_tesfaye", "2026-12-26T17:00", "Friends, we finish Ruth tomorrow. Read chapter 4 slowly. Who gets something they didn't ask for?"],
    ["claire_dubois", "2026-12-26T17:35", "Naomi, I think. She came home saying she was empty, and the last scene puts a child in her arms."],
    [me, "2026-12-26T17:50", "I hadn't noticed that the women of the town are the ones who say it out loud.", { reactions: { "👍": ["claire_dubois", "samuel_tesfaye"] } }],
    ["lukas_brandt", "2026-12-26T18:22", "Why does he take off his sandal? I read that part three times."],
    ["samuel_tesfaye", "2026-12-26T18:40", "It was how a deal was confirmed, a bit like signing. The writer explains it because even the first readers were unsure!", { replyTo: 3, reactions: { "🙌": ["lukas_brandt"] } }],
    ["jonas_lindqvist", "2026-12-27T09:20", "Boaz sits down at the gate and settles it the same morning. I respect that."],
    ["priya_thomas", "2026-12-27T10:45", "Can we stay in this book one more week? I feel like we only just met them."],
    ["samuel_tesfaye", "2026-12-27T11:05", "One more week, then John. Bring one sentence you want to keep."],
  ]),
  group("prayer-and-encouragement", {
    name: "Prayer & Encouragement", image: { photo: "foldedHands" }, owner: "grace_kim", unread: 1,
    description: "Short requests, honest updates, and someone awake in almost every time zone.",
    members: ["grace_kim", me, "miriam_okafor", "claire_dubois", "sina_faleolo", "ana_beltran"],
  }, [
    ["ana_beltran", "2026-12-26T06:10", "Night shift just ended. Please pray for the family in room 12. I can't say more than that."],
    ["grace_kim", "2026-12-26T06:14", "Praying now.", { reactions: { "🙏": [me, "miriam_okafor", "claire_dubois"] } }],
    ["claire_dubois", "2026-12-26T07:02", "And for you, Ana. Sleep well."],
    [me, "2026-12-26T08:30", "Praying for them, and for you."],
    ["sina_faleolo", "2026-12-27T04:50", "Good morning from Samoa, where it's already hot. What can we carry for each other today?"],
  ]),
  group("young-christians", {
    name: "Young Christians", image: { photo: "bench" }, owner: "daniel_mensah",
    description: "Faith, friends and the questions that show up at midnight.",
    members: ["daniel_mensah", me, "lukas_brandt", "priya_thomas"],
  }, [
    ["daniel_mensah", "2026-12-25T10:00", "Question for the holidays: what's one thing you want to do less of next year?"],
    ["priya_thomas", "2026-12-25T10:26", "Saying \"I'll pray for you\" and then forgetting. I started doing it right there in the chat instead."],
    ["lukas_brandt", "2026-12-25T11:15", "Pretending I've read the chapter.", { reactions: { "😂": ["daniel_mensah", "priya_thomas", me] } }],
    [me, "2026-12-25T11:40", "Scrolling before I'm properly awake."],
  ]),
  group("worship-and-fellowship", {
    name: "Worship & Fellowship", image: { photo: "singing" }, owner: "miriam_okafor", notify: "mentions",
    description: "Songs we love, songs we're learning, and recordings nobody needs to be embarrassed about.",
    members: ["miriam_okafor", me, "priya_thomas", "mateus_ribeiro", "sina_faleolo"],
  }, [
    ["priya_thomas", "2026-12-23T19:00", "Working on a violin part for a very old hymn. Slower than you expect, and then slower than that."],
    ["mateus_ribeiro", "2026-12-23T19:31", "Send it when it's ready. Or before."],
    ["miriam_okafor", "2026-12-23T20:08", "Before is better. That's a choir rule.", { reactions: { "❤️": ["priya_thomas", me] } }],
  ]),
  group("global-missions", {
    name: "Global Missions Community", image: { photo: "volunteers" }, owner: "mateus_ribeiro", invitedBy: "mateus_ribeiro",
    description: "For people serving somewhere, planning to, or praying for those who do.",
    members: ["mateus_ribeiro", "ana_beltran", "samuel_tesfaye", "daniel_mensah"],
  }, [
    ["mateus_ribeiro", "2026-12-27T08:00", { event: "created" }],
  ]),
  group("christian-students", {
    name: "Christian Students", image: { photo: "reader" }, owner: "priya_thomas", archived: true,
    description: "Study breaks, exam prayers and a shared list of places with good light.",
    members: ["priya_thomas", me, "lukas_brandt", "daniel_mensah"],
  }, [
    ["priya_thomas", "2026-12-10T12:00", "Last exam tomorrow. If you're awake at six, think of me."],
    [me, "2026-12-10T12:20", "Alarm set."],
    ["priya_thomas", "2026-12-11T15:45", "It's over! Thank you. I'm going to sleep for a week.", { reactions: { "🙌": [me, "lukas_brandt"] } }],
  ]),
  group("faith-and-daily-life", {
    name: "Faith & Daily Life", image: { photo: "morningBible" }, owner: me,
    description: "Small ways to follow Jesus on an ordinary Tuesday: at work, at the sink, on the bus.",
    members: [me, "grace_kim", "jonas_lindqvist", "sina_faleolo", "miriam_okafor"],
  }, [
    [me, "2026-12-19T09:00", { event: "created" }],
    [me, "2026-12-19T09:02", "I started this for the ordinary days. Where did you notice something good this week?"],
    ["jonas_lindqvist", "2026-12-19T12:40", "A customer paid me in jam. Better than the invoice."],
    ["sina_faleolo", "2026-12-21T02:15", "My youngest prayed for the neighbor's dog by name. We didn't know its name. He did."],
    ["grace_kim", "2026-12-21T06:30", "I'm writing that one down.", { replyTo: 3, reactions: { "😊": [me, "sina_faleolo"] } }],
  ]),
];
