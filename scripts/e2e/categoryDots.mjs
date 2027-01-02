// The right guesses the device keeps for the category dots (src/components/clueGame/useRightGuesses.ts), for the parts that look at them.

/** Written out, not imported: a renamed key would lose what players have, so it must fail here. */
export const GUESS_PREFIX = 'critter-connect:guess:v1:';

/** What is kept: when each counted, as the text it is, by `boardSeed:mysteryId:animal id:tag`. */
export const keptGuesses = ({ evaluate }) => evaluate(prefix => Object.fromEntries(Object.keys(localStorage).filter(key => key.startsWith(prefix)).sort().map(key => [key.slice(prefix.length), localStorage.getItem(key)])), GUESS_PREFIX);

/** Takes them all away. */
export const forgetGuesses = ({ evaluate }) => evaluate(prefix => { for (const key of Object.keys(localStorage)) if (key.startsWith(prefix)) localStorage.removeItem(key); }, GUESS_PREFIX);
