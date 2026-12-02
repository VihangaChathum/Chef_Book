import assert from "node:assert/strict";
import test from "node:test";
import { AuthAppError } from "../src/lib/auth/errors.ts";
import {
  createRecipeComment,
  deleteComment,
  listRecipeComments,
  updateComment,
  type CommentsSupabaseClient,
} from "../src/lib/social/comments.ts";
import {
  getRecipeLikesSummary,
  likeRecipe,
  unlikeRecipe,
  type LikesSupabaseClient,
} from "../src/lib/social/likes.ts";
import {
  getConversationThread,
  listConversations,
  sendMessage,
  type MessagesSupabaseClient,
} from "../src/lib/social/messages.ts";
import {
  calculateAverageRating,
  createRecipeReview,
  deleteReview,
  listRecipeReviews,
  updateReview,
  type ReviewsSupabaseClient,
} from "../src/lib/social/reviews.ts";
import {
  validateCommentInput,
  validateCreateReviewInput,
  validateSendMessageInput,
} from "../src/lib/social/validation.ts";

const USER_A = "11111111-1111-4111-8111-111111111111";
const USER_B = "22222222-2222-4222-8222-222222222222";
const RECIPE_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const COMMENT_ID = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const REVIEW_ID = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const MESSAGE_ID = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";

test("validation rejects empty comments, invalid ratings, unowned review image paths, and self-messages", () => {
  assert.throws(
    () => validateCommentInput({ content: "   " }),
    (err: unknown) => err instanceof AuthAppError && err.status === 400,
  );

  assert.throws(
    () => validateCreateReviewInput({ rating: 6 }, USER_A),
    (err: unknown) => err instanceof AuthAppError && err.status === 400,
  );

  assert.throws(
    () =>
      validateCreateReviewInput(
        { rating: 5, imagePath: `${USER_B}/hack.jpg` },
        USER_A,
      ),
    (err: unknown) => err instanceof AuthAppError && err.status === 400,
  );

  assert.throws(
    () =>
      validateSendMessageInput(
        { recipientId: USER_A, content: "Hello me" },
        USER_A,
      ),
    (err: unknown) => err instanceof AuthAppError && err.status === 400,
  );
});

test("comments service supports create, list, owner-only update, and owner-only delete", async () => {
  const mockClient: CommentsSupabaseClient = {
    from: (table) => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({
            data:
              table === "recipes"
                ? { id: RECIPE_ID, is_published: true, author_id: USER_B }
                : { id: COMMENT_ID, author_id: USER_A, recipe_id: RECIPE_ID },
            error: null,
          }),
          order: async () => ({
            data: [
              {
                id: COMMENT_ID,
                recipe_id: RECIPE_ID,
                author_id: USER_A,
                parent_id: null,
                content: "Delicious!",
                created_at: "2026-12-02T00:00:00Z",
                updated_at: "2026-12-02T00:00:00Z",
              },
            ],
            error: null,
          }),
        }),
      }),
      insert: (values) => ({
        select: () => ({
          single: async () => ({
            data: {
              id: COMMENT_ID,
              recipe_id: RECIPE_ID,
              author_id: USER_A,
              parent_id: null,
              content: String(values.content),
              created_at: "2026-12-02T00:00:00Z",
              updated_at: "2026-12-02T00:00:00Z",
            },
            error: null,
          }),
        }),
      }),
      update: (values) => ({
        eq: () => ({
          eq: () => ({
            select: () => ({
              single: async () => ({
                data: {
                  id: COMMENT_ID,
                  recipe_id: RECIPE_ID,
                  author_id: USER_A,
                  parent_id: null,
                  content: String(values.content),
                  created_at: "2026-12-02T00:00:00Z",
                  updated_at: "2026-12-02T00:00:00Z",
                },
                error: null,
              }),
            }),
          }),
        }),
      }),
      delete: () => ({
        eq: () => ({
          eq: async () => ({ error: null }),
        }),
      }),
    }),
  };

  const created = await createRecipeComment(mockClient, RECIPE_ID, USER_A, {
    content: "Delicious!",
  });
  assert.equal(created.content, "Delicious!");

  const list = await listRecipeComments(mockClient, RECIPE_ID);
  assert.equal(list.length, 1);

  const updated = await updateComment(mockClient, COMMENT_ID, USER_A, {
    content: "Updated comment",
  });
  assert.equal(updated.content, "Updated comment");

  await assert.rejects(
    () => updateComment(mockClient, COMMENT_ID, USER_B, { content: "Hack" }),
    (err: unknown) => err instanceof AuthAppError && err.status === 403,
  );

  await assert.rejects(
    () => deleteComment(mockClient, COMMENT_ID, USER_B),
    (err: unknown) => err instanceof AuthAppError && err.status === 403,
  );

  const deleted = await deleteComment(mockClient, COMMENT_ID, USER_A);
  assert.equal(deleted.deletedId, COMMENT_ID);
});

