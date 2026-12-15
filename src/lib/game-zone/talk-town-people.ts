// Talk Town · pictures of the people students talk to.
//
// Round 256px WebP files in public/game-zone/people/, matched by conversation id (a
// person can be in several conversations, like "Your father"). A conversation with no
// picture here shows its emoji. To add a picture: put <name>.webp in that folder and
// add the conversation id below.

const PEOPLE: Record<string, string> = {
  "tt-clarification-1": "teacher-soufiane",
  "tt-clarification-2": "mrs-bennani",
  "tt-clarification-3": "mr-tazi",
  "tt-opinion-1": "yasmine",
  "tt-opinion-2": "karim",
  "tt-opinion-3": "omar-and-salma",
  "tt-advice-1": "dr-amrani",
  "tt-advice-2": "dr-idrissi",
  "tt-advice-3": "nadia",
  "tt-complaining-1": "shop-assistant",
  "tt-complaining-2": "restaurant-manager",
  "tt-complaining-3": "mrs-lahlou",
  "tt-requests-1": "mrs-fassi",
  "tt-requests-2": "james",
  "tt-requests-3": "mr-berrada",
  "tt-apologising-1": "sara",
  "tt-apologising-2": "your-father",
  "tt-apologising-3": "mr-chraibi",
  "tt-news-1": "hamza",
  "tt-news-2": "imane",
  "tt-news-3": "mrs-saidi",
  "tt-suggestions-1": "anas",
  "tt-suggestions-2": "leila",
  "tt-suggestions-3": "mr-ouazzani",
  "tt-regrets-1": "your-grandfather",
  "tt-regrets-2": "mrs-rahmouni",
  "tt-regrets-3": "ahmed",
  "tt-certainty-1": "inspector-kabbaj",
  "tt-certainty-2": "detective-amina-slaoui",
  "tt-certainty-3": "inspector-benjelloun",
  "tt-permission-1": "your-mother",
  "tt-permission-2": "your-father",
  "tt-permission-3": "your-grandmother",
  "tt-defining-1": "hajar",
  "tt-defining-2": "mr-lamrani",
  "tt-defining-3": "dr-hakimi",
  "tt-offering-1": "mrs-alaoui",
  "tt-offering-2": "emma",
  "tt-offering-3": "mr-haddad",
  // More places
  "tt-requests-4": "mr-naciri",
  "tt-requests-5": "youssef",
  "tt-clarification-4": "dr-tahiri",
  "tt-suggestions-4": "ghita",
  "tt-permission-4": "mrs-benkirane",
  "tt-defining-4": "mr-zniber",
};

/** The picture of the person in this conversation, or null (then the emoji is shown). */
export function personPhoto(dialogueId: string | null | undefined): string | null {
  const name = dialogueId ? PEOPLE[dialogueId] : undefined;
  return name ? `/game-zone/people/${name}.webp` : null;
}
