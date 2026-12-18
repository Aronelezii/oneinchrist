import { scripture } from "@/lib/content/scripture";
import type { Article } from "@/lib/content/types";
import { list, p, quote } from "../blocks";

export const leadingByServing: Article = {
  kind: "article",
  language: "en",
  status: "demo",
  slug: "leading-by-serving",
  title: "Leading by Serving",
  subtitle: "What Jesus changed about authority",
  description: "James and John wanted the best seats. Jesus used the moment to redefine what leadership is for.",
  cover: { photo: "study" },
  author: "elena-marsh",
  categories: ["christian-leadership", "discipleship"],
  publishedAt: "2026-11-10",
  introduction: [
    p("On the road to Jerusalem, with the cross ahead of Him, two of Jesus’ closest friends asked for the places of honour in His glory ([[MRK.10.35-37]]). The other ten were annoyed, perhaps because they had not asked first."),
    p("Jesus called them together. What He said is still the best short lesson on Christian leadership there is."),
  ],
  sections: [
    {
      id: "not-so-among-you",
      heading: "A different pattern",
      blocks: [
        p("He began with what they all knew. The rulers of the nations lord it over people. Then He turned it round:"),
        quote("MRK.10.43-45"),
        p("Jesus does not abolish leadership. He changes its direction. Authority in His Kingdom exists for the good of those who are led, and He is Himself the pattern. The way to greatness runs through service."),
      ],
    },
    {
      id: "shepherds",
      heading: "Shepherds, not owners",
      blocks: [
        p("Peter was in that group on the road, and years later he passed the lesson on to church elders. They are to shepherd the flock willingly and eagerly, not for gain, and not as lords over those entrusted to them, but as examples ([[1PE.5.2-3]])."),
        p("He reminds them whose flock it is. It belongs to God, and the Chief Shepherd will appear ([[1PE.5.4]]). A leader who remembers that can hold a role lightly. It was never theirs."),
      ],
    },
    {
      id: "character-first",
      heading: "Character before gifting",
      blocks: [
        p("When Paul lists what to look for in an overseer, most of the list is about character: self-controlled, hospitable, gentle, not quarrelsome, not a lover of money ([[1TI.3.2-3]]). The ability to teach is there, but it is one item among many."),
        p("Churches are often tempted to turn this round and to excuse a gifted leader’s conduct because of the results. Scripture does not. How someone treats people who can do nothing for them tells you a great deal."),
      ],
    },
    {
      id: "accountable",
      heading: "Accountable and shared",
      blocks: [
        p("In the New Testament, leadership is usually shared. Paul and Barnabas appointed elders, in the plural, in each church ([[ACT.14.23]]). When Moses was wearing himself out, his father-in-law told him plainly that it was not good, and that he must share the load ([[EXO.18.17-22]])."),
        p("Healthy leaders therefore welcome some practical safeguards:"),
        list(
          "People who can question them and be heard.",
          "Clear and open handling of money.",
          "A way for anyone to raise a concern safely.",
          "Regular rest, and a life outside the role.",
        ),
      ],
    },
    {
      id: "wherever-you-are",
      heading: "Leading from where you are",
      blocks: [
        p("You may never hold a title. If you are a parent, a team leader, an older student or simply the person others look to, this is for you as well. Ask one question in the rooms where you have influence: what would help these people to flourish?"),
        p("Then look for the nearest towel. On the last evening of His life the Teacher and Lord washed His disciples’ feet, and told them to do the same ([[JHN.13.13-15]])."),
      ],
    },
  ],
  relatedPassages: [scripture("PHP.2.3-8"), scripture("ACT.20.28"), scripture("LUK.22.26")],
};
