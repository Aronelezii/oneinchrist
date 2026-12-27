import type photoMessages from "@/messages/en/photos.json";

/**
 * Every photo on the website. All are published under the Unsplash License
 * (https://unsplash.com/license) and credited on the About page. Descriptions
 * for screen readers are in messages/en/photos.json, so they can be translated.
 */
export type PhotoId = keyof typeof photoMessages;

export type PhotoSource = {
  src: string;
  photographer: string;
  /** The photo's own page. */
  source: string;
  /** Part of the photo to keep in view when it is cropped. */
  position?: string;
};

function unsplash(id: string, page: string, photographer: string, position?: string): PhotoSource {
  return {
    // Sized down here so the image optimizer never fetches a full original.
    src: `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=2000&q=80`,
    source: `https://unsplash.com/photos/${page}`,
    photographer,
    position,
  };
}

export const photos: Record<PhotoId, PhotoSource> = {
  friends: unsplash("1622352496174-9e1d969b1945", "four-women-laughing-outdoors-together-EU-Oc9VQHRg", "Crosby Hinze", "62% 35%"),
  singing: unsplash("1634334867692-bc2ad0e164f2", "a-group-of-women-standing-next-to-each-other-MsVfcHU9d_c", "Adeyemi Emmanuel Abebayo", "70% 40%"),
  worship: unsplash("1756136836696-0e3374ebfbac", "a-group-of-people-with-hands-raised-in-worship-hmaapLhkY-4", "Ufoma Ojo", "55% 60%"),
  handsRaised: unsplash("1641337261712-3cb3f398331f", "a-group-of-people-standing-in-a-room-with-their-hands-up-FPdkDrq9X-4", "Nate Steele", "50% 40%"),
  prayingTogether: unsplash("1520857014576-2c4f4c972b57", "four-women-looking-down-rTwhmFSoXC8", "Rosie Sun", "55% 40%"),
  cafe: unsplash("1543269865-cbf427effbad", "a-group-of-friends-at-a-coffee-shop--uHVRvDr7pg", "Brooke Cagle", "50% 40%"),
  bench: unsplash("1517486808906-6ca8b3f04846", "group-of-people-sitting-on-bench-near-trees-duting-daytime-Q_Sei-TqSlc", "Naassom Azevedo", "50% 85%"),
  congregation: unsplash("1760367120301-a6838ae553d7", "a-diverse-crowd-of-people-gathered-indoors-aeQuYBwBRYQ", "Christian Harb"),
  armsAround: unsplash("1609234656388-0ff363383899", "group-of-people-standing-together-x7oJQcDgtLg", "adrianna geo", "55% 60%"),
  lakeside: unsplash("1551847609-5aaf21a58ebc", "silhouette-of-three-people-sitting-on-cliff-under-foggy-weather-VTE4SN2I9s0", "Priscilla Du Preez", "50% 100%"),
  foldedHands: unsplash("1437603568260-1950d3ca6eab", "man-holding-his-hands-on-open-book-b_SHPU5M3nk", "Patrick Fore"),
  morningBible: unsplash("1778866288139-4303cf75bb9c", "open-bible-and-coffee-cup-on-a-sunlit-wooden-table-wB9AJS9t-4k", "Christopher Stites", "60% 45%"),
  turningPage: unsplash("1504052434569-70ad5836ab65", "persons-hand-holding-book-page-DRgrzQQsJDA", "Rod Long"),
  studyTable: unsplash("1577975039920-8fbb74e58527", "a-group-of-people-sitting-around-a-wooden-table-qbazkeo-R1o", "Nicolas Lobos"),
  reader: unsplash("1604882735634-bcac4a61725a", "man-in-black-long-sleeve-shirt-writing-on-white-paper-SSh9O_-sTzg", "Priscilla Du Preez", "45% 50%"),
  journal: unsplash("1579017308347-e53e0d2fc5e9", "woman-writing-in-notebook-with-pen-tcyW6Im5Uug", "Marcos Paulo Prado"),
  filming: unsplash("1790342262729-bea03de5531c", "person-filming-choir-with-smartphone-7vpqZKhMUp8", "Olek Buzunov"),
  painting: unsplash("1751666526244-40239a251eae", "a-woman-paints-a-wall-smiling-at-the-camera-sh-pZunoprQ", "Amélie Aronson", "30% 60%"),
  volunteers: unsplash("1783028104792-8506735c0383", "volunteers-organize-items-under-a-blue-tent-outdoors-StrmusT8d9Y", "Hayes", "50% 65%"),
  churchBuilding: unsplash("1548625149-fc4a29cf7092", "blue-and-white-wooden-church-during-daytime-_R1cc2IHk70", "Cosmic Timetraveler"),
};
