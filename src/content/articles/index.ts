import type { Article } from "@/lib/content/types";
import { councilOfNicaea } from "./council-of-nicaea";
import { leadingByServing } from "./leading-by-serving";
import { lordsPrayer } from "./lords-prayer";
import { readingTheBible } from "./reading-the-bible";
import { resurrection } from "./resurrection";
import { trinity } from "./trinity";
import { whatIsADisciple } from "./what-is-a-disciple";
import { workingThroughConflict } from "./working-through-conflict";

/**
 * Sample articles, written to show how the platform works. They have not been
 * reviewed by an editor or theologian and are labelled as samples on the site.
 */
export const articles: readonly Article[] = [
  readingTheBible,
  resurrection,
  lordsPrayer,
  trinity,
  councilOfNicaea,
  whatIsADisciple,
  workingThroughConflict,
  leadingByServing,
];
