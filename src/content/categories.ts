import type { Category } from "@/lib/content/types";

export const devotionalCategories: readonly Category[] = [
  { slug: "faith", name: "Faith", description: "Trusting God with what we can see and what we cannot." },
  { slug: "prayer", name: "Prayer", description: "Talking with God, in good days and in hard ones." },
  { slug: "hope", name: "Hope", description: "Looking ahead because of who God is." },
  { slug: "love", name: "Love", description: "Receiving the love of God and passing it on." },
  { slug: "forgiveness", name: "Forgiveness", description: "Being forgiven, and learning to forgive." },
  { slug: "grace", name: "Grace", description: "God’s kindness to people who have not earned it." },
  { slug: "spiritual-growth", name: "Spiritual Growth", description: "How a life with Christ slowly matures." },
  { slug: "discipleship", name: "Discipleship", description: "Following Jesus, one step after another." },
  { slug: "relationships", name: "Relationships", description: "Friendship, conflict and caring for one another." },
  { slug: "family", name: "Family", description: "Faith at home, with the people closest to us." },
  { slug: "anxiety-and-peace", name: "Anxiety and Peace", description: "Bringing our worries to God." },
  { slug: "purpose", name: "Purpose", description: "Finding direction in God’s calling." },
  { slug: "worship", name: "Worship", description: "Giving God thanks and praise." },
  { slug: "biblical-wisdom", name: "Biblical Wisdom", description: "Learning to live well before God." },
  { slug: "christian-living", name: "Christian Living", description: "Faith at work, at home and in the neighbourhood." },
];

export const articleCategories: readonly Category[] = [
  { slug: "biblical-studies", name: "Biblical Studies", description: "How the Bible came together and how to read it." },
  { slug: "christian-theology", name: "Christian Theology", description: "What Christians believe about God, and why." },
  { slug: "church-history", name: "Church History", description: "People, councils and turning points." },
  { slug: "christian-living", name: "Christian Living", description: "Putting faith into practice." },
  { slug: "discipleship", name: "Discipleship", description: "Learning from Jesus and helping others to." },
  { slug: "apologetics", name: "Apologetics", description: "Honest reasons for Christian belief." },
  { slug: "prayer", name: "Prayer", description: "What the Bible teaches about prayer." },
  { slug: "bible-questions", name: "Bible Questions", description: "Common questions about the Bible." },
  { slug: "relationships", name: "Relationships", description: "Life together in the church and beyond." },
  { slug: "christian-leadership", name: "Christian Leadership", description: "Leading by serving." },
];
