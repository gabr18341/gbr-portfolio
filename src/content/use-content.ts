import { useLocale } from "next-intl";
import { getContent } from "./index";

/** The current locale's content, in server and client components alike. */
export function useContent() {
  return getContent(useLocale());
}
