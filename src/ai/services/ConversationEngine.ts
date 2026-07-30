export interface ConversationMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
}

export class ConversationEngine {
  private conversations: Map<string, ConversationMessage[]> = new Map();

  public getHistory(sessionId: string): ConversationMessage[] {
    return this.conversations.get(sessionId) || [];
  }

  public addMessage(sessionId: string, message: Omit<ConversationMessage, 'id' | 'timestamp'>): ConversationMessage {
    const history = this.getHistory(sessionId);
    const newMessage: ConversationMessage = {
      ...message,
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      timestamp: Date.now(),
    };
    this.conversations.set(sessionId, [...history, newMessage]);
    return newMessage;
  }

  public clearHistory(sessionId: string): void {
    this.conversations.delete(sessionId);
  }
}

export const conversationEngine = new ConversationEngine();
