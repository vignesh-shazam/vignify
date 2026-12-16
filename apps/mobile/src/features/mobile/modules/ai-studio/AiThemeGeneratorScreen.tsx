import {
  AiTypeGeneratorWorkspace,
  type AiGeneratorScreenSharedProps,
} from "./AiTypeGeneratorWorkspace";

export function AiThemeGeneratorScreen(props: AiGeneratorScreenSharedProps) {
  return <AiTypeGeneratorWorkspace {...props} creationType="theme" />;
}
