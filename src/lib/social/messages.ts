import { AuthAppError, mapSupabaseAuthError } from "../auth/errors.ts";
import type {
  AuthorProfileSummary,
  MessageWithProfiles,
} from "../../types/database.ts";
import { isUuid, validateSendMessageInput } from "./validation.ts";

const MESSAGE_WITH_PROFILES_SELECT =
  "*, sender:profiles!messages_sender_id_fkey(id, username, full_name, avatar_url), recipient:profiles!messages_recipient_id_fkey(id, username, full_name, avatar_url)";

export interface ConversationSummary {
  partnerId: string;
  partner: AuthorProfileSummary | null;
  lastMessage: MessageWithProfiles;
  unreadCount: number;
}

export interface MessagesSupabaseClient {
  from: (table: "profiles" | "messages") => {
    select: (columns: string) => {
      eq: (col: string, val: unknown) => {
        maybeSingle: () => PromiseLike<{
          data: Record<string, unknown> | null;
          error: { message?: string; code?: string; status?: number } | null;
        }>;
      };
      or: (filters: string) => {
        order: (
          col: string,
          opts: { ascending: boolean },
        ) => PromiseLike<{
          data: MessageWithProfiles[] | null;
          error: { message?: string; code?: string; status?: number } | null;
        }>;
      };
    };
    insert: (values: {
      sender_id: string;
      recipient_id: string;
      content: string;
    }) => {
      select: (columns: string) => {
        single: () => PromiseLike<{
          data: MessageWithProfiles | null;
          error: { message?: string; code?: string; status?: number } | null;
        }>;
      };
    };
    update: (values: { is_read: boolean }) => {
      eq: (col: string, val: unknown) => {
        eq: (col: string, val: unknown) => {
          eq: (col: string, val: unknown) => PromiseLike<{
            error: { message?: string; code?: string; status?: number } | null;
          }>;
        };
      };
    };
  };
}

/**
 * Lists all conversations for the authenticated user, grouped by partner and
 * ordered by most recent message. Only includes messages where the user is
 * sender or recipient.
 */
export async function listConversations(
  supabase: MessagesSupabaseClient,
  authenticatedUserId: string,
): Promise<ConversationSummary[]> {
  const { data, error } = await supabase
    .from("messages")
    .select(MESSAGE_WITH_PROFILES_SELECT)
    .or(
      `sender_id.eq.${authenticatedUserId},recipient_id.eq.${authenticatedUserId}`,
    )
    .order("created_at", { ascending: false });

  if (error) {
    throw mapSupabaseAuthError(error);
  }

  const rows = data ?? [];
  const byPartner = new Map<string, ConversationSummary>();

  for (const msg of rows) {
    const isSender = msg.sender_id === authenticatedUserId;
    const partnerId = isSender ? msg.recipient_id : msg.sender_id;
    const partner = isSender ? (msg.recipient ?? null) : (msg.sender ?? null);
    const isUnreadIncoming = !isSender && !msg.is_read;

    const existing = byPartner.get(partnerId);
    if (!existing) {
      byPartner.set(partnerId, {
        partnerId,
        partner,
        lastMessage: msg,
        unreadCount: isUnreadIncoming ? 1 : 0,
      });
    } else if (isUnreadIncoming) {
      existing.unreadCount += 1;
    }
  }

  return Array.from(byPartner.values());
}

/**
 * Retrieves the private message thread between the authenticated user and a
 * specific partner, and marks incoming unread messages as read.
 */
export async function getConversationThread(
  supabase: MessagesSupabaseClient,
  authenticatedUserId: string,
  partnerId: string,
): Promise<MessageWithProfiles[]> {
  if (!isUuid(partnerId)) {
    throw new AuthAppError("Invalid partner user ID.", 400, "BAD_REQUEST");
  }
  if (partnerId === authenticatedUserId) {
    throw new AuthAppError(
      "Cannot open a conversation with yourself.",
      400,
      "BAD_REQUEST",
    );
  }

  const { data, error } = await supabase
    .from("messages")
    .select(MESSAGE_WITH_PROFILES_SELECT)
    .or(
      `and(sender_id.eq.${authenticatedUserId},recipient_id.eq.${partnerId}),and(sender_id.eq.${partnerId},recipient_id.eq.${authenticatedUserId})`,
    )
    .order("created_at", { ascending: true });

  if (error) {
    throw mapSupabaseAuthError(error);
  }

  // Mark incoming messages from this partner as read (RLS allows recipient update).
  await supabase
    .from("messages")
    .update({ is_read: true })
    .eq("recipient_id", authenticatedUserId)
    .eq("sender_id", partnerId)
    .eq("is_read", false);

  return data ?? [];
}

/**
 * Sends a direct message from the authenticated user to another user.
 */
export async function sendMessage(
  supabase: MessagesSupabaseClient,
  authenticatedUserId: string,
  rawInput: unknown,
): Promise<MessageWithProfiles> {
  const { recipientId, content } = validateSendMessageInput(
    rawInput,
    authenticatedUserId,
  );

  const { data: recipient, error: recipientError } = await supabase
    .from("profiles")
    .select("id")
    .eq("id", recipientId)
    .maybeSingle();

  if (recipientError) {
    throw mapSupabaseAuthError(recipientError);
  }
  if (!recipient) {
    throw new AuthAppError("Recipient user not found.", 404, "NOT_FOUND");
  }

  const { data, error } = await supabase
    .from("messages")
    .insert({
      sender_id: authenticatedUserId,
      recipient_id: recipientId,
      content,
    })
    .select(MESSAGE_WITH_PROFILES_SELECT)
    .single();

  if (error || !data) {
    throw mapSupabaseAuthError(
      error ?? { message: "Failed to send message." },
    );
  }

  return data;
}
