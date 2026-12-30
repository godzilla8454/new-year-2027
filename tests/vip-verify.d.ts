// Types for the plain-JS Netlify Function imported by vip-verify.test.ts.
// Keep this out of netlify/functions: Netlify treats every script there as a
// function, and "vip-verify.d" is not a valid function name, so the deploy fails.
declare module '*/netlify/functions/vip-verify.mjs' {
  export function handler(event: unknown): Promise<{ statusCode: number; headers: Record<string, string>; body: string }>
}
