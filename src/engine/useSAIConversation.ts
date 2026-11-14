import { useCallback, useReducer } from "react";
import { getConversationResponse, getResponseMode, type ConversationMode } from "./ventMode";

export type ConversationMessage = {
  role: "user" | "sai";
  text: string;
  timestamp: string;
};

export type ConversationState = {
  mode: ConversationMode;
  messages: ConversationMessage[];
};

type ConversationAction =
  | { type: "send"; text: string; timestamp: string }
  | { type: "clear" };

/** Atomic transitions keep successive sends correct, even before a rerender. */
export function conversationReducer(state: ConversationState, action: ConversationAction): ConversationState {
  if (action.type === "clear") return { ...state, messages: [] };
  const mode = getResponseMode(action.text, state.mode);
  return {
    mode,
    messages: [
      ...state.messages,
      { role: "user", text: action.text, timestamp: action.timestamp },
      { role: "sai", text: getConversationResponse(mode), timestamp: action.timestamp },
    ],
  };
}

/** Volatile conversation only: no device storage, network calls, or UI wiring. */
export function useSAIConversation() {
  const [state, dispatch] = useReducer(conversationReducer, { mode: "normal", messages: [] });
  const sendMessage = useCallback((text: string): void => {
    dispatch({ type: "send", text, timestamp: new Date().toISOString() });
  }, []);
  const clearMessages = useCallback((): void => {
    // Clearing private text must not silently unlock a crisis conversation.
    dispatch({ type: "clear" });
  }, []);
  return { mode: state.mode, messages: state.messages, sendMessage, clearMessages };
}