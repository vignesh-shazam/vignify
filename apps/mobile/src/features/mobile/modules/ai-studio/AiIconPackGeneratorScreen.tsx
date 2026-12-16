import {
  AiTypeGeneratorWorkspace,
  type AiGeneratorScreenSharedProps,
} from "./AiTypeGeneratorWorkspace";

export function AiIconPackGeneratorScreen(props: AiGeneratorScreenSharedProps) {
  return <AiTypeGeneratorWorkspace {...props} creationType="icon_pack" />;
}
