export type Tag = "CONFUSED" | "RELATIONSHIP" | "CAREER" | "FAMILY" | "JUST_TALK";
export type Paper = "XUAN" | "KRAFT" | "BLUE";
export type Visibility = "PRIVATE" | "PUBLIC";
export type LetterStatus = "WAITING" | "REPLIED";
export type ReplySource = "HUMAN" | "AI";

export interface LetterReply {
  content: string;
  source: ReplySource;
  createdAt: string;
  readAt: string | null;
}

export interface LetterThanks {
  message: string;
  createdAt: string;
}

export interface LetterView {
  id: string;
  penName: string;
  tag: Tag;
  paper: Paper;
  content: string;
  listenOnly: boolean;
  visibility: Visibility;
  allowAiFallback: boolean;
  status: LetterStatus;
  createdAt: string;
  repliedAt: string | null;
  reply: LetterReply | null;
  thanks: LetterThanks | null;
}

export interface CreateLetterRequest {
  penName: string;
  tag: Tag;
  paper: Paper;
  content: string;
  listenOnly: boolean;
  visibility: Visibility;
  allowAiFallback: boolean;
}

export interface CreateLetterResponse {
  id: string;
  status: LetterStatus;
  visibility: Visibility;
  allowAiFallback: boolean;
  createdAt: string;
}

export interface DrawnLetterView {
  id: string;
  penName: string;
  tag: Tag;
  paper: Paper;
  content: string;
  listenOnly: boolean;
  createdAt: string;
}

export interface DrawLetterResponse {
  letter: DrawnLetterView;
  claimToken: string;
  claimExpiresAt: string;
}

export interface ReplyRequest {
  content: string;
  claimToken: string;
}

export interface ReplyResponse {
  letterId: string;
  repliedAt: string;
}

export interface CursorPage<T> {
  items: T[];
  nextCursor: string | null;
}

export interface EchoReply {
  content: string;
  source: ReplySource;
  createdAt: string;
}

export interface EchoLetter {
  id: string;
  penName: string;
  tag: Tag;
  paper: Paper;
  content: string;
  listenOnly: boolean;
  repliedAt: string;
  reply: EchoReply;
}

export interface UnreadCountResponse {
  count: number;
}
