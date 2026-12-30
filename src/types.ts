/** Message shape returned by the server after successful VIP verification. */
export interface VipMessage {
  title: string
  body: string
  signature: string
}

export type Phase =
  | 'loading'
  | 'welcome'
  | 'greeting'
  | 'birthday'
  | 'celebration'
