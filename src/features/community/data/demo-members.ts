import type { Member } from "../types/community";

/*
 * DEMONSTRATION DATA. Every person here is invented. Profile pictures are
 * initials or photos of places and things, so that no real face is given an
 * invented name or story.
 */

/** The profile the visitor sees the community through. */
export const currentMemberId = "elira_marku";

export const demoMembers: Member[] = [
  { id: "elira_marku", name: "Elira Marku", country: "AL", interests: ["prayer", "fellowship", "bibleStudy"], picture: { photo: "lakeside" }, cover: "bench", followers: 48, following: 4,
    bio: "Learning to follow Jesus one ordinary day at a time. I help with the welcome team and make too much coffee." },
  { id: "miriam_okafor", name: "Miriam Okafor", country: "NG", interests: ["worship", "prayer", "discipleship"], picture: { tone: "forest" }, cover: "singing", followers: 1284, following: 212,
    bio: "Choir leader and mother of three. I believe a song can carry someone through a week." },
  { id: "jonas_lindqvist", name: "Jonas Lindqvist", country: "SE", interests: ["bibleStudy", "christianLiving"], picture: { photo: "churchBuilding" }, cover: "churchBuilding", followers: 356, following: 148,
    bio: "Carpenter. Slow reader of the Gospels. Usually found near a lake with a thermos." },
  { id: "ana_beltran", name: "Ana Beltrán", country: "MX", interests: ["missions", "fellowship", "prayer"], picture: { tone: "sage" }, cover: "painting", followers: 742, following: 305,
    bio: "Nurse, and part of a small team that repairs homes on Saturdays. Ask me about paint." },
  { id: "samuel_tesfaye", name: "Samuel Tesfaye", country: "ET", interests: ["discipleship", "bibleStudy", "missions"], picture: { photo: "turningPage" }, cover: "studyTable", followers: 2130, following: 97,
    bio: "I teach a Bible class for young adults and learn more from them than they do from me." },
  { id: "grace_kim", name: "Grace Kim", country: "KR", interests: ["prayer", "christianLiving"], picture: { tone: "green" }, cover: "morningBible", followers: 915, following: 188,
    bio: "Early mornings, open Bible, strong tea. Writing down answered prayers since 2019." },
  { id: "lukas_brandt", name: "Lukas Brandt", country: "DE", interests: ["christianLiving", "fellowship"], picture: { tone: "sage" }, cover: "cafe", followers: 127, following: 164,
    bio: "New to faith and full of questions. Grateful for people who don't mind that." },
  { id: "priya_thomas", name: "Priya Thomas", country: "IN", interests: ["worship", "bibleStudy"], picture: { photo: "morningBible" }, cover: "worship", followers: 603, following: 251,
    bio: "Software developer on weekdays, violin in the worship team on Sundays." },
  { id: "daniel_mensah", name: "Daniel Mensah", country: "GH", interests: ["fellowship", "missions", "worship"], picture: { tone: "green" }, cover: "handsRaised", followers: 1476, following: 420,
    bio: "Youth pastor. Football on Thursdays, everyone is welcome, skill is not required." },
  { id: "claire_dubois", name: "Claire Dubois", country: "FR", interests: ["prayer", "bibleStudy", "discipleship"], picture: { photo: "journal" }, cover: "lakeside", followers: 538, following: 133,
    bio: "Retired teacher. I pray through the Psalms every month and start again." },
  { id: "mateus_ribeiro", name: "Mateus Ribeiro", country: "BR", interests: ["missions", "worship", "christianLiving"], picture: { tone: "forest" }, cover: "volunteers", followers: 884, following: 276,
    bio: "I run a food pantry with four churches that used to not talk to each other." },
  { id: "sina_faleolo", name: "Sina Faleolo", country: "WS", interests: ["fellowship", "worship", "prayer"], picture: { tone: "sage" }, cover: "armsAround", followers: 411, following: 190,
    bio: "Big family, bigger Sunday lunches. There is always room for one more." },
];

/** Who the demonstration profile follows at the start. */
export const initialFollowing = ["miriam_okafor", "samuel_tesfaye", "grace_kim", "lukas_brandt"];
