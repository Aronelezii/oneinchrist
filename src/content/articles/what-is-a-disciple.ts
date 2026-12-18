import { scripture } from "@/lib/content/scripture";
import type { Article } from "@/lib/content/types";
import { list, p, quote } from "../blocks";

export const whatIsADisciple: Article = {
  kind: "article",
  language: "en",
  status: "demo",
  slug: "what-is-a-disciple",
  title: "What Is a Disciple?",
  subtitle: "Following Jesus as an apprentice, not an admirer",
  description: "Jesus did not say “agree with Me”. He said “follow Me”. What that meant then, and what it looks like now.",
  cover: { photo: "group" },
  author: "elena-marsh",
  categories: ["discipleship", "christian-living"],
  publishedAt: "2026-11-24",
  popularRank: 5,
  introduction: [
    p("The word Christian appears only three times in the New Testament. The word disciple appears well over two hundred times. In fact, Luke tells us that it was the disciples who were first called Christians, in Antioch ([[ACT.11.26]])."),
    p("So what is a disciple? The word means a learner. But it is closer to an apprentice in a workshop than to a student in a lecture hall."),
  ],
  sections: [
    {
      id: "with-him",
      heading: "Being with Jesus",
      blocks: [
        p("When Jesus appointed the twelve, Mark gives the reasons in a careful order. The first is simply that they would be with Him. Only then does He send them out:"),
        quote("MRK.3.14"),
        p("They learnt by sharing His meals, His journeys and His interruptions. They watched how He treated people nobody else noticed. They asked clumsy questions and got things wrong. Discipleship still begins here, with time in His presence through prayer, Scripture and the company of His people."),
      ],
    },
    {
      id: "becoming-like-him",
      heading: "Becoming like Him",
      blocks: [
        p("Jesus said that a disciple who is fully trained will be like his teacher ([[LUK.6.40]]). The aim is not to know more facts than other people but to grow into His likeness."),
        p("That is slow work, and it is God’s work before it is ours. Paul tells the Philippians to work out their salvation, because it is God who works in them ([[PHP.2.12-13]]). Our part is real: we practise, we repent, we try again. But we are never left to do it alone."),
      ],
    },
    {
      id: "the-cost",
      heading: "Counting the cost",
      blocks: [
        p("Jesus never hid the price. Anyone who wants to follow Him, He said, must deny himself, take up his cross and follow:"),
        quote("LUK.9.23-24"),
        p("For some Christians that cost is measured in prison or the loss of family. For others it is quieter: an honest tax return, an apology, a career choice that puts people before money. In every case Jesus says that the life we let go of is not lost. It is found."),
      ],
    },
    {
      id: "with-others",
      heading: "Learning with others",
      blocks: [
        p("Jesus did not call followers one at a time and send them home to study. He made them a group. The first believers devoted themselves to teaching, fellowship, the breaking of bread and prayer ([[ACT.2.42]]), and they did it together."),
        p("It is hard to learn patience, forgiveness or generosity alone. A local church will give you plenty of practice in all three."),
      ],
    },
    {
      id: "where-to-start",
      heading: "Where to start this week",
      blocks: [
        list(
          "Read one chapter of a Gospel each day and ask what Jesus is like. Start with [[MRK.1]].",
          "Choose one thing He says, and do it.",
          "Tell one other person what you are trying to learn, and ask them to keep you company.",
          "When you fail, come back. Peter did, and Jesus gave him breakfast and a job ([[JHN.21.12-17]]).",
        ),
        p("Disciples also make disciples ([[MAT.28.19-20]]). You do not have to be an expert first. You only need to be a step ahead of someone, and willing to walk beside them."),
      ],
    },
  ],
  relatedPassages: [scripture("JHN.8.31-32"), scripture("MAT.4.18-22"), scripture("2TI.2.2")],
};
