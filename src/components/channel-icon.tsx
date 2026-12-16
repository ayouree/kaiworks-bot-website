import { Hash, Volume2 } from "lucide-react";
import type { ChannelType } from "@/lib/blueprint";

export function ChannelIcon({ type, className = "h-4 w-4" }: { type: ChannelType; className?: string }) {
  return type === "voice" ? <Volume2 className={className} /> : <Hash className={className} />;
}
