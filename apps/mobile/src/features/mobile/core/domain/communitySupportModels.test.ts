import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DEFAULT_CREATE_POST_DRAFT,
  HELP_FAQ_ITEMS,
  MAX_COMMUNITY_IMAGE_BYTES,
  STARTER_COMMUNITY_POSTS,
  STARTER_FEEDBACK_ITEMS,
  filterAndSortCommunityPosts,
  filterAndSortFeedbackItems,
  filterHelpFaqs,
  validateCommunityCommentInput,
  validateCommunityPostDraft,
  validateFeedbackSubmissionInput,
  validatePostImageAttachment,
  validateSupportTicketInput,
} from "./communitySupportModels.ts";

describe("communitySupportModels domain rules", () => {
  it("validates create post title, body boundaries, safety keywords, and attachment limits", () => {
    assert.equal(
      validateCommunityPostDraft({
        ...DEFAULT_CREATE_POST_DRAFT,
        title: "Hi",
        body: "Too short",
      }).valid,
      false,
    );

    assert.equal(
      validateCommunityPostDraft({
        ...DEFAULT_CREATE_POST_DRAFT,
        title: "Valid Clean Title",
        body: "Contains blocked phishing keyword right here.",
      }).valid,
      false,
    );

    const valid = validateCommunityPostDraft({
      ...DEFAULT_CREATE_POST_DRAFT,
      title: "  AMOLED Pixel Setup Guide  ",
      body: "Detailed 4K glass wallpaper setup with matching minimal calendar widget.",
      deviceTag: "Pixel 9 Pro",
    });
    assert.equal(valid.valid, true);
    if (valid.valid) {
      assert.equal(valid.normalized.title, "AMOLED Pixel Setup Guide");
      assert.equal(valid.normalized.deviceTag, "Pixel 9 Pro");
    }

    assert.equal(
      validatePostImageAttachment({
        sizeBytes: 1024 * 500,
        mimeType: "image/webp",
      }).valid,
      true,
    );
    assert.equal(
      validatePostImageAttachment({
        sizeBytes: MAX_COMMUNITY_IMAGE_BYTES + 1,
        mimeType: "image/jpeg",
      }).valid,
      false,
    );
    assert.equal(
      validatePostImageAttachment({
        sizeBytes: 1024,
        mimeType: "image/gif",
      }).valid,
      false,
    );
  });

  it("filters moderated/hidden posts and sorts trending vs latest cleanly", () => {
    const visible = filterAndSortCommunityPosts(STARTER_COMMUNITY_POSTS, {
      category: "All",
      query: "",
      sort: "trending",
      hiddenIds: ["post-obsidian-glass-setup"],
    });
    assert.equal(
      visible.some((p) => p.id === "post-obsidian-glass-setup"),
      false,
    );
    assert.equal(visible.length, STARTER_COMMUNITY_POSTS.length - 1);

    const tutorials = filterAndSortCommunityPosts(STARTER_COMMUNITY_POSTS, {
      category: "Tutorial",
      query: "HyperOS",
      sort: "latest",
    });
    assert.equal(tutorials.length, 1);
    assert.equal(tutorials[0]?.id, "post-hyperos-control-guide");
  });

  it("validates comments, support tickets, FAQs filtering, and feedback submissions", () => {
    assert.equal(validateCommunityCommentInput("x").valid, false);
    assert.equal(
      validateCommunityCommentInput("Trying phishing link here").valid,
      false,
    );
    assert.equal(
      validateCommunityCommentInput("Super clean icon layout!").valid,
      true,
    );

    const badTicket = validateSupportTicketInput({
      topic: "Purchase / Order Issue",
      subject: "Help",
      description: "short",
      contactEmail: "bad-email",
    });
    assert.equal(badTicket.valid, false);

    const okTicket = validateSupportTicketInput({
      topic: "Purchase / Order Issue",
      subject: "UPI Order Pending Confirmation",
      description:
        "Completed UPI payment on Pixel 9 Pro and order shows pending in history.",
      contactEmail: "vignesh@example.com",
      orderRefId: "ORD-TEST-1001",
    });
    assert.equal(okTicket.valid, true);

    const faqMatches = filterHelpFaqs(HELP_FAQ_ITEMS, {
      category: "Payments & Credits",
      query: "idempotency",
    });
    assert.equal(faqMatches.length, 1);

    assert.equal(
      validateFeedbackSubmissionInput({
        category: "Feature Request",
        title: "Ok",
        details: "Short",
        rating: 6,
      }).valid,
      false,
    );

    const sortedFeedback = filterAndSortFeedbackItems(STARTER_FEEDBACK_ITEMS, {
      category: "All",
      query: "",
      sort: "votes",
    });
    assert.ok(sortedFeedback[0]!.votesCount >= sortedFeedback[1]!.votesCount);
  });
});
