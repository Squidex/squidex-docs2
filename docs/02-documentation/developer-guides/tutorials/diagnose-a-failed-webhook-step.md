# Diagnose a failed Webhook step in Squidex

An editor publishes new museum opening hours, but the receiving application still shows yesterday’s hours. In Squidex, a successful simulation can tell you the publication matched the rule. To find out whether the destination acknowledged the POST, open the actual flow and inspect its **Webhook** step.

This walkthrough uses the Flow editor in self-hosted Squidex **7.24.0**. You need access to **Rules**, **Logs** and **Simulator**, a disposable app, and a receiver where you can test a failing and a successful response.

## 1. Set up two publications

In your test app, publish a schema called `visitor-notices` with one string field, `hours`. Create two draft items before enabling the rule. Give the first one the value `09:00` and the second `10:00`. Keep the second in draft until the last step.

In **Rules**, create a rule called **Publish museum hours**. Set **when** to **Content changed** and select **Trigger on all content events**. Under **then**, add a **Webhook** step. Use **POST**, set the URL to your failing test destination, and enter `{"testCase":"museum-hours"}` as the payload. Save the enabled rule. With this setting, creating or editing other content can also produce runs. Using two existing drafts makes the two publications easier to find.

![Flow editor showing the Content changed trigger, the Webhook step, and the rule controls.](/assets/diagnose-a-failed-webhook/01-rule.jpg)

## 2. Read the failed attempt

Publish the first draft. On the rule card, open **Logs**, refresh **Events**, and expand the `VisitorNoticesPublished` row for that publication. Expand **Webhook** and select **Attempt #1**. If the step shows zero attempts, refresh after the scheduled run.

In the example below, the flow was **Pending** with a time under **Next**. The **Webhook** row showed **Cancelled** for the step, while the flow still had a retry scheduled. **Error** reported HTTP **402**, and **Output** contained the HTTP request and response. The URL ended in `/503`. The actual response line recorded `402 PaymentRequired`. When diagnosing an incident, use the response the receiver returned. The time under **Next** tells you when another attempt is scheduled.

![The pending flow has a scheduled retry, and its first Webhook attempt reports HTTP 402.](/assets/diagnose-a-failed-webhook/02-attempt.jpg)

## 3. Use Simulator to inspect the match

From the same rule card, open **Simulator** and select **Simulate**. Expand the `VisitorNoticesPublished` result, its **Webhook** step and **Attempt #1**. Check the destination and test payload in **Output**. The line `Skipped: Running in simulation mode` explains why this step can succeed even when the receiver is unavailable. It prepares the HTTP request and skips the network call. Return to **Logs** for the delivery result.

![The matching publication in Simulator shows the Webhook output and the skipped network call.](/assets/diagnose-a-failed-webhook/03-simulator.jpg)

## 4. Verify the fix with a fresh publication

Change the Webhook URL to your working test destination and save the rule. Publish the second draft. In **Logs**, open the newer `VisitorNoticesPublished` row and inspect **Webhook → Attempt #1**.

In this run the flow and the step both showed **Completed**. **Output** showed the corrected destination and `HTTP/1.1 204 NoContent`. There was no next run scheduled. That confirms the receiver acknowledged this particular POST. For a production incident, also check the updated hours in the receiving application.

![Two excerpts from the successful attempt show Completed and the HTTP 204 response from the corrected destination.](/assets/diagnose-a-failed-webhook/04-success.jpg)

The earlier failure still had a retry scheduled after the new publication succeeded. In this disposable app we cancelled that earlier event and verified its **Next** cleared. For a real publication, check whether the receiver still needs the original change before cancelling or replaying it.
