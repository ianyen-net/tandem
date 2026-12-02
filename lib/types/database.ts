export type ExperienceLevel = "beginner" | "intermediate" | "advanced";
export type VibeTag = "quiet_focus" | "friendly_chat" | "push_me";
export type AvatarColor =
  | "eucalyptus"
  | "terracotta"
  | "sage"
  | "sand"
  | "plum"
  | "espresso";
export type DropStatus = "active" | "filled" | "expired";
export type ClaimMode = "bring_friend" | "match_buddy";
export type ClaimStatus = "pending_match" | "matched" | "confirmed";

export type StudioRow = {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  avg_dropin_price: number;
  default_checkout_url: string;
  created_at: string;
};

export type MemberRow = {
  id: string;
  studio_id: string;
  first_name: string;
  phone_e164: string;
  experience_level: ExperienceLevel;
  vibe_tag: VibeTag;
  avatar_color: AvatarColor;
  sms_opt_in: boolean;
  created_at: string;
};

export type DropRow = {
  id: string;
  studio_id: string;
  class_name: string;
  instructor_name: string;
  starts_at: string;
  spots_total: number;
  spots_claimed: number;
  checkout_url: string;
  status: DropStatus;
  created_at: string;
};

export type ClaimRow = {
  id: string;
  drop_id: string;
  member_id: string;
  mode: ClaimMode;
  status: ClaimStatus;
  buddy_claim_id: string | null;
  checkout_clicked_at: string | null;
  created_at: string;
};

export type DropInterestRow = {
  id: string;
  drop_id: string;
  member_id: string;
  note: string | null;
  created_at: string;
};

export type ReactionEmoji = "wave" | "fire" | "flex" | "matcha";

export type ClassConnectionRow = {
  id: string;
  drop_id: string;
  from_member_id: string;
  to_member_id: string;
  created_at: string;
};

export type BuddyMessageRow = {
  id: string;
  drop_id: string;
  pair_key: string;
  sender_member_id: string;
  body: string;
  created_at: string;
};

export type FeedReactionRow = {
  id: string;
  drop_id: string;
  target_member_id: string;
  reactor_member_id: string;
  emoji: ReactionEmoji;
  created_at: string;
};

export type FeedCommentRow = {
  id: string;
  drop_id: string;
  target_member_id: string;
  author_member_id: string;
  body: string;
  created_at: string;
};

export type SmsLogRow = {
  id: string;
  studio_id: string | null;
  to_phone: string;
  body: string;
  is_dry_run: boolean;
  created_at: string;
};

export type Database = {
  public: {
    Tables: {
      studios: {
        Row: StudioRow;
        Insert: {
          id?: string;
          owner_id: string;
          name: string;
          slug: string;
          avg_dropin_price?: number;
          default_checkout_url: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          name?: string;
          slug?: string;
          avg_dropin_price?: number;
          default_checkout_url?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      members: {
        Row: MemberRow;
        Insert: {
          id?: string;
          studio_id: string;
          first_name: string;
          phone_e164: string;
          experience_level: ExperienceLevel;
          vibe_tag: VibeTag;
          avatar_color?: AvatarColor;
          sms_opt_in?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          studio_id?: string;
          first_name?: string;
          phone_e164?: string;
          experience_level?: ExperienceLevel;
          vibe_tag?: VibeTag;
          avatar_color?: AvatarColor;
          sms_opt_in?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      drops: {
        Row: DropRow;
        Insert: {
          id?: string;
          studio_id: string;
          class_name: string;
          instructor_name: string;
          starts_at: string;
          spots_total: number;
          spots_claimed?: number;
          checkout_url: string;
          status?: DropStatus;
          created_at?: string;
        };
        Update: {
          id?: string;
          studio_id?: string;
          class_name?: string;
          instructor_name?: string;
          starts_at?: string;
          spots_total?: number;
          spots_claimed?: number;
          checkout_url?: string;
          status?: DropStatus;
          created_at?: string;
        };
        Relationships: [];
      };
      claims: {
        Row: ClaimRow;
        Insert: {
          id?: string;
          drop_id: string;
          member_id: string;
          mode: ClaimMode;
          status: ClaimStatus;
          buddy_claim_id?: string | null;
          checkout_clicked_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          drop_id?: string;
          member_id?: string;
          mode?: ClaimMode;
          status?: ClaimStatus;
          buddy_claim_id?: string | null;
          checkout_clicked_at?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      drop_interests: {
        Row: DropInterestRow;
        Insert: {
          id?: string;
          drop_id: string;
          member_id: string;
          note?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          drop_id?: string;
          member_id?: string;
          note?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      class_connections: {
        Row: ClassConnectionRow;
        Insert: {
          id?: string;
          drop_id: string;
          from_member_id: string;
          to_member_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          drop_id?: string;
          from_member_id?: string;
          to_member_id?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      buddy_messages: {
        Row: BuddyMessageRow;
        Insert: {
          id?: string;
          drop_id: string;
          pair_key: string;
          sender_member_id: string;
          body: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          drop_id?: string;
          pair_key?: string;
          sender_member_id?: string;
          body?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      feed_reactions: {
        Row: FeedReactionRow;
        Insert: {
          id?: string;
          drop_id: string;
          target_member_id: string;
          reactor_member_id: string;
          emoji: ReactionEmoji;
          created_at?: string;
        };
        Update: {
          id?: string;
          drop_id?: string;
          target_member_id?: string;
          reactor_member_id?: string;
          emoji?: ReactionEmoji;
          created_at?: string;
        };
        Relationships: [];
      };
      feed_comments: {
        Row: FeedCommentRow;
        Insert: {
          id?: string;
          drop_id: string;
          target_member_id: string;
          author_member_id: string;
          body: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          drop_id?: string;
          target_member_id?: string;
          author_member_id?: string;
          body?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      sms_logs: {
        Row: SmsLogRow;
        Insert: {
          id?: string;
          studio_id?: string | null;
          to_phone: string;
          body: string;
          is_dry_run?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          studio_id?: string | null;
          to_phone?: string;
          body?: string;
          is_dry_run?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      claim_and_match_drop: {
        Args: {
          p_drop_id: string;
          p_member_id: string;
          p_mode: string;
        };
        Returns: ClaimRow[];
      };
      connect_with_buddy_on_drop: {
        Args: {
          p_drop_id: string;
          p_member_id: string;
          p_target_member_id: string;
        };
        Returns: ClaimRow[];
      };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
