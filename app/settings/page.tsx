import {
  getActiveViewerMember,
  getViewerPreferences,
} from "@/lib/viewer-session";
import { SettingsClient } from "./settings-client";

export default async function SettingsPage() {
  const viewer = await getActiveViewerMember();
  const prefs = await getViewerPreferences(viewer.id);

  return <SettingsClient viewer={viewer} initialPrefs={prefs} />;
}
