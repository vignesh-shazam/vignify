import {
  AiTypeGeneratorWorkspace,
  type AiGeneratorScreenSharedProps,
} from "./AiTypeGeneratorWorkspace";

export function AiLiveWallpaperGeneratorScreen(
  props: AiGeneratorScreenSharedProps,
) {
  return <AiTypeGeneratorWorkspace {...props} creationType="live_wallpaper" />;
}
