// path: app/components/customer/SectionIcons.ts
import {
  Briefcase,
  Images,
  Info,
  LayoutGrid,
  Mail,
  MessageCircle,
  Quote,
  Sparkles,
  Tag,
  Users,
  type LucideIcon,
} from "lucide-react";
import type { SectionType } from "@/types/sites";

export const SECTION_ICONS: Record<SectionType, LucideIcon> = {
  hero: Sparkles,
  about: Info,
  services: Briefcase,
  gallery: Images,
  testimonials: Quote,
  pricing: Tag,
  team: Users,
  faq: MessageCircle,
  contact: Mail,
  custom: LayoutGrid,
};