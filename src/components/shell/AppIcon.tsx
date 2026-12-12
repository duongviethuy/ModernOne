import {
  BarChart3,
  Box,
  Camera,
  FileText,
  Image as ImageIcon,
  Layers,
  Scissors,
  Sparkles,
  Terminal,
  type LucideProps,
} from "lucide-react";
import type { MiniAppIconName } from "@/config/apps";

interface AppIconProps extends LucideProps {
  name: MiniAppIconName;
}

export function AppIcon({ name, ...props }: AppIconProps) {
  switch (name) {
    case "file-text":
      return <FileText {...props} />;
    case "layers":
      return <Layers {...props} />;
    case "bar-chart":
      return <BarChart3 {...props} />;
    case "terminal":
      return <Terminal {...props} />;
    case "camera":
      return <Camera {...props} />;
    case "sparkles":
      return <Sparkles {...props} />;
    case "image":
      return <ImageIcon {...props} />;
    case "scissors":
      return <Scissors {...props} />;
    case "box":
    default:
      return <Box {...props} />;
  }
}
