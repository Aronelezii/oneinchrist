import type { Author } from "@/lib/content/types";

/**
 * Sample authors. They are invented, so they have no photo (a stranger's face
 * must not be attached to a made-up name) and claim no training or role.
 * Replace them with real authors, with their consent, before publishing.
 */
export const authors: readonly Author[] = [
  {
    slug: "miriam-vale",
    name: "Miriam Vale",
    image: null,
    bio: "Miriam Vale is a fictional author, created to show how author pages work. The sample pieces under this name are short, quiet reflections on prayer and trusting God in ordinary days.",
    interests: ["Prayer", "The Psalms", "Rest and worry"],
    status: "demo",
  },
  {
    slug: "daniel-hart",
    name: "Daniel Hart",
    image: null,
    bio: "Daniel Hart is a fictional author, created to show how author pages work. The sample pieces under this name explain how to read the Bible and what Christians have believed through the centuries.",
    interests: ["Reading the Bible", "Church history", "Questions about faith"],
    status: "demo",
  },
  {
    slug: "elena-marsh",
    name: "Elena Marsh",
    image: null,
    bio: "Elena Marsh is a fictional author, created to show how author pages work. The sample pieces under this name are about everyday discipleship: family, friendship, forgiveness and serving others.",
    interests: ["Discipleship", "Relationships", "Serving and leading"],
    status: "demo",
  },
];
