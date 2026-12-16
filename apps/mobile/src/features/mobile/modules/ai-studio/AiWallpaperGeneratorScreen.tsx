import {
  AiTypeGeneratorWorkspace,
  type AiGeneratorScreenSharedProps,
} from "./AiTypeGeneratorWorkspace";

export function AiWallpaperGeneratorScreen(props: AiGeneratorScreenSharedProps) {
  return <AiTypeGeneratorWorkspace {...props} creationType="wallpaper" />;
}
