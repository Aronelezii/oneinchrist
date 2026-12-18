import { scripture } from "@/lib/content/scripture";
import type { Article } from "@/lib/content/types";
import { list, p, quote } from "../blocks";

export const councilOfNicaea: Article = {
  kind: "article",
  language: "en",
  status: "demo",
  slug: "what-happened-at-the-council-of-nicaea",
  title: "What Happened at the Council of Nicaea?",
  subtitle: "The question of 325, and some things the council did not do",
  description: "In 325, bishops met to answer one question: who is Jesus? Here is what they decided, and two myths to leave behind.",
  cover: { photo: "churchBuilding" },
  author: "daniel-hart",
  categories: ["church-history", "christian-theology"],
  publishedAt: "2026-11-29",
  popularRank: 6,
  introduction: [
    p("In the early summer of 325, bishops from across the Roman world gathered in Nicaea, a town in the north-west of what is now Turkey. Some of them had lived through years when Christians were imprisoned and killed for their faith. Now an emperor had invited them to meet."),
    p("They had come because the churches of the East were divided over one question: who exactly is Jesus?"),
  ],
  sections: [
    {
      id: "the-dispute",
      heading: "The dispute",
      blocks: [
        p("The argument began in Alexandria, in Egypt. A priest called Arius taught that the Son of God was the first and greatest of God’s creatures, but still a creature. There was once, he said, when the Son was not. His bishop, Alexander, disagreed, and the quarrel spread."),
        p("Both sides quoted Scripture. The question was what Scripture as a whole teaches. If the Son is a creature, however exalted, then Christians who worship Him are worshipping something God made. And if Jesus is not truly God, has God Himself come to save us?"),
        quote("COL.1.15-17"),
      ],
    },
    {
      id: "the-council",
      heading: "The council",
      blocks: [
        p("The Emperor Constantine called the meeting and opened it. Tradition gives the number of bishops as 318, and historians usually estimate somewhere between 250 and 320. Most came from the Greek-speaking East. The bishop of Rome sent representatives."),
        p("Among those present was a young deacon, Athanasius, who had come with Alexander. He would spend much of his life defending what the council decided."),
        p("The bishops wrote a statement of faith. It confessed that the Son is true God from true God, begotten and not made, and of one being with the Father. The Greek word for the last phrase, homoousios, was chosen because it left no room for Arius’ view."),
      ],
    },
    {
      id: "what-it-did-not-do",
      heading: "Two things it did not do",
      blocks: [
        p("Popular books and films have attached several stories to Nicaea. Two are worth correcting."),
        list(
          "It did not choose the books of the Bible. No surviving record of the council shows that it decided this. The list of New Testament books became settled gradually, through long use in the churches.",
          "It did not invent the idea that Jesus is divine. Christians were praying to Jesus as Lord and confessing Him as God long before 325, as the New Testament itself shows ([[PHP.2.9-11]], [[TIT.2.13]]).",
        ),
        p("The council did deal with other matters, including the date on which churches would celebrate Easter."),
      ],
    },
    {
      id: "afterwards",
      heading: "What came afterwards",
      blocks: [
        p("Nicaea did not end the argument. For decades the balance shifted back and forth, often with the opinions of whoever was emperor. Athanasius was sent into exile five times."),
        p("In 381 a second council, in Constantinople, reaffirmed the faith of Nicaea. The creed that many churches say today under the name Nicene Creed is the longer form associated with that council."),
      ],
    },
    {
      id: "why-it-still-matters",
      heading: "Why it still matters",
      blocks: [
        p("Behind the technical vocabulary lies something simple. When we look at Jesus, are we looking at God? Nicaea answered yes. Jesus had said as much to Philip: whoever has seen Him has seen the Father ([[JHN.14.9]])."),
        p("The creed is not Scripture, and Christians test it by Scripture. But it is a gift to say the same words about Jesus that believers have said for so many centuries and in so many languages."),
      ],
    },
  ],
  relatedPassages: [scripture("JHN.1.1-18"), scripture("HEB.1.1-4"), scripture("JHN.10.30")],
};
