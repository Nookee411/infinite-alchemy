import { Schema } from "effect"

export const CursorPrefixes = {
  Elements: "elements"
} as const

export type CursorPrefix = typeof CursorPrefixes[keyof typeof CursorPrefixes]

export const getCursorSchema = (prefix: CursorPrefix | (string & {})) => {
  return Schema.transform(
    Schema.String,
    Schema.Number,
    {
      strict: true,
      decode: (fromA) => {
        return Number(
          Buffer.from(fromA.replace(`${prefix}_`, ""), "base64url").toString(
            "utf-8"
          )
        )
      },
      encode: (toA) => {
        return `${prefix}_${Buffer.from(toA.toString(), "utf-8").toString("base64url")}`
      }
    }
  )
}
