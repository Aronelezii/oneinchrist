/**
 * Photography registry.
 *
 * All photos are published on Unsplash under the Unsplash License
 * (https://unsplash.com/license), which permits free commercial use.
 * Attribution is not required but is given in /about#photo-credits.
 *
 * Alt text lives in the translation files (key `Images.<id>`), so it can be
 * localized. To replace a photo, change `src` here — or point it at a file in
 * /public/images for self-hosted photography.
 */
export type PhotoId =
  | "hero"
  | "prayerBible"
  | "mission"
  | "discover"
  | "bibleCoffee"
  | "bibleHand"
  | "community"
  | "share"
  | "churches"
  | "cross"
  | "group"
  | "study"
  | "serve"
  | "bibleDesk"
  | "journal"
  | "churchBuilding"
  | "worship"
  | "filming"
  | "reader";

export type Photo = {
  src: string;
  photographer: string;
  /** Photographer profile on Unsplash. */
  profileUrl: string;
  /** Photo page on Unsplash. */
  sourceUrl: string;
  /** Focal point for object-position when cropped. */
  position?: string;
};

/** Unsplash CDN URL, pre-sized so the Next.js optimizer never fetches multi-MB originals. */
const unsplash = (id: string) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=2000&q=80`;

export const photos: Record<PhotoId, Photo> = {
  hero: {
    src: unsplash("1622352496174-9e1d969b1945"),
    photographer: "Crosby Hinze",
    profileUrl: "https://unsplash.com/@crosbyhinze",
    sourceUrl: "https://unsplash.com/photos/four-women-laughing-outdoors-together-EU-Oc9VQHRg",
    position: "50% 35%",
  },
  prayerBible: {
    src: unsplash("1437603568260-1950d3ca6eab"),
    photographer: "Patrick Fore",
    profileUrl: "https://unsplash.com/@patrickian4",
    sourceUrl: "https://unsplash.com/photos/man-holding-his-hands-on-open-book-b_SHPU5M3nk",
  },
  mission: {
    src: unsplash("1609234656388-0ff363383899"),
    photographer: "adrianna geo",
    profileUrl: "https://unsplash.com/@adrigeo_",
    sourceUrl: "https://unsplash.com/photos/group-of-people-standing-together-x7oJQcDgtLg",
  },
  discover: {
    src: unsplash("1551847609-5aaf21a58ebc"),
    photographer: "Priscilla Du Preez",
    profileUrl: "https://unsplash.com/@priscilladupreez",
    sourceUrl:
      "https://unsplash.com/photos/silhouette-of-three-people-sitting-on-cliff-under-foggy-weather-VTE4SN2I9s0",
    position: "50% 70%",
  },
  bibleCoffee: {
    src: unsplash("1778866288139-4303cf75bb9c"),
    photographer: "Christopher Stites",
    profileUrl: "https://unsplash.com/@christopherstites",
    sourceUrl:
      "https://unsplash.com/photos/open-bible-and-coffee-cup-on-a-sunlit-wooden-table-wB9AJS9t-4k",
  },
  bibleHand: {
    src: unsplash("1504052434569-70ad5836ab65"),
    photographer: "Rod Long",
    profileUrl: "https://unsplash.com/@rodlong",
    sourceUrl: "https://unsplash.com/photos/persons-hand-holding-book-page-DRgrzQQsJDA",
  },
  community: {
    src: unsplash("1543269865-cbf427effbad"),
    photographer: "Brooke Cagle",
    profileUrl: "https://unsplash.com/@brookecagle",
    sourceUrl: "https://unsplash.com/photos/a-group-of-friends-at-a-coffee-shop--uHVRvDr7pg",
  },
  share: {
    src: unsplash("1582298538104-fe2e74c27f59"),
    photographer: "Toa Heftiba",
    profileUrl: "https://unsplash.com/@heftiba",
    sourceUrl:
      "https://unsplash.com/photos/four-friends-laughing-and-high-fiving-over-coffee-l_ExpFwwOEg",
  },
  churches: {
    src: unsplash("1760367120301-a6838ae553d7"),
    photographer: "Christian Harb",
    profileUrl: "https://unsplash.com/@c7arb",
    sourceUrl: "https://unsplash.com/photos/a-diverse-crowd-of-people-gathered-indoors-aeQuYBwBRYQ",
  },
  cross: {
    src: unsplash("1450558415837-1f5e21a17709"),
    photographer: "Aaron Burden",
    profileUrl: "https://unsplash.com/@aaronburden",
    sourceUrl: "https://unsplash.com/photos/silhouette-of-large-cross-under-orange-sky-Ncn1jiEe-Wc",
    position: "50% 18%",
  },
  group: {
    src: unsplash("1517486808906-6ca8b3f04846"),
    photographer: "Naassom Azevedo",
    profileUrl: "https://unsplash.com/@naassomz1",
    sourceUrl:
      "https://unsplash.com/photos/group-of-people-sitting-on-bench-near-trees-duting-daytime-Q_Sei-TqSlc",
    position: "50% 58%",
  },
  study: {
    src: unsplash("1577975039920-8fbb74e58527"),
    photographer: "Nicolas Lobos",
    profileUrl: "https://unsplash.com/@lobosnico",
    sourceUrl:
      "https://unsplash.com/photos/a-group-of-people-sitting-around-a-wooden-table-qbazkeo-R1o",
  },
  serve: {
    src: unsplash("1520857014576-2c4f4c972b57"),
    photographer: "Rosie Sun",
    profileUrl: "https://unsplash.com/@rosiesun",
    sourceUrl: "https://unsplash.com/photos/four-women-looking-down-rTwhmFSoXC8",
  },
  bibleDesk: {
    src: unsplash("1587517495424-978e0364ae20"),
    photographer: "Nicolas Lobos",
    profileUrl: "https://unsplash.com/@lobosnico",
    sourceUrl: "https://unsplash.com/photos/black-smartphone-on-white-notebook-rHwMkuJD6GM",
  },
  journal: {
    src: unsplash("1579017308347-e53e0d2fc5e9"),
    photographer: "Marcos Paulo Prado",
    profileUrl: "https://unsplash.com/@marcospradobr",
    sourceUrl: "https://unsplash.com/photos/woman-writing-in-notebook-with-pen-tcyW6Im5Uug",
  },
  churchBuilding: {
    src: unsplash("1548625149-fc4a29cf7092"),
    photographer: "Cosmic Timetraveler",
    profileUrl: "https://unsplash.com/@cosmictimetraveler",
    sourceUrl: "https://unsplash.com/photos/blue-and-white-wooden-church-during-daytime-_R1cc2IHk70",
  },
  worship: {
    src: unsplash("1641337261712-3cb3f398331f"),
    photographer: "Nate Steele",
    profileUrl: "https://unsplash.com/@n8steele",
    sourceUrl: "https://unsplash.com/photos/a-group-of-people-standing-in-a-room-with-their-hands-up-FPdkDrq9X-4",
  },
  filming: {
    src: unsplash("1790342262729-bea03de5531c"),
    photographer: "Olek Buzunov",
    profileUrl: "https://unsplash.com/@olek_bznv_photo",
    sourceUrl: "https://unsplash.com/photos/person-filming-choir-with-smartphone-7vpqZKhMUp8",
  },
  reader: {
    src: unsplash("1604882735634-bcac4a61725a"),
    photographer: "Priscilla Du Preez",
    profileUrl: "https://unsplash.com/@priscilladupreez",
    sourceUrl: "https://unsplash.com/photos/man-in-black-long-sleeve-shirt-writing-on-white-paper-SSh9O_-sTzg",
  },
};
