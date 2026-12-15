import { useSyncExternalStore } from "react";
import { getPath, type Option, type Story } from "./simulator";

/** An unfinished day kept in the browser: the number of the chosen option in every scene. */
type SavedDay = { story: string; picks: number[] };

const keyOf = (careerId: string) => `oneday-day-${careerId}`;

function read(careerId: string): string | null {
  try {
    return localStorage.getItem(keyOf(careerId));
  } catch {
    return null; // storage is blocked: the day can still be played in one go
  }
}

/** Remembers the day after every scene. Without a story it forgets the day. */
export function saveDay(careerId: string, story: Story | null, choices: Option[]) {
  try {
    if (!story) return localStorage.removeItem(keyOf(careerId));
    const path = getPath(story, choices);
    const picks = choices.map((choice, i) => path[i].options.indexOf(choice));
    localStorage.setItem(keyOf(careerId), JSON.stringify({ story: story.id, picks } satisfies SavedDay));
  } catch {
    // Storage is blocked: nothing to do.
  }
}

/** Finds the saved day. Returns null if there is none or if the story has changed since then. */
function restore(saved: string | null, stories: Story[]): { story: Story; choices: Option[] } | null {
  if (!saved) return null;
  try {
    const { story: id, picks } = JSON.parse(saved) as SavedDay;
    const story = stories.find((item) => item.id === id);
    if (!story) return null;
    const choices: Option[] = [];
    for (const pick of picks) {
      const option = getPath(story, choices)[choices.length]?.options[pick];
      if (!option) return null;
      choices.push(option);
    }
    return choices.length > 0 ? { story, choices } : null;
  } catch {
    return null;
  }
}

const subscribe = () => () => {};

export function useSavedDay(careerId: string, stories: Story[]) {
  const saved = useSyncExternalStore(
    subscribe,
    () => read(careerId),
    () => null,
  );
  return restore(saved, stories);
}
