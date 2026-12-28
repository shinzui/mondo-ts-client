# mondo-ts-client

TypeScript client for the mondo-api API. The pinned provider commit and schema inputs are in [openapi-source.json](openapi-source.json).

[Provider](mori://shinzui/mondo)

```ts
import { make } from "mondo-ts-client"

const api = make({
  baseUrl: "https://service.example",
  headers: { Authorization: `Bearer ${token}` },
})
const result = await api.createInstrument(
  { title: "Team survey", identityPolicy: "attributed" },
  { headers: { "Idempotency-Key": crypto.randomUUID() } },
)
if (result.status === 201) console.log(result.data.instrumentId)
```

## Headers

The generated signatures leave out header parameters, so the compiler does not ask for them. Pass them in the last argument:

- `Idempotency-Key` is required by most operations that change data. Reuse the same key when retrying a request.
- `Mondo-Link` carries a link holder's credential on the `/link/*` operations, which take no bearer token.

## Scope

This client covers `docs/openapi.json`. The separate public form endpoint, `docs/openapi-public.json`, is not included.

Run `nix develop`, then `just install`, `just generate`, and `just check`.
