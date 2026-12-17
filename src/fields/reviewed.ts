import { PaginatedOctokit } from "../utils.js";
import type { REQUIRED_FIELDS } from "../fieldconfig.js";

/**
 * Whether anyone has reviewed the PR, maintainer or not, so maintainers can pick up
 * PRs that already have a review first. The PR author's own reviews, bots' reviews
 * and hidden (minimized) reviews don't count. Approval Status, by contrast, only
 * counts reviews by people who can push to the repository.
 */
export const getReviewed: typeof REQUIRED_FIELDS["Reviewed"]["getValue"] = async (octokit: PaginatedOctokit, pr: any) => {
    const author = (pr.author?.login ?? "").toLowerCase();
    for (const review of pr.reviews?.nodes ?? []) {
        const reviewer = review?.author;
        if (!reviewer || review.isMinimized) {
            continue; // a deleted account, or a hidden review
        }
        const login: string = reviewer.login ?? "";
        if (reviewer.__typename === "Bot" || login.endsWith("[bot]")) {
            continue;
        }
        if (login.toLowerCase() !== author) {
            return "Reviewed";
        }
    }
    return "Not Reviewed";
}
