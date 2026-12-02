import { TemplateId } from "@/types/quote";

export { MinimalTemplate } from "./MinimalTemplate";
export { CorporateTemplate } from "./CorporateTemplate";
export { ModernTemplate } from "./ModernTemplate";
export { DarkTemplate } from "./DarkTemplate";

export interface TemplateOption {
  id: TemplateId;
  name: string;
  tagline: string;
  previewBg: string;
  previewText: string;
}

export const TEMPLATE_OPTIONS: TemplateOption[] = [
  {
    id: "minimal",
    name: "Swiss Minimal",
    tagline: "Crisp & editorial",
    previewBg: "#FFFFFF",
    previewText: "#0F172A",
  },
  {
    id: "corporate",
    name: "Executive Corporate",
    tagline: "Structured & formal",
    previewBg: "#F8FAFC",
    previewText: "#1E293B",
  },
  {
    id: "modern",
    name: "Modern Studio",
    tagline: "Soft tint & pills",
    previewBg: "#EFF6FF",
    previewText: "#1E3A8A",
  },
  {
    id: "dark",
    name: "Obsidian Dark",
    tagline: "High-contrast slate",
    previewBg: "#0F172A",
    previewText: "#F8FAFC",
  },
];
