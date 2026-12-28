import { make } from "../src/index.js"

const api = make({ baseUrl: "http://localhost" })
// @ts-expect-error required path parameter
void api.getInstrument()
// @ts-expect-error required body field
void api.createInstrument({ title: "Team survey" })

async function example() {
  const result = await api.getInstrument("one")
  if (result.status === 404) {
    const code: string = result.data.code
    // @ts-expect-error wrong status branch
    void result.data.instrumentId
    return code
  }
  if (result.status === 200) return result.data.instrumentId
  return undefined
}
void example
