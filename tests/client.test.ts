import { expect, test } from "bun:test"

import { make } from "../src/index.js"

function stub(respond: (request: Request) => Response | Promise<Response>) {
  return Object.assign(
    async (input: RequestInfo | URL, init?: RequestInit) => respond(new Request(input, init)),
    globalThis.fetch,
  )
}

test("authoring requests carry the token, idempotency key and JSON body", async () => {
  const instrument = {
    identityPolicy: "attributed",
    instrumentId: "instrument_one",
    state: "draft",
    title: "Team survey",
  }
  const api = make({
    baseUrl: "https://service.invalid/mondo/",
    headers: { Authorization: "Bearer token" },
    fetch: stub(async (request) => {
      expect(request.method).toBe("POST")
      expect(new URL(request.url).pathname).toBe("/mondo/instruments")
      expect(request.headers.get("Authorization")).toBe("Bearer token")
      expect(request.headers.get("Idempotency-Key")).toBe("key-1")
      expect(request.headers.get("Content-Type")).toBe("application/json;charset=utf-8")
      expect(await request.json()).toEqual({ title: "Team survey", identityPolicy: "attributed" })
      return Response.json(instrument, { status: 201 })
    }),
  })
  const response = await api.createInstrument(
    { title: "Team survey", identityPolicy: "attributed" },
    { headers: { "Idempotency-Key": "key-1" } },
  )
  expect(response.status).toBe(201)
  expect(response.data).toEqual(instrument)
})

test("problem responses are returned, not thrown", async () => {
  const problem = {
    code: "not_found",
    detail: "No such instrument",
    retryable: false,
    status: 404,
    title: "Not found",
    type: "about:blank",
  }
  const api = make({
    baseUrl: "https://service.invalid",
    fetch: stub((request) => {
      expect(new URL(request.url).pathname).toBe("/instruments/a%2Fb")
      return new Response(JSON.stringify(problem), {
        status: 404,
        headers: { "Content-Type": "application/problem+json" },
      })
    }),
  })
  const response = await api.getInstrument("a/b")
  if (response.status !== 404) throw new Error("Expected 404")
  expect(response.data.code).toBe("not_found")
})

test("page parameters are sent in the query", async () => {
  const api = make({
    baseUrl: "https://service.invalid",
    fetch: stub((request) => {
      expect(new URL(request.url).search).toBe("?first=10&after=cursor")
      return Response.json({}, { status: 200 })
    }),
  })
  expect((await api.listMyInvitations({ first: 10, after: "cursor" })).status).toBe(200)
})

test("link requests carry the link credential", async () => {
  const api = make({
    baseUrl: "https://service.invalid",
    fetch: stub((request) => {
      expect(new URL(request.url).pathname).toBe("/link/invitation")
      expect(request.headers.get("Mondo-Link")).toBe("secret")
      return Response.json({}, { status: 200 })
    }),
  })
  expect((await api.getLinkInvitation({ headers: { "Mondo-Link": "secret" } })).status).toBe(200)
})

test("the invitation form is returned as HTML text", async () => {
  const html = "<!doctype html><title>Mondo</title>"
  const api = make({
    baseUrl: "https://service.invalid",
    fetch: stub(
      () => new Response(html, { headers: { "Content-Type": "text/html;charset=utf-8" } }),
    ),
  })
  expect((await api.getInvitationForm()).data).toBe(html)
})
