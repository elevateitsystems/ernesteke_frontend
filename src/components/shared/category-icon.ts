import { Bug, LayoutGrid, PaintRoller, Shirt, Snowflake, Sparkles, Wrench, Zap, type LucideIcon } from "lucide-react";
import type { CategoryIcon } from "@/lib/types";

export const CATEGORY_ICONS: Record<CategoryIcon, LucideIcon> = {
  sparkles: Sparkles,
  wrench: Wrench,
  zap: Zap,
  snowflake: Snowflake,
  roller: PaintRoller,
  bug: Bug,
  shirt: Shirt,
  grid: LayoutGrid,
};
