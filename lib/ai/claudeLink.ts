/*
  A link that opens a new Claude chat with the prompt already typed in. It's the free stand-in for a
  paid AI call while we're testing: the user presses send in Claude and pastes the reply back.
  At launch, a call from our server replaces this.
*/
const NEW_CHAT = "https://claude.ai/new";

/** Very long web addresses can be refused. Above this we open an empty chat and the user pastes the prompt. */
export const MAX_LINK_LENGTH = 8000;

/** `filled` says whether the prompt fitted in the link. */
export function claudeLink(prompt: string): { href: string; filled: boolean } {
  // URLSearchParams copes with any text (even half an emoji). It writes spaces as "+", so make them "%20",
  // which every site reads as a space. (A real "+" in the prompt is already "%2B" by this point.)
  const href = `${NEW_CHAT}?${new URLSearchParams({ q: prompt }).toString().replace(/\+/g, "%20")}`;
  return href.length <= MAX_LINK_LENGTH ? { href, filled: true } : { href: NEW_CHAT, filled: false };
}
