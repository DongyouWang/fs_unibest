/** 聊天消息 */
export interface ChatMessage {
  id: number
  role: 'user' | 'assistant'
  content: string
  /** 消息时间 HH:mm */
  time: string
}
