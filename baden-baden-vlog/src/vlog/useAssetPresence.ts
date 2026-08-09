import { useEffect, useState } from "react";
import { continueRender, delayRender } from "remotion";

const cache = new Map<string, boolean>();

/**
 * Returns whether a file actually exists in `public/`, or `null` while the
 * check is still running.
 *
 * The edit is authored against footage that lives outside the repository, so
 * every clip checks for its own file and falls back to a slate when it is not
 * there. That way the timeline can be opened, previewed and rendered before a
 * single frame of footage has been copied in.
 */
export const useAssetPresence = (src: string): boolean | null => {
  const [present, setPresent] = useState<boolean | null>(() => cache.get(src) ?? null);

  useEffect(() => {
    const cached = cache.get(src);
    if (cached !== undefined) {
      setPresent(cached);
      return;
    }

    let cancelled = false;
    const handle = delayRender(`Looking for ${src}`);

    fetch(src, { method: "HEAD" })
      .then((response) => {
        cache.set(src, response.ok);
        if (!cancelled) {
          setPresent(response.ok);
        }
      })
      .catch(() => {
        cache.set(src, false);
        if (!cancelled) {
          setPresent(false);
        }
      })
      .finally(() => {
        continueRender(handle);
      });

    return () => {
      cancelled = true;
    };
  }, [src]);

  return present;
};
