import { scripture } from "@/lib/content/scripture";
import type { Article } from "@/lib/content/types";
import { list, p, quote } from "../blocks";

export const workingThroughConflict: Article = {
  kind: "article",
  language: "en",
  status: "demo",
  slug: "working-through-conflict",
  title: "Working Through Conflict as Christians",
  subtitle: "What the New Testament says about hard conversations",
  description: "Conflict is normal, even in a healthy church. Scripture offers a patient path through it, and some limits that keep people safe.",
  cover: { photo: "mission" },
  author: "elena-marsh",
  categories: ["relationships", "christian-living"],
  publishedAt: "2026-11-17",
  introduction: [
    p("The early church was not free of disagreement. Paul and Barnabas argued so sharply that they parted company ([[ACT.15.39]]). Two women who had worked hard beside Paul, Euodia and Syntyche, needed help to agree ([[PHP.4.2-3]]). If you are in a conflict with another Christian, you are not the first."),
    p("The New Testament does not promise life without friction. It shows us how to walk through it."),
  ],
  sections: [
    {
      id: "start-with-yourself",
      heading: "Start with yourself",
      blocks: [
        p("Jesus tells a comic story about a man with a beam in his eye offering to take a speck out of someone else’s ([[MAT.7.3-5]]). He does not say that the speck is imaginary. He says to deal with the beam first, so that you can see clearly."),
        p("Before you speak, it helps to ask what you contributed, what you are afraid of, and whether you want to win or to be reconciled."),
      ],
    },
    {
      id: "go-directly",
      heading: "Go to the person",
      blocks: [
        p("When a fellow believer has wronged you, Jesus’ instruction is direct:"),
        quote("MAT.18.15"),
        p("Most of us prefer to tell three other people first. Going privately protects the other person’s dignity and gives them the chance to explain. The purpose is stated plainly: to gain your brother or sister, not to win the case."),
        p("If that fails, Jesus widens the circle slowly, to one or two others and then to the church ([[MAT.18.16-17]]). Each step is another opportunity to make peace."),
      ],
    },
    {
      id: "how-to-speak",
      heading: "How to speak",
      blocks: [
        p("The letters are full of advice about words. Some of it fits on a card in your pocket:"),
        list(
          "Listen first. Be quick to hear, slow to speak and slow to anger ([[JAS.1.19]]).",
          "Tell the truth, and do it in love ([[EPH.4.15]]).",
          "Answer gently. A gentle answer turns away wrath ([[PRO.15.1]]).",
          "Do not let it fester. Do not let the sun go down on your anger ([[EPH.4.26]]).",
        ),
      ],
    },
    {
      id: "when-not-to",
      heading: "When not to handle it privately",
      blocks: [
        p("These instructions are for wrongs between believers who can speak freely. They are not a reason to face an abuser alone, and they must never be used to keep abuse quiet."),
        p("If someone is in danger or a crime may have been committed, contact the police or your local protection services, and get to a safe place. The authorities have a God-given role in restraining evil ([[ROM.13.3-4]]), and the church has a duty to protect those who are vulnerable."),
      ],
    },
    {
      id: "when-peace-does-not-come",
      heading: "When peace does not come",
      blocks: [
        p("Sometimes you do what you can and the other person will not meet you. Paul is realistic about this. Live at peace with everyone, he says, as far as it depends on you:"),
        quote("ROM.12.18"),
        p("That sentence sets you free. You are responsible for your side of the road. You can forgive, keep the door open and leave the rest with God. Some stories end better than we expect. Years after their quarrel over him, Paul asked for Mark to come, because he was useful to him ([[2TI.4.11]])."),
      ],
    },
  ],
  relatedPassages: [scripture("MAT.5.23-24"), scripture("COL.3.12-14"), scripture("PSA.133")],
};
