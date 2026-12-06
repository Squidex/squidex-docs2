# Diagnose a failed webhook in Squidex Cloud

A rule can show **Success** in **Simulator** while its webhook shows **Retry** in **Logs**. Use Simulator to check which content event matches and what request Squidex prepares. Use Logs to see what happened when Squidex sent it. The steps below produce a failed delivery on purpose, then test a different destination with a fresh event.

## 1. Configure a repeatable test

1. In a test app, create and publish a schema named `webhook-probe` with one string field named `title`.
2. Open **Rules → New Rule** and choose **Content changed** for **If**. Leave **Trigger on all content events** unchecked. Under **Schemas**, click **+**, select `webhook-probe`, and enter `event.type == 'Created'` in the condition beside it. Saving an existing item generates a different event, so use a new item for each test.
3. Under **then**, select **Webhook**. The action appears as **Send webhook**. Set the method to **POST** and the URL to `https://httpbin.org/status/503`. Set **Payload** to `{"probe":"squidex-docs-demo"}` and **Payload Type** to `application/json`. Leave custom headers and the secret empty. Save the rule. On the **Rules** card, use the pencil beside **Unnamed Rule** to name it **Content delivery probe** and check that the switch is on.

HTTPBin is a public test service. The request body contains only the test value. Squidex can still add HTTP headers. You can use a receiver you control for a private test. Configure one URL to return 503 and another to return 204.

![The enabled Content delivery probe card connects Content changed to Send webhook and offers Logs and Simulator.](/assets/diagnose-a-failed-webhook/01-rule.jpg)

*The rule card provides both views of this one webhook.*

## 2. Read the failed delivery

Create an item in `webhook-probe` with the title `replay-check-503` and click **Save**. Leave it in **Draft**. Creating it already triggers the rule.

On the rule card, open **Logs**. In **Events**, click **Refresh** if needed, then click the gear on the `WebhookProbeCreated` row. In this run the row showed **Retry**. Under **Last Invocation**, it showed **Failed**, **Attempts: 1** and **Next: in 4 minutes**. The response contained `HTTP/1.1 503 ServiceUnavailable`. The last POST received a 503, and Squidex had scheduled another attempt. The countdown depends on when you open the row.

![Expanded Events row showing Retry, a Failed last invocation, one attempt, the next attempt in four minutes, and Cancel and Enqueue.](/assets/diagnose-a-failed-webhook/02-attempt.jpg)

*Last Invocation describes the completed attempt. Next tells you whether another one is scheduled.*

Click **Cancel**, then **Yes** to stop the scheduled retry. The row changes to **Cancelled**. Cancelling prevents a future attempt. The original 503 remains part of what happened.

### If the result looks different

- **No matching row.** Both **Rules** and **Events** have a **Refresh** button. Refresh **Events**. Check that the rule is on, the correct schema is selected, and you created an item. When two rows share an event name, use the creation time and the destination URL in **Description** to distinguish them.

- **Unexpected status.** Read the **Response** status line under **Last Invocation**. During setup, an endpoint with `503` in its path returned 402. Switch to a reachable endpoint you control and create a fresh item. If a production request times out, check the receiver’s records for its replay ID before you enqueue it again.

## 3. Check the trigger in Simulator

Open **Simulator** on the same rule card and click **Simulate**. In the test, `WebhookProbeCreated` showed **Success**, while `RuleUpdated` showed **Skipped** with `WrongEventForTrigger`. Open the matching row with its gear. **Event** shows the stored event, **Enriched Event** shows the data available to the condition, and **Action Data** shows the prepared webhook settings. Check the URL and the fixed body here before generating more traffic.

![Simulator lists a successful WebhookProbeCreated match above RuleUpdated and RuleCreated rows skipped with WrongEventForTrigger.](/assets/diagnose-a-failed-webhook/03-simulator.jpg)

*Simulator evaluates recent events against the current rule. It does not send the POST.*

## 4. Test the new URL with a new event

Edit **Send webhook**, change only the URL to `https://httpbin.org/status/204`, and save the rule. Create a second item named `replay-check-204` and click **Save**. Open **Logs** again and inspect the newer `WebhookProbeCreated` row. Both rows share the event name and the fixed body. Use their creation times and the request URLs to tell them apart.

In the second run, **Last Invocation** showed **Success**, **Attempts: 1**, and a blank **Next**. The request showed the new URL and the same JSON body. The response read `HTTP/1.1 204 NoContent`. That confirms the test service acknowledged this POST.

![Two excerpts from the same event: Success on one attempt and HTTP/1.1 204 NoContent.](/assets/diagnose-a-failed-webhook/04-success.jpg)

*Two excerpts from the same event: Success on one attempt and HTTP/1.1 204 NoContent.*

**Enqueue** schedules the existing job again, using the URL and body Squidex stored for that event. Use it when the original destination has recovered and you want to deliver that same request. After changing a URL or payload, create a new matching event to exercise the new settings. [How Squidex stores and executes rule jobs](https://docs.squidex.io/02-documentation/concepts/rules#workflow)

For production receivers, assume a request can arrive twice. A receiver might save a change and then time out while replying. Give each intended change an identifier that stays the same across retries. Record the identifier and apply the change in one transaction. If the identifier is already recorded, acknowledge the repeat without applying it again. A content ID alone would also match later edits to the same item. The constant body used here deliberately omits identifiers, so it is suitable only for testing delivery.
