// Kept in sync by hand with client/src/types.ts (see README).
export interface Message {
  type: 'message';
  text: string;
  sender?: string;
  timestamp: number;
}
