// Where the app keeps a chapter's progress, for the blocks that read it back or put it there (savedChapter.ts, savedMet.ts,
// savedBadges.ts). Written out, not imported: a renamed key would lose what players have saved, so it must fail here.
export const CHAPTER = 'turtles';
export const RUN_KEY = 'cc:chapter:run';
export const BOARD_KEY = 'cc:chapter:board';
export const MATCH_KEY = 'cc:chapter:match';
export const MET_KEY = 'critter-connect:met:v1';
export const badgeKey = level => `critter-connect:badge:v1:${CHAPTER}:${level}`;
export const EXPLORE_PATH = `/explore/?chapter=${CHAPTER}`;
export const REVIEW_PATH = `/review/?chapter=${CHAPTER}`;
/** The round-end card. */
export const CARD = 'section[aria-labelledby="end-title"]';
