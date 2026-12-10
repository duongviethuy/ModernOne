import {
  BarChart3,
  Box,
  FileText,
  Layers,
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
    case "box":
    default:
      return <Box {...props} />;
  }
}
