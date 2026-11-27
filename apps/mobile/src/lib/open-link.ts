import * as WebBrowser from "expo-web-browser";
import { brand } from "@/components/ui";

/** Open an outside link in the in-app browser, in our colours (not the system blue). */
export function openLink(url: string) {
  return WebBrowser.openBrowserAsync(url, { toolbarColor: "#111111", controlsColor: brand.saffron, secondaryToolbarColor: "#111111", enableBarCollapsing: true });
}
