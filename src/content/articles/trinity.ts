import { scripture } from "@/lib/content/scripture";
import type { Article } from "@/lib/content/types";
import { list, p, quote } from "../blocks";

export const trinity: Article = {
  kind: "article",
  language: "en",
  status: "demo",
  slug: "what-christians-mean-by-the-trinity",
  title: "What Christians Mean by the Trinity",
  subtitle: "One God, three persons, and why it matters for prayer",
  description: "The word is not in the Bible, yet Christians have confessed it for centuries. Here is what it says, and where it comes from.",
  cover: { photo: "reader" },
  author: "daniel-hart",
  categories: ["christian-theology", "bible-questions"],
  publishedAt: "2026-12-06",
  popularRank: 4,
  introduction: [
    p("Christians say that there is one God, and that this one God is Father, Son and Holy Spirit. It can sound like a riddle or a mistake in arithmetic. It is neither. It is an attempt to be faithful to everything the Bible says about God at once."),
  ],
  sections: [
    {
      id: "the-statement",
      heading: "What the doctrine says",
      blocks: [
        p("The doctrine can be put in three short statements:"),
        list(
          "There is only one God.",
          "The Father is God, the Son is God and the Holy Spirit is God.",
          "The Father, the Son and the Spirit are distinct from one another.",
        ),
        p("Christian teachers have used the words being and person to hold these together. God is one in being and three in person. That is not a contradiction, because He is not said to be one and three in the same way."),
      ],
    },
    {
      id: "where-it-comes-from",
      heading: "Where it comes from",
      blocks: [
        p("The word Trinity does not appear in the Bible. Christians began using it later as a summary of what they found there. The starting point is Israel’s confession that the Lord is one ([[DEU.6.4]]), which Jesus Himself affirmed ([[MRK.12.29]])."),
        p("The New Testament keeps that confession and says more. John opens his Gospel by speaking of the Word, who was with God and was God, and who became flesh ([[JHN.1.14]]):"),
        quote("JHN.1.1-3"),
        p("Thomas calls the risen Jesus his Lord and his God ([[JHN.20.28]]). Peter treats lying to the Holy Spirit as lying to God ([[ACT.5.3-4]]). And Jesus tells His disciples to baptise in one name, the name of the Father and of the Son and of the Holy Spirit:"),
        quote("MAT.28.19"),
        p("At Jesus’ baptism all three are present together: the Son comes up from the water, the Spirit descends and the Father speaks ([[MAT.3.16-17]])."),
      ],
    },
    {
      id: "what-it-does-not-say",
      heading: "What it does not say",
      blocks: [
        p("Several simple explanations are easy to remember but lead somewhere else."),
        list(
          "It does not mean three gods who cooperate closely.",
          "It does not mean one person who plays three roles, as one man may be a father, a son and a husband. At the baptism, the Father speaks to the Son.",
          "It does not mean that the Son or the Spirit is a lesser being whom the Father made.",
        ),
        p("Pictures such as water, ice and steam usually slip into one of these. It is often better to set the pictures aside and stay with the biblical scenes themselves. We should expect the God who made everything to be greater than our comparisons."),
      ],
    },
    {
      id: "why-it-matters",
      heading: "Why it matters",
      blocks: [
        p("The Trinity is not a puzzle kept for scholars. It shapes the good news. The Father sends the Son, the Son gives Himself, and the Spirit pours God’s love into our hearts ([[ROM.5.5]])."),
        p("It shapes prayer as well. Through Christ we have access in one Spirit to the Father ([[EPH.2.18]]). And it tells us something about love. If God is Father, Son and Spirit, then love did not begin when the world was made. Jesus speaks of the Father loving Him before the foundation of the world ([[JHN.17.24]])."),
        p("Paul ends one of his letters with a blessing that holds it all in a single sentence. You may have heard it at the end of a service:"),
        quote("2CO.13.14"),
      ],
    },
  ],
  relatedPassages: [scripture("JHN.14.16-17"), scripture("1PE.1.2"), scripture("EPH.1.3-14")],
};
