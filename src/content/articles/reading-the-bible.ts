import { scripture } from "@/lib/content/scripture";
import type { Article } from "@/lib/content/types";
import { list, p, quote } from "../blocks";

export const readingTheBible: Article = {
  kind: "article",
  language: "en",
  status: "demo",
  slug: "how-to-start-reading-the-bible",
  title: "How to Start Reading the Bible",
  subtitle: "Where to begin, what you are holding, and how to keep going",
  description: "The Bible is a library of 66 books. Here is a simple way in, with four questions to ask of any passage.",
  cover: { photo: "bibleDesk" },
  author: "daniel-hart",
  categories: ["biblical-studies", "bible-questions"],
  publishedAt: "2026-12-15",
  featured: true,
  popularRank: 1,
  introduction: [
    p("Many people open the Bible at page one, read with interest through Genesis, and lose heart somewhere in the laws of Leviticus. That is no reason to give up. It usually means that nobody explained what kind of book this is."),
    p("This guide gives you a place to begin, a short map of the whole, and a few habits that help readers of every age."),
  ],
  sections: [
    {
      id: "a-library",
      heading: "You are holding a library",
      blocks: [
        p("The Bible is a collection of 66 books in the Protestant tradition, written over many centuries by many people. It contains history, law, poetry, proverbs, prophecy, letters and the four accounts of Jesus’ life called Gospels. Some church traditions include further books in the Old Testament."),
        p("Different kinds of writing need different kinds of reading. A psalm is a prayer set to poetry, so it speaks in pictures. A letter answers questions that its first readers were asking. Knowing what you are reading saves a great deal of confusion."),
        p("Christians also believe that this library tells one story. Scripture is inspired by God and useful for teaching and training ([[2TI.3.16-17]]), and Jesus Himself said that the Scriptures speak about Him ([[JHN.5.39]])."),
      ],
    },
    {
      id: "where-to-begin",
      heading: "Where to begin",
      blocks: [
        p("Begin with Jesus. One of the Gospels is the best door into the rest of the Bible. Mark is the shortest and moves quickly. John was written with a clear purpose, which he states near the end:"),
        quote("JHN.20.30-31"),
        p("After a Gospel, a path like this one works well:"),
        list(
          "Genesis 1–12, for creation, the fall and the promise to Abraham. Start at [[GEN.1]].",
          "Acts, for the first years of the church. Start at [[ACT.1]].",
          "A short letter, such as Philippians. Start at [[PHP.1]].",
          "The Psalms, one a day alongside everything else. Start at [[PSA.1]].",
        ),
      ],
    },
    {
      id: "four-questions",
      heading: "Four questions for any passage",
      blocks: [
        p("You do not need special training to read carefully. Take a paragraph or a short scene, read it twice, and ask:"),
        list(
          "What does it say? Notice who is speaking, what happens and which words are repeated.",
          "What did it mean to its first readers? Read what comes before and after.",
          "What does it show about God, and about people?",
          "What will I do with it today?",
        ),
        p("The third question keeps us from turning every passage into advice. The fourth keeps us from stopping at information. James warns about hearing the word without doing it ([[JAS.1.22]])."),
      ],
    },
    {
      id: "hard-parts",
      heading: "When you reach a hard part",
      blocks: [
        p("You will meet passages that are confusing or troubling. Write your question down and read on. Clearer passages often shed light on harder ones, and many questions answer themselves as the story unfolds."),
        p("It also helps to read with others. In Acts, an Ethiopian official is reading Isaiah and says plainly that he needs someone to guide him. Philip climbs up and sits beside him ([[ACT.8.30-31]]). A church, a study group or a trusted friend can do the same for you."),
      ],
    },
    {
      id: "keeping-going",
      heading: "Keeping going",
      blocks: [
        p("Small and steady is better than long and rare. Ten minutes a day will take you through a Gospel in a few weeks. If you miss a day, simply continue where you stopped."),
        p("Before you read, ask God for help. The writer of Psalm 119 asks God to open his eyes to the wonderful things in His law ([[PSA.119.18]]). It is a good prayer for the first page, and for every page after it."),
      ],
    },
  ],
  relatedPassages: [scripture("PSA.119.105"), scripture("LUK.24.27"), scripture("HEB.4.12")],
};
