import type { Testimony } from "../types/community";
import { comment } from "./demo-posts";

/** DEMONSTRATION DATA. Invented stories, never to be shown as real or verified ones. */
export const demoTestimonies: Testimony[] = [
  {
    id: "an-empty-seat-on-the-bus", kind: "testimony", author: "lukas_brandt", publishedAt: "2026-12-24T18:00:00Z", category: "comingToChrist", featured: true, topics: ["discipleship", "christianLiving"],
    title: "An empty seat on the bus", image: { photo: "reader" },
    body: "I had never planned to go to church. I got on the wrong bus after work, sat down next to an older man, and asked him where we were heading. He laughed and said, \"I'm going to a Bible study. The bus is going to the harbor.\"\n\nWe talked for six stops. He didn't try to convince me of anything. He asked about my work and my father, who had died that spring, and he listened to the answers. When he stood up he wrote an address on the back of a receipt.\n\nIt took me three weeks to go. I sat at the back. They were reading about a son who had run out of money and excuses, and about a father who ran to meet him. I had heard the story as a child, but I had never noticed that the father was already looking down the road.\n\nI didn't have a dramatic moment. I went back the next week, and the one after. Some time that winter I realized I had been praying for days without deciding to begin. I was baptized in June. The man from the bus held my towel.\n\nI still have the receipt. It is for bread and two lemons.",
    reactions: { like: 148, encourage: 92, love: 231 },
    comments: [
      comment("t1", "samuel_tesfaye", "2026-12-24T18:50:00Z", "\"The father was already looking down the road.\" I'll be thinking about this all week."),
      comment("t2", "sina_faleolo", "2026-12-24T20:15:00Z", "Thank God for wrong buses.", [comment("t3", "lukas_brandt", "2026-12-24T20:30:00Z", "Every day.")]),
      comment("t4", "elira_marku", "2026-12-25T08:10:00Z", "He held your towel. That's the whole church in one sentence."),
    ],
  },
  {
    id: "the-notebook", kind: "testimony", author: "grace_kim", publishedAt: "2026-12-20T23:30:00Z", category: "prayerAnswered", featured: true, topics: ["prayer"],
    title: "What I found in my prayer notebook", image: { photo: "journal" },
    body: "I started writing my prayers down because I kept falling asleep. That's the honest reason.\n\nThis month I read the first notebook again. On nearly every page there was something I had begged for and then forgotten: a friend's visa, my brother calling home, courage for one conversation. Next to some I had drawn a small line, which meant answered.\n\nThere are pages without a line. My grandmother is on one of them. I sat with that page for a long time. What I found beneath it, in my own handwriting, was: \"You stayed with me tonight.\"\n\nI used to think the lines were the point. Now I think the pages are.",
    reactions: { like: 87, encourage: 64, love: 156 },
    comments: [
      comment("t5", "claire_dubois", "2026-12-21T07:20:00Z", "I have a shelf of these. Yours has made me want to open the oldest one."),
      comment("t6", "priya_thomas", "2026-12-21T09:00:00Z", "Thank you for including the page without a line."),
    ],
  },
  {
    id: "four-churches-one-kitchen", kind: "testimony", author: "mateus_ribeiro", publishedAt: "2026-12-17T15:00:00Z", category: "faithfulness", featured: true, topics: ["missions", "fellowship"],
    title: "Four churches, one kitchen", image: { photo: "volunteers" },
    body: "Our churches had shared a street for forty years and never a meal. Then the flood came, and only one of our buildings had a dry kitchen.\n\nFor nine days we cooked together because there was no other way. By the fourth day we had stopped asking who belonged where. On the ninth, someone asked what we would do on Monday, and nobody wanted to say \"go home\".\n\nThat was three years ago. The pantry now opens twice a week. We still disagree about plenty of things. But I have watched God keep providing, usually an hour before we needed it, and usually through the church I would have thought of last.",
    reactions: { like: 119, encourage: 88, love: 97 },
    comments: [
      comment("t7", "ana_beltran", "2026-12-17T16:10:00Z", "Usually an hour before we needed it. Yes. Exactly that."),
      comment("t8", "claire_dubois", "2026-12-17T18:00:00Z", "How did you decide who leads?", [comment("t9", "mateus_ribeiro", "2026-12-17T18:25:00Z", "Whoever holds the ladle.")]),
      comment("t10", "daniel_mensah", "2026-12-18T07:45:00Z", "Showing this to our pastors' group on Tuesday."),
      comment("t11", "jonas_lindqvist", "2026-12-18T11:00:00Z", "This is what I hope unity looks like."),
    ],
  },
  {
    id: "learning-to-ask-for-help", kind: "testimony", author: "elira_marku", publishedAt: "2026-12-15T17:00:00Z", category: "faithAndTrust", topics: ["christianLiving", "fellowship"],
    title: "Learning to ask for help",
    body: "I was good at being the person who helps. When I lost my job in September I told no one at church for six weeks. I kept making the coffee and kept saying I was fine.\n\nOne Sunday a woman I barely knew asked how I was, and then didn't walk away after I answered. I cried into a stack of paper cups.\n\nNothing was solved that day. But that week I had four phone calls, a bag of groceries and somebody to pray with. I had trusted God in my head. I think he was teaching me to trust him through other people's hands.\n\nI have a new job now. I also have the woman's number, and I use it.",
    reactions: { like: 44, encourage: 58, love: 71 },
    comments: [
      comment("t12", "miriam_okafor", "2026-12-15T18:30:00Z", "The helpers are often the last to ask. Thank you for telling this."),
      comment("t13", "lukas_brandt", "2026-12-16T07:00:00Z", "I needed to read this today."),
    ],
  },
  {
    id: "a-slower-kind-of-healing", kind: "testimony", author: "ana_beltran", publishedAt: "2026-12-11T12:00:00Z", category: "healingAndHope", topics: ["prayer", "christianLiving"],
    title: "A slower kind of healing", image: { photo: "foldedHands" },
    body: "I'm a nurse, so I know what a hard year looks like from the other side of the bed. This time it was mine.\n\nI had good doctors, and I thank God for every one of them. I also had a long recovery that no one could hurry. I prayed to be well by Easter. By Easter I could walk to the corner.\n\nWhat changed first wasn't my body. It was that I stopped treating each day as something to get through. Friends read the Psalms to me when I was too tired to hold the book. I learned the names of my neighbor's birds.\n\nI'm back at work part time. I'm not who I was before, and I've stopped asking to be.",
    reactions: { like: 63, encourage: 94, love: 118 },
    comments: [comment("t14", "grace_kim", "2026-12-11T13:20:00Z", "\"By Easter I could walk to the corner.\" Thank you for telling it at its real speed.")],
  },
  {
    id: "the-workshop", kind: "testimony", author: "jonas_lindqvist", publishedAt: "2026-12-06T09:00:00Z", category: "lifeTransformation", topics: ["christianLiving"],
    title: "What anger built, and what it didn't",
    body: "I was known for my temper. I called it having high standards. Two apprentices left my workshop in one year, and my son stopped coming by.\n\nA friend from church said to me, kindly, \"You're gentle with wood.\" I didn't sleep that night.\n\nChange was dull work. I apologized badly, then a little better. I read the Gospels and saw how often Jesus stopped for people who were in the way. I began each morning by asking to notice who was in mine.\n\nMy son works with me on Fridays now. He is left-handed and does everything differently from me. I've bought him his own bench.",
    reactions: { like: 77, encourage: 69, love: 102 },
    comments: [comment("t15", "daniel_mensah", "2026-12-06T10:30:00Z", "\"You're gentle with wood.\" We all need a friend that honest.")],
  },
  {
    id: "exam-season", kind: "testimony", author: "priya_thomas", publishedAt: "2026-11-28T08:00:00Z", category: "overcomingChallenges", topics: ["christianLiving", "prayer"],
    title: "The exam I failed twice",
    body: "I had built my whole idea of God's plan around passing one exam. When I failed it the second time, I was less upset about the exam than about him.\n\nI told him so. I was surprised by how much room there was for that. The Psalms are full of people saying worse.\n\nI took a job I thought was beneath me, met the kindest colleagues I've ever had, and started playing the violin again because my evenings were free. I passed the exam eventually, on the fourth try. By then it had become the right size.",
    reactions: { like: 52, encourage: 61, love: 39 },
    comments: [],
  },
];