test("likes service prevents duplicate likes and supports unlike", async () => {
  let hasLiked = false;

  const mockClient: LikesSupabaseClient = {
    from: (table) => ({
      select: () => ({
        eq: () => {
          const base = {
            maybeSingle: async () => ({
              data:
                table === "recipes"
                  ? { id: RECIPE_ID, is_published: true }
                  : hasLiked
                    ? { id: "like-1" }
                    : null,
              error: null,
            }),
            eq: () => ({
              maybeSingle: async () => ({
                data: hasLiked ? { id: "like-1" } : null,
                error: null,
              }),
            }),
            then: ((
              onfulfilled?:
                | ((value: { count: number | null; error: null }) => unknown)
                | null,
            ) =>
              Promise.resolve({
                count: hasLiked ? 1 : 0,
                error: null,
              }).then(onfulfilled ?? undefined)) as PromiseLike<{
              count: number | null;
              error: { message?: string; code?: string; status?: number } | null;
            }>["then"],
          };
          return base;
        },
      }),
      insert: () => ({
        select: () => ({
          single: async () => {
            hasLiked = true;
            return { data: { id: "like-1" }, error: null };
          },
        }),
      }),
      delete: () => ({
        eq: () => ({
          eq: async () => {
            hasLiked = false;
            return { error: null };
          },
        }),
      }),
    }),
  };

  const initial = await getRecipeLikesSummary(mockClient, RECIPE_ID, USER_A);
  assert.deepEqual(initial, { likeCount: 0, likedByCurrentUser: false });

  const afterLike = await likeRecipe(mockClient, RECIPE_ID, USER_A);
  assert.deepEqual(afterLike, { likeCount: 1, likedByCurrentUser: true });

  await assert.rejects(
    () => likeRecipe(mockClient, RECIPE_ID, USER_A),
    (err: unknown) => err instanceof AuthAppError && err.status === 409,
  );

  const afterUnlike = await unlikeRecipe(mockClient, RECIPE_ID, USER_A);
  assert.deepEqual(afterUnlike, { likeCount: 0, likedByCurrentUser: false });
});

