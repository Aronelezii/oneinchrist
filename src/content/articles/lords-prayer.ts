import { scripture } from "@/lib/content/scripture";
import type { Article } from "@/lib/content/types";
import { p, quote } from "../blocks";

export const lordsPrayer: Article = {
  kind: "article",
  language: "en",
  status: "demo",
  slug: "the-lords-prayer-line-by-line",
  title: "The Lord’s Prayer, Line by Line",
  subtitle: "What Jesus taught His friends to ask for, and in what order",
  description: "It takes less than a minute to say and a lifetime to learn. A walk through the prayer Jesus gave His disciples.",
  cover: { photo: "churches" },
  author: "miriam-vale",
  categories: ["prayer", "biblical-studies"],
  publishedAt: "2026-12-09",
  popularRank: 3,
  introduction: [
    p("One day, when Jesus had finished praying, a disciple asked Him to teach them to pray ([[LUK.11.1]]). The answer is the best-known prayer in the world. Luke records a shorter form ([[LUK.11.2-4]]) and Matthew a longer one, in the Sermon on the Mount:"),
    quote("MAT.6.9-13"),
    p("Just before it, Jesus warns against praying to be seen, and against piling up empty words ([[MAT.6.5-8]]). Then He gives a prayer short enough for a child to learn."),
  ],
  sections: [
    {
      id: "our-father",
      heading: "Our Father",
      blocks: [
        p("The prayer begins with a relationship. Jesus invites His followers to speak to God as children speak to a father who loves them. For some people that word is painful. Jesus does not ask us to imagine God as a larger version of the fathers we have known. He shows us, in Himself, what the Father is like."),
        p("The first word matters too. It is our Father, not only mine. Even when we pray alone, we pray as part of a family."),
      ],
    },
    {
      id: "your-name-kingdom-will",
      heading: "Your name, Your Kingdom, Your will",
      blocks: [
        p("Before we ask for anything for ourselves, we ask for three things for God: that His name would be kept holy, that His Kingdom would come and that His will would be done here as it is in heaven."),
        p("This order is not a way to flatter God before we get to our requests. It lifts our eyes. Our own needs look different once we have remembered whose world this is. Jesus prayed the third request Himself in Gethsemane, when it cost Him everything ([[MAT.26.42]])."),
      ],
    },
    {
      id: "daily-bread",
      heading: "Our daily bread",
      blocks: [
        p("Then come our needs, beginning with the plainest one. God cares about food, rent and health. The request is modest: bread, for today. It echoes the manna in the wilderness, which could not be stored up ([[EXO.16.19-20]])."),
        p("It is plural as well. If I ask for our bread, I can hardly be content while my neighbour has none."),
      ],
    },
    {
      id: "forgive-us",
      heading: "Forgive us, as we forgive",
      blocks: [
        p("Matthew’s version speaks of debts, and Luke’s of sins. We need forgiveness as regularly as we need bread."),
        p("The line has a second half that is easy to hurry past. Jesus returns to it as soon as the prayer is over ([[MAT.6.14-15]]). We do not buy God’s mercy by forgiving others. But a hand that is closed around a grudge is not open to receive."),
      ],
    },
    {
      id: "deliver-us",
      heading: "Lead us and deliver us",
      blocks: [
        p("The last request admits that we are not strong enough on our own. James is clear that God tempts nobody ([[JAS.1.13]]), so we are not asking Him to stop doing so. We are asking to be kept from the trial that would overwhelm us, and rescued from evil."),
        p("Many people end the prayer with words of praise about the Kingdom, the power and the glory. They are found in many manuscripts of Matthew but not in some of the oldest, which is why some Bibles place them in a note. The thought is thoroughly biblical. David prayed in very similar words ([[1CH.29.11]])."),
      ],
    },
    {
      id: "praying-it",
      heading: "Praying it yourself",
      blocks: [
        p("You can pray these words just as they are. You can also use each line as a heading, pausing to add your own words: whose need for bread you have in mind, which temptation you are facing today."),
        p("On days when you have nothing to say, it is enough to begin with the first two words and stay there for a while."),
      ],
    },
  ],
  relatedPassages: [scripture("MAT.7.7-11"), scripture("ROM.8.15"), scripture("JHN.17")],
};
