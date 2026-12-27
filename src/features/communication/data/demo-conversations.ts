import { currentMemberId as me } from "@/features/community/data/demo-members";
import type { DirectConversation } from "../types/communication";
import { buildMessages, type Line } from "./build";

/* DEMONSTRATION DATA. Invented conversations between invented people. */

const direct = (id: string, lines: readonly Line[], state: Partial<DirectConversation> = {}): DirectConversation => ({
  id, kind: "direct", unread: 0, pinned: false, archived: false, removed: false, notify: "all", ...state, messages: buildMessages(id, lines),
});

export const demoConversations: DirectConversation[] = [
  direct("miriam_okafor", [
    ["miriam_okafor", "2026-12-24T16:20", "Merry Christmas Eve from a very loud kitchen in Lagos!"],
    [me, "2026-12-24T16:42", "Merry Christmas Eve! I can almost hear it from here."],
    ["miriam_okafor", "2026-12-24T16:44", "The choir rehearsed until nine last night. Forty-one people, one working microphone.", { reactions: { "😂": [me] } }],
    [me, "2026-12-26T09:10", "How did the service go? I thought about you all yesterday."],
    ["miriam_okafor", "2026-12-26T10:02", "The microphone gave up in the second song. So everyone just sang louder. It was the best part of the whole morning."],
    ["miriam_okafor", "2026-12-26T10:03", "Here's the children's row, right before they forgot the words.", { attachment: { kind: "photo", photo: "singing" }, reactions: { "❤️": [me] } }],
    [me, "2026-12-26T10:15", "That made my day. Please tell them someone in Albania is cheering for them."],
    ["miriam_okafor", "2026-12-27T11:38", "I told them! Now they want to know if you have snow."],
    ["miriam_okafor", "2026-12-27T11:39", "Also: would you pray for my voice this week? Two services left and it's nearly gone."],
  ], { unread: 2, pinned: true }),
  direct("lukas_brandt", [
    ["lukas_brandt", "2026-12-25T18:30", "Can I ask you something that might be a silly question?"],
    [me, "2026-12-25T18:34", "Those are my favorite kind."],
    ["lukas_brandt", "2026-12-25T18:41", "When I pray, I mostly run out of things to say after two minutes. Does that get better, or am I doing it wrong?"],
    [me, "2026-12-25T18:50", "I don't think you're doing it wrong. Two honest minutes is a real prayer."],
    [me, "2026-12-25T18:51", "What helped me was reading a psalm slowly first and then answering it, like a letter. Psalm 23 is a kind place to start."],
    ["lukas_brandt", "2026-12-25T19:05", "Answering it like a letter. I like that a lot.", { replyTo: 4, reactions: { "🙏": [me] } }],
    ["lukas_brandt", "2026-12-27T08:12", "Tried it three mornings in a row now. This morning it was eleven minutes and I was almost late for work."],
  ], { unread: 1 }),
  direct("grace_kim", [
    ["grace_kim", "2026-12-23T22:10", "I finished my prayer journal for the year tonight. 214 entries."],
    [me, "2026-12-23T22:25", "214! Do you ever read back through them?"],
    ["grace_kim", "2026-12-23T22:31", "Every December. Some answers I didn't notice until I read the question again."],
    ["grace_kim", "2026-12-23T22:32", "This is the page I started with. The handwriting was better in January.", { attachment: { kind: "photo", photo: "journal" } }],
    [me, "2026-12-26T20:05", "I bought a notebook because of you, by the way."],
    ["grace_kim", "2026-12-26T20:11", "Then you're already further than I was in my first year. Write the date on everything!", { reactions: { "😊": [me] } }],
  ]),
  direct("daniel_mensah", [
    ["daniel_mensah", "2026-12-22T17:00", "Thank you for accepting! I saw your comment on the football post. You're welcome on Thursdays, even over video, as a very remote goalkeeper."],
    [me, "2026-12-22T17:20", "I accept, on the condition that no one expects me to save anything."],
    ["daniel_mensah", "2026-12-22T17:22", "That's exactly the standard we play at.", { reactions: { "😂": [me] } }],
    ["daniel_mensah", "2026-12-26T13:40", "Here's the plan for the January youth evenings. Would you read it and tell me what's missing?", { attachment: { kind: "file", name: "January youth evenings.pdf", bytes: 184_320 } }],
    [me, "2026-12-26T19:15", "Read it. I'd leave more time for talking after the meal. That's when the real questions come."],
  ]),
  direct("samuel_tesfaye", [
    ["samuel_tesfaye", "2026-12-18T07:30", "Good morning, Elira. We begin the Gospel of John in January. Would you like the reading plan?"],
    [me, "2026-12-18T07:55", "Yes please! I've never read it from beginning to end."],
    ["samuel_tesfaye", "2026-12-18T08:01", "Then you have something good ahead of you. Three chapters a week, and one question to carry through the day."],
    ["samuel_tesfaye", "2026-12-18T08:02", "It's written for my class, so forgive the Amharic in the margins.", { attachment: { kind: "file", name: "John in seven weeks.pdf", bytes: 96_256 } }],
    [me, "2026-12-18T08:10", "Thank you. I'll treat the margins as decoration."],
  ], { notify: "none" }),
  direct("jonas_lindqvist", [
    ["jonas_lindqvist", "2026-11-29T15:12", "The bench for the church porch is done. Took longer than the porch."],
    [me, "2026-11-29T15:40", "It's beautiful. Is that birch?"],
    ["jonas_lindqvist", "2026-11-29T15:58", "Birch, and one plank of apple from my grandfather's tree. Nobody will notice. I will."],
  ], { archived: true }),
];
