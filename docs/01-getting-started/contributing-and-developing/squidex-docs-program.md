---
description: Earn Money by Improving Squidex Documentation.
---

# Squidex Docs Program

### Programme Overview

Squidex Docs is our knowledge-base for the community. If you're a technical writer looking for assignments, you've come to the right place. We pay great rates for your articles!

Thank you for contributing to Squidex. We look forward to reading your articles!

### Programme Rules

* Articles must be in English, with proper spelling and grammar.
* You must submit original content. Do not plagiarize from other Squidex Docs or other sites.
* Articles that need extensive editing or have technical errors won't be accepted.
* Articles submitted to Squidex are not exclusive to Squidex Docs. You can republish your article elsewhere after submission.
* After payment, the content becomes the property of Squidex. We may reuse the content as needed or rewrite it to improve readability.
* Do not mention other providers that offer similar services to Squidex, except for feature comparisons.
* Samples for a client integration should be avoided.
* Samples must be in typescript, if really needed.
* Samples should not contain specific technology, such as SqlLite or databases in general, because it is too specific.

### Payments and Rates

* We base payments on the amount of original writing, **excluding code blocks**.
* We may edit articles for clarity and the length may change significantly during the editing process.
* We review your account for payment eligibility.
* We pay using paypal for payments.
* We pay using bank transfer for payments above **$400** if requested.
* These payment rates are guidelines; we evaluate each article individually.
* If you want the highest payment for your article, we recommend these resources:

### New Articles

New articles that are ready to publish **without editing by Squidex** are eligible for the highest payments.

* New articles greater than 1,500 words are eligible for up to **$400**.
* New articles between 750 and 1,500 words are eligible for up to **$50**.
* New articles less than 750 words are eligible for up to **$20**.

### Article Updates

With pre-approval, we pay 50% of the new article rate for updates to existing articles. Updates should contain significant new information and should not plagiarize the original article.

### Technical Summaries

We may choose to accept technical summaries at 50% of the new article rate on a case-by-case basis. Technical summaries are incomplete articles that summarize a technical solution but do not comply with our style guide. Technical summaries require editing by our team before publishing. If you are a subject-matter expert on a particular topic, consider submitting a technical summary for us to review.

### Permitted Topics

Users reading your articles are primarily interested in server administration and applications. Therefore, our documentation library consists of these major categories:

* **Installation Guides** These are step-by-step installation and configuration instructions.
* **Quick-Start Guides** These are useful for users who want to use a tutorial on how to build a blog or similar application using Squidex.
* **Best Practices** These are short documents that explain the best way to complete a particular task, especially how to gain the best performance with Squidex.
* **Troubleshooting Guides** These are step-by-step instructions to resolve common problems.
* **Content Modelling Guides** These are instructions on how to model a use case, e.g. a hotel information portal or ticketing system with Squidex.
* **Frequently Asked Questions** These are common questions with short answers, rarely more than one paragraph and link to other documents as much as possible.

### Submission Process

There are six steps to the article submission process. Please save a local copy of your article before submitting it for review.

1. Please write your article in Markdown.
2. After you have edited and tested your article, send the article to [sebastian@squidex.io](mailto:sebastian@squidex.io) to prove that you've written the article.
3. Create a pull request to the [Squidex Docs repository](https://github.com/squidex/squidex-docs2) at Github.
4. We perform an initial screening for spelling, formatting, grammar, plagiarism and topic suitability. This review may take several days. We will contact you through Github and ask for changes, if necessary.
5. We perform a full technical review of articles that pass the initial screening. We test all the steps exactly as written. For the article to be accepted, it must pass this test without errors. Depending on the number of pending submissions, the process may take a few weeks.
6. If we approve the article, we will send you a payment proposal.

:::info Screenshots

If your article needs screenshots, do not capture them by hand. The documentation uses a scripted,
reproducible screenshot harness so images stay consistent and their annotations never drift.

Always generate screenshots against a local Squidex running the **latest Docker version** — use the
`docker-compose.yml` bundled in the `screenshots/` folder — and **never against Squidex Cloud**, which
can run an older version and would give you outdated screenshots. See
[Creating Screenshots](creating-screenshots.md) for the full workflow.

:::
