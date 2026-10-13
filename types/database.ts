// path: types/database.ts
import type { SiteContent, SiteStatus, SiteTheme } from "@/types/sites";

export type ContactStatus = "new" | "read" | "replied";
export type CareerStatus = "new" | "read" | "accepted" | "rejected";
export type NewsletterStatus = "new" | "read";
export type AdminRole = "super_admin" | "admin";
export type PageKey = "home" | "about";

export interface Database {
  public: {
    Tables: {
      admins: {
        Row: { id: string; full_name: string; role: AdminRole; created_at: string };
        Insert: { id: string; full_name: string; role?: AdminRole; created_at?: string };
        Update: { id?: string; full_name?: string; role?: AdminRole; created_at?: string };
        Relationships: [];
      };
      contacts: {
        Row: {
          id: string; full_name: string; email: string; phone: string | null;
          subject: string | null; message: string; status: ContactStatus;
          created_at: string; updated_at: string;
        };
        Insert: {
          id?: string; full_name: string; email: string; phone?: string | null;
          subject?: string | null; message: string; status?: ContactStatus;
          created_at?: string; updated_at?: string;
        };
        Update: {
          id?: string; full_name?: string; email?: string; phone?: string | null;
          subject?: string | null; message?: string; status?: ContactStatus; updated_at?: string;
        };
        Relationships: [];
      };
      career_applications: {
        Row: {
          id: string; name: string; email: string; phone: string | null;
          position: string | null; message: string | null; resume_url: string | null;
          status: CareerStatus; created_at: string; updated_at: string;
        };
        Insert: {
          id?: string; name: string; email: string; phone?: string | null;
          position?: string | null; message?: string | null; resume_url?: string | null;
          status?: CareerStatus; created_at?: string; updated_at?: string;
        };
        Update: {
          id?: string; name?: string; email?: string; phone?: string | null;
          position?: string | null; message?: string | null; resume_url?: string | null;
          status?: CareerStatus; updated_at?: string;
        };
        Relationships: [];
      };
      newsletter_subscribers: {
        Row: { id: string; email: string; status: NewsletterStatus; created_at: string; updated_at: string };
        Insert: { id?: string; email: string; status?: NewsletterStatus; created_at?: string; updated_at?: string };
        Update: { id?: string; email?: string; status?: NewsletterStatus; updated_at?: string };
        Relationships: [];
      };
      site_settings: {
        Row: {
          id: string; site_name: string; logo_url: string | null; favicon_url: string | null;
          contact_email: string | null; contact_phone: string | null; address: string | null;
          social_links: Record<string, string>; extra: Record<string, unknown>; updated_at: string;
        };
        Insert: {
          id?: string; site_name?: string; logo_url?: string | null; favicon_url?: string | null;
          contact_email?: string | null; contact_phone?: string | null; address?: string | null;
          social_links?: Record<string, string>; extra?: Record<string, unknown>; updated_at?: string;
        };
        Update: {
          site_name?: string; logo_url?: string | null; favicon_url?: string | null;
          contact_email?: string | null; contact_phone?: string | null; address?: string | null;
          social_links?: Record<string, string>; extra?: Record<string, unknown>; updated_at?: string;
        };
        Relationships: [];
      };
      page_sections: {
        Row: {
          id: string; page: PageKey; section_key: string; content: Record<string, unknown>;
          sort_order: number; is_active: boolean; created_at: string; updated_at: string;
        };
        Insert: {
          id?: string; page: PageKey; section_key: string; content?: Record<string, unknown>;
          sort_order?: number; is_active?: boolean; created_at?: string; updated_at?: string;
        };
        Update: {
          page?: PageKey; section_key?: string; content?: Record<string, unknown>;
          sort_order?: number; is_active?: boolean; updated_at?: string;
        };
        Relationships: [];
      };
      services: {
        Row: {
          id: string; title: string; slug: string; short_description: string | null;
          icon_url: string | null; content: Record<string, unknown>;
          sort_order: number; is_active: boolean; created_at: string; updated_at: string;
        };
        Insert: {
          id?: string; title: string; slug: string; short_description?: string | null;
          icon_url?: string | null; content?: Record<string, unknown>;
          sort_order?: number; is_active?: boolean; created_at?: string; updated_at?: string;
        };
        Update: {
          title?: string; slug?: string; short_description?: string | null;
          icon_url?: string | null; content?: Record<string, unknown>;
          sort_order?: number; is_active?: boolean; updated_at?: string;
        };
        Relationships: [];
      };
      projects: {
        Row: {
          id: string; title: string; slug: string; category: string | null;
          cover_image_url: string | null; short_description: string | null;
          content: Record<string, unknown>; sort_order: number; is_active: boolean;
          created_at: string; updated_at: string;
        };
        Insert: {
          id?: string; title: string; slug: string; category?: string | null;
          cover_image_url?: string | null; short_description?: string | null;
          content?: Record<string, unknown>; sort_order?: number; is_active?: boolean;
          created_at?: string; updated_at?: string;
        };
        Update: {
          title?: string; slug?: string; category?: string | null;
          cover_image_url?: string | null; short_description?: string | null;
          content?: Record<string, unknown>; sort_order?: number; is_active?: boolean; updated_at?: string;
        };
        Relationships: [];
      };
      team_members: {
        Row: {
          id: string; name: string; role: string | null; photo_url: string | null;
          bio: string | null; social_links: Record<string, string>;
          sort_order: number; is_active: boolean; created_at: string; updated_at: string;
        };
        Insert: {
          id?: string; name: string; role?: string | null; photo_url?: string | null;
          bio?: string | null; social_links?: Record<string, string>;
          sort_order?: number; is_active?: boolean; created_at?: string; updated_at?: string;
        };
        Update: {
          name?: string; role?: string | null; photo_url?: string | null;
          bio?: string | null; social_links?: Record<string, string>;
          sort_order?: number; is_active?: boolean; updated_at?: string;
        };
        Relationships: [];
      };
      testimonials: {
        Row: {
          id: string; client_name: string; client_role: string | null; company: string | null;
          photo_url: string | null; quote: string; rating: number | null;
          sort_order: number; is_active: boolean; created_at: string; updated_at: string;
        };
        Insert: {
          id?: string; client_name: string; client_role?: string | null; company?: string | null;
          photo_url?: string | null; quote: string; rating?: number | null;
          sort_order?: number; is_active?: boolean; created_at?: string; updated_at?: string;
        };
        Update: {
          client_name?: string; client_role?: string | null; company?: string | null;
          photo_url?: string | null; quote?: string; rating?: number | null;
          sort_order?: number; is_active?: boolean; updated_at?: string;
        };
        Relationships: [];
      };
      faqs: {
        Row: {
          id: string; question: string; answer: string;
          sort_order: number; is_active: boolean; created_at: string; updated_at: string;
        };
        Insert: {
          id?: string; question: string; answer: string;
          sort_order?: number; is_active?: boolean; created_at?: string; updated_at?: string;
        };
        Update: {
          question?: string; answer?: string;
          sort_order?: number; is_active?: boolean; updated_at?: string;
        };
        Relationships: [];
      };
      templates: {
        Row: {
          id: string; slug: string; name: string; description: string | null;
          preview_image_url: string | null; default_theme: SiteTheme;
          default_content: SiteContent; is_active: boolean; created_at: string;
        };
        Insert: {
          id?: string; slug: string; name: string; description?: string | null;
          preview_image_url?: string | null; default_theme?: SiteTheme;
          default_content?: SiteContent; is_active?: boolean; created_at?: string;
        };
        Update: {
          id?: string; slug?: string; name?: string; description?: string | null;
          preview_image_url?: string | null; default_theme?: SiteTheme;
          default_content?: SiteContent; is_active?: boolean; created_at?: string;
        };
        Relationships: [];
      };
      sites: {
        Row: {
          id: string; owner_id: string; template_id: string | null; name: string;
          subdomain: string; status: SiteStatus; theme: SiteTheme;
          draft_content: SiteContent; published_theme: SiteTheme | null;
          published_content: SiteContent | null; published_at: string | null;
          created_at: string; updated_at: string;
        };
        Insert: {
          id?: string; owner_id: string; template_id?: string | null; name: string;
          subdomain: string; status?: SiteStatus; theme?: SiteTheme;
          draft_content?: SiteContent; published_theme?: SiteTheme | null;
          published_content?: SiteContent | null; published_at?: string | null;
          created_at?: string; updated_at?: string;
        };
        Update: {
          id?: string; owner_id?: string; template_id?: string | null; name?: string;
          subdomain?: string; status?: SiteStatus; theme?: SiteTheme;
          draft_content?: SiteContent; published_theme?: SiteTheme | null;
          published_content?: SiteContent | null; published_at?: string | null;
          created_at?: string; updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}