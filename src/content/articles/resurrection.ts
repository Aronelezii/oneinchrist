import { scripture } from "@/lib/content/scripture";
import type { Article } from "@/lib/content/types";
import { list, p, quote } from "../blocks";

export const resurrection: Article = {
  kind: "article",
  language: "en",
  status: "demo",
  slug: "why-christians-believe-the-resurrection",
  title: "Why Do Christians Believe Jesus Rose from the Dead?",
  subtitle: "Four reasons to take the claim seriously, and what they can and cannot do",
  description: "Paul said that Christian faith stands or falls with the resurrection. So what reasons are there to believe it?",
  cover: { photo: "cross" },
  author: "daniel-hart",
  categories: ["apologetics", "bible-questions"],
  publishedAt: "2026-12-11",
  popularRank: 2,
  introduction: [
    p("People do not rise from the dead. The first Christians knew this as well as we do. They were not claiming that such things happen. They were claiming that God had done something that does not happen, once, in a particular place, to a particular man."),
    p("Paul did not treat it as an optional extra. If Christ has not been raised, he wrote, then our faith is in vain ([[1CO.15.14]]). It is fair, then, to ask why anyone believed it."),
  ],
  sections: [
    {
      id: "early-testimony",
      heading: "The testimony is early",
      blocks: [
        p("The oldest written account is not in the Gospels but in a letter. Paul wrote to the church in Corinth in the 50s, roughly twenty to twenty-five years after the crucifixion. He reminds them of something he had himself received and passed on to them:"),
        quote("1CO.15.3-8"),
        p("Two things stand out. Paul is quoting a summary that is older than his letter. And he says that most of the five hundred were still alive, which invites his readers to ask them."),
      ],
    },
    {
      id: "unexpected-witnesses",
      heading: "The first witnesses are unexpected",
      blocks: [
        p("All four Gospels say that women were the first to find the tomb empty ([[MRK.16.1-6]], [[LUK.24.1-10]]). In John, Mary Magdalene is the first to meet the risen Jesus ([[JHN.20.14-18]])."),
        p("In that world the testimony of women was often given less weight than that of men. Luke admits that the apostles did not believe them at first ([[LUK.24.11]]). Someone inventing a persuasive story would probably have told it differently."),
      ],
    },
    {
      id: "changed-people",
      heading: "People were changed",
      blocks: [
        p("Something turned frightened followers into public witnesses. Peter had denied knowing Jesus. Within weeks he was announcing the resurrection in Jerusalem ([[ACT.2.32]])."),
        p("Two others are harder still to explain, because they had not been followers:"),
        list(
          "James, Jesus’ brother. The Gospels say that His brothers did not believe in Him ([[JHN.7.5]]). James is named among those who saw Him risen, and he became a leader of the Jerusalem church ([[GAL.2.9]]).",
          "Paul, who had persecuted the church ([[GAL.1.13]]) and who said that the risen Christ had appeared to him.",
        ),
      ],
    },
    {
      id: "other-explanations",
      heading: "Other explanations",
      blocks: [
        p("Other explanations have been offered from the beginning. Matthew reports that the guards were told to say that the disciples had stolen the body ([[MAT.28.12-13]]). Others have suggested that Jesus did not really die, that grieving people had visions, or that the story grew over time."),
        p("Each deserves a fair hearing. Each also has difficulties. Roman soldiers knew how to carry out an execution. Visions do not account for an empty tomb. And the testimony Paul quotes is very early for a legend to have formed. Thoughtful people still weigh these things differently, and many historians would say that a miracle lies beyond what their methods can decide."),
      ],
    },
    {
      id: "what-reasons-can-do",
      heading: "What reasons can and cannot do",
      blocks: [
        p("Arguments like these do not prove the resurrection in the way one proves a sum. They show that believing it is not a leap in the dark. The New Testament itself points to witnesses and asks for trust on the strength of what they saw."),
        p("If the claim is true, it is more than an interesting fact about the past. It means that death does not have the last word, and that Jesus can be known today. When Thomas doubted, Jesus did not send him away. He came to him, and spoke a blessing over all who would believe later without seeing:"),
        quote("JHN.20.27-29"),
      ],
    },
  ],
  relatedPassages: [scripture("1CO.15.20-22"), scripture("ROM.6.4"), scripture("1PE.1.3")],
};