test("reviews service calculates average rating, prevents duplicates, and cleans up storage on delete", async () => {
  assert.deepEqual(calculateAverageRating([]), {
    averageRating: null,
    reviewCount: 0,
  });
  assert.deepEqual(
    calculateAverageRating([{ rating: 5 }, { rating: 4 }, { rating: 4 }]),
    { averageRating: 4.3, reviewCount: 3 },
  );

  let existingReview: Record<string, unknown> | null = null;
  let removedBucket = "";
  let removedPaths: string[] = [];

  const mockClient: ReviewsSupabaseClient = {
    from: (table) => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({
            data:
              table === "recipes"
                ? { id: RECIPE_ID, is_published: true }
                : existingReview,
            error: null,
          }),
          eq: () => ({
            maybeSingle: async () => ({
              data: existingReview,
              error: null,
            }),
          }),
          order: async () => ({
            data: existingReview
              ? [
                  {
                    id: REVIEW_ID,
                    recipe_id: RECIPE_ID,
                    author_id: USER_A,
                    rating: 5,
                    body: "Amazing!",
                    image_url: null,
                    image_path: `${USER_A}/dish.jpg`,
                    created_at: "2026-12-02T00:00:00Z",
                    updated_at: "2026-12-02T00:00:00Z",
                  },
                ]
              : [],
            error: null,
          }),
        }),
      }),
      insert: (values) => ({
        select: () => ({
          single: async () => {
            const row = {
              id: REVIEW_ID,
              recipe_id: RECIPE_ID,
              author_id: USER_A,
              rating: Number(values.rating),
              body: (values.body as string | null) ?? null,
              image_url: (values.image_url as string | null) ?? null,
              image_path: (values.image_path as string | null) ?? null,
              created_at: "2026-12-02T00:00:00Z",
              updated_at: "2026-12-02T00:00:00Z",
            };
            existingReview = row;
            return { data: row, error: null };
          },
        }),
      }),
      update: (values) => ({
        eq: () => ({
          eq: () => ({
            select: () => ({
              single: async () => ({
                data: {
                  id: REVIEW_ID,
                  recipe_id: RECIPE_ID,
                  author_id: USER_A,
                  rating: Number(values.rating ?? 5),
                  body: (values.body as string | null) ?? "Amazing!",
                  image_url: null,
                  image_path: `${USER_A}/dish.jpg`,
                  created_at: "2026-12-02T00:00:00Z",
                  updated_at: "2026-12-02T00:00:00Z",
                },
                error: null,
              }),
            }),
          }),
        }),
      }),
      delete: () => ({
        eq: () => ({
          eq: async () => ({ error: null }),
        }),
      }),
    }),
    storage: {
      from: (bucket) => ({
        remove: async (paths) => {
          removedBucket = bucket;
          removedPaths = paths;
          return { error: null };
        },
      }),
    },
  };

  const created = await createRecipeReview(mockClient, RECIPE_ID, USER_A, {
    rating: 5,
    body: "Amazing!",
    imagePath: `${USER_A}/dish.jpg`,
  });
  assert.equal(created.rating, 5);

  await assert.rejects(
    () =>
      createRecipeReview(mockClient, RECIPE_ID, USER_A, {
        rating: 4,
      }),
    (err: unknown) => err instanceof AuthAppError && err.status === 409,
  );

  const summary = await listRecipeReviews(mockClient, RECIPE_ID);
  assert.equal(summary.averageRating, 5);
  assert.equal(summary.reviewCount, 1);

  const updated = await updateReview(mockClient, REVIEW_ID, USER_A, {
    rating: 4,
  });
  assert.equal(updated.rating, 4);

  const deleted = await deleteReview(mockClient, REVIEW_ID, USER_A);
  assert.equal(deleted.deletedId, REVIEW_ID);
  assert.equal(removedBucket, "review-images");
  assert.deepEqual(removedPaths, [`${USER_A}/dish.jpg`]);
});

test("messages service lists conversations, retrieves private threads, and sends messages", async () => {
  let markedRead = false;

  const sampleMessages = [
    {
      id: MESSAGE_ID,
      sender_id: USER_B,
      recipient_id: USER_A,
      content: "Love your sourdough recipe!",
      is_read: false,
      created_at: "2026-12-02T01:00:00Z",
      sender: {
        id: USER_B,
        username: "chef_luca",
        full_name: "Luca",
        avatar_url: null,
      },
      recipient: {
        id: USER_A,
        username: "chef_maya",
        full_name: "Maya",
        avatar_url: null,
      },
    },
  ];

  const mockClient: MessagesSupabaseClient = {
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => ({
            data: { id: USER_B },
            error: null,
          }),
        }),
        or: () => ({
          order: async () => ({
            data: sampleMessages,
            error: null,
          }),
        }),
      }),
      insert: (values) => ({
        select: () => ({
          single: async () => ({
            data: {
              id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
              sender_id: values.sender_id,
              recipient_id: values.recipient_id,
              content: values.content,
              is_read: false,
              created_at: "2026-12-02T02:00:00Z",
            },
            error: null,
          }),
        }),
      }),
      update: () => ({
        eq: () => ({
          eq: () => ({
            eq: async () => {
              markedRead = true;
              return { error: null };
            },
          }),
        }),
      }),
    }),
  };

  const conversations = await listConversations(mockClient, USER_A);
  assert.equal(conversations.length, 1);
  assert.equal(conversations[0]?.partnerId, USER_B);
  assert.equal(conversations[0]?.unreadCount, 1);

  const thread = await getConversationThread(mockClient, USER_A, USER_B);
  assert.equal(thread.length, 1);
  assert.equal(markedRead, true);

  const sent = await sendMessage(mockClient, USER_A, {
    recipientId: USER_B,
    content: "Thank you!",
  });
  assert.equal(sent.sender_id, USER_A);
  assert.equal(sent.recipient_id, USER_B);
  assert.equal(sent.content, "Thank you!");
});
