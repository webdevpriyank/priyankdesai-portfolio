---
title: "Idempotency Keys Explained: How to Prevent Double Charges in Payment APIs"
slug: idempotency-keys-payment-apis
excerpt: Network retries are inevitable; double charges shouldn't be. How idempotency keys work, how to implement them safely with a database, and the edge cases most implementations miss.
metaTitle: "Idempotency Keys: Prevent Double Charges in Payment APIs"
metaDescription: What idempotency keys are, why payment APIs need them, and how to implement them with a database — race conditions, key expiry and payload checks included.
tags: Fintech, Payments, Engineering
cover: /images/blog/idempotency-keys-payment-apis.jpg
coverAlt: Illustration of two duplicate API requests carrying the same key resolving to a single charge
---

A user taps **Pay**. The request reaches your server, the charge succeeds — and then the mobile network drops before the response gets back. The app sees a timeout and retries. Without protection, the user is charged twice.

This is not an edge case. On mobile networks, timeouts and retries happen constantly. **Idempotency keys** are the standard technique for making retries safe, and every API that moves money should support them.

## What does idempotent mean?

An operation is **idempotent** if performing it multiple times has the same effect as performing it once.

- `GET /orders/42` — idempotent. Reading twice changes nothing.
- `PUT /users/7/email` with the same value — idempotent. The end state is the same.
- `POST /payments` — **not** idempotent by default. Each call creates a new payment.

An idempotency key makes a non-idempotent operation like `POST /payments` safe to retry.

## How idempotency keys work

1. The **client** generates a unique key (typically a UUID) for each logical operation — for example, one key per checkout attempt.
2. The client sends it with the request, commonly in an `Idempotency-Key` HTTP header. This convention is used by major payment providers and is being standardised by the IETF.
3. The **server** records the key along with the result of the first request.
4. If a request with the same key arrives again, the server **returns the stored result instead of repeating the operation**.

![Sequence diagram: the first request with key K1 creates a charge; a retry with the same key K1 returns the saved response without charging again](/images/blog/idempotency-sequence.svg)

The critical rule: **the client must reuse the same key when retrying the same operation**, and generate a new key for a genuinely new operation.

## Implementing idempotency keys

Here is a simplified implementation in TypeScript using a relational database. The same approach works in any language.

### 1. Store keys in a table with a unique constraint

```sql
CREATE TABLE idempotency_keys (
  idempotency_key VARCHAR(255) NOT NULL,
  user_id         VARCHAR(64)  NOT NULL,
  request_hash    CHAR(64)     NOT NULL,
  status          VARCHAR(16)  NOT NULL, -- 'processing' | 'completed'
  response_code   INT          NULL,
  response_body   JSON         NULL,
  created_at      TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, idempotency_key)
);
```

Scoping keys per user (or per API client) prevents one customer's key from colliding with another's.

### 2. Claim the key atomically before doing any work

```ts
import { createHash } from "crypto";

export async function createPayment(req: Request, userId: string) {
  const key = req.headers.get("Idempotency-Key");
  if (!key) return json(400, { error: "Idempotency-Key header is required" });

  const body = await req.json();
  const requestHash = createHash("sha256").update(JSON.stringify(body)).digest("hex");

  // Try to claim the key. The primary key makes this atomic:
  // only one concurrent request can insert it.
  const claimed = await db.tryInsert("idempotency_keys", {
    idempotency_key: key,
    user_id: userId,
    request_hash: requestHash,
    status: "processing",
  });

  if (!claimed) {
    const existing = await db.find("idempotency_keys", { user_id: userId, idempotency_key: key });

    if (existing.request_hash !== requestHash) {
      return json(422, { error: "Idempotency-Key reused with a different request" });
    }
    if (existing.status === "processing") {
      return json(409, { error: "A request with this key is still in progress" });
    }
    return json(existing.response_code, existing.response_body); // replay
  }

  // First time we've seen this key: do the real work.
  const payment = await paymentProvider.charge(body);
  const response = { id: payment.id, status: payment.status };

  await db.update(
    "idempotency_keys",
    { user_id: userId, idempotency_key: key },
    { status: "completed", response_code: 201, response_body: response }
  );

  return json(201, response);
}
```

`db.tryInsert`, `db.find` and `paymentProvider.charge` stand in for your own data layer and payment provider client.

### 3. Pass the key downstream

If you call a payment provider that supports idempotency keys, **forward a key derived from yours**. That protects you if your own server crashes after the provider charged the card but before you saved the result.

## The edge cases most implementations miss

**Concurrent duplicates.** Two identical requests can arrive milliseconds apart. Checking "does this key exist?" and then inserting is a race condition. Rely on a database unique constraint (or an atomic operation) to claim the key.

**Same key, different payload.** If a client reuses a key with a different amount, replaying the old response would be wrong. Store a hash of the request and reject mismatches.

**Crashes mid-operation.** If the server dies while a key is `processing`, the key can stay stuck. Add a timeout after which a processing key can be safely re-examined — ideally by checking the payment provider for the true outcome.

**Which responses to store.** Store the final outcome of the business operation, whether success or a business failure such as "card declined". Do not permanently store transient errors like a temporary database outage, or the client can never succeed by retrying.

**Key expiry.** Keys do not need to live forever. Many systems keep them for around 24 hours — long enough to cover realistic retry windows — then clean them up.

**Client discipline.** Generate the key when the user starts the action, persist it across retries (including app restarts if possible), and only create a new key for a new action.

## Idempotency is part of UX

Server-side idempotency is what makes a calm, trustworthy payment experience possible. When the backend guarantees retries are safe, the app can retry automatically on timeouts and show users a single, accurate result. For the interface side of this, see [designing payment flows users trust](/blog/designing-payment-flows-users-trust).

## Frequently asked questions

### Are idempotency keys only for payments?

No. They are useful for any operation that must not happen twice: creating orders, sending money transfers, issuing refunds, sending notifications or provisioning resources.

### Should the client or the server generate the key?

The client. Only the client knows whether a request is a retry of the same action or a new action.

### What status code should a replayed request return?

The same status code and body as the original request, so the client handles it exactly as if the first response had arrived.

---

Idempotency is one of those engineering details users never see — until it is missing. If you are building payment or fintech infrastructure and want a review of your API design, [get in touch](/#contact).
