import { useState, useCallback } from "react";

const API_BASE = import.meta.env.VITE_API_URL ?? "";

interface Participant {
  id: string;
  name: string;
  phone?: string;
  pin?: string;
  balance: number;
}

interface Recipient {
  id: string;
  name: string;
  phone: string;
  photo_url: string;
}

interface Agent {
  id: string;
  name: string;
  phone: string;
  location: string;
}

interface UIUpdate {
  screen: string;
  filled_slots: Record<string, string | number>;
  show_mic: boolean;
  is_modality_switched: boolean;
  task_complete: boolean;
  return_home: boolean;
  sandbox?: boolean;
  balance?: number;
}

interface SessionState {
  sessionId: string | null;
  participant: Participant | null;
  recipients: Recipient[];
  agents: Agent[];
  promptText: string;
  promptId: string;
  uiUpdate: UIUpdate;
  isLoading: boolean;
  error: string | null;
  // খেলাঘর (practice / sandbox) mode — server-authoritative, echoed every turn.
  sandbox: boolean;
  displayBalance: number;
}

const DEFAULT_UI: UIUpdate = {
  screen: "home",
  filled_slots: {},
  show_mic: true,
  is_modality_switched: false,
  task_complete: false,
  return_home: false,
};

export function useSession() {
  const [state, setState] = useState<SessionState>({
    sessionId: null,
    participant: null,
    recipients: [],
    agents: [],
    promptText: "",
    promptId: "",
    uiUpdate: DEFAULT_UI,
    isLoading: false,
    error: null,
    sandbox: false,
    displayBalance: 0,
  });

  const startSession = useCallback(async (participantId?: string) => {
    setState((s) => ({ ...s, isLoading: true, error: null }));
    try {
      const res = await fetch(`${API_BASE}/api/sessions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ participant_id: participantId }),
      });
      const data = await res.json();
      setState((s) => ({
        ...s,
        sessionId: data.session_id,
        participant: data.participant,
        recipients: data.recipients,
        agents: data.agents ?? [],
        promptText: data.prompt_text,
        promptId: data.prompt_id,
        uiUpdate: data.ui_update,
        sandbox: data.ui_update?.sandbox ?? false,
        displayBalance: data.ui_update?.balance ?? data.participant?.balance ?? 0,
        isLoading: false,
      }));
    } catch (err) {
      setState((s) => ({
        ...s,
        isLoading: false,
        sandbox: false,
        error: "সার্ভারে সংযোগ করা যাচ্ছে না।",
      }));
    }
  }, []);

  const loadSessionData = useCallback((data: any) => {
    setState((s) => ({
      ...s,
      sessionId: data.session_id,
      participant: data.participant,
      recipients: data.recipients,
      agents: data.agents ?? [],
      promptText: data.prompt_text,
      promptId: data.prompt_id,
      uiUpdate: data.ui_update,
      sandbox: data.ui_update?.sandbox ?? false,
      displayBalance: data.ui_update?.balance ?? data.participant?.balance ?? 0,
      isLoading: false,
      error: null,
    }));
  }, []);

  const sendTranscript = useCallback(
    async (transcript: string) => {
      if (!state.sessionId) return;
      setState((s) => ({ ...s, isLoading: true }));
      try {
        const res = await fetch(`${API_BASE}/api/voice-turn`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            session_id: state.sessionId,
            transcript,
          }),
        });
        if (res.status === 404) {
          // Session lost on the server → never leave the UI believing it is still
          // in খেলাঘর, or a real transaction could fire thinking it's practice.
          setState((s) => ({ ...s, isLoading: false, sandbox: false, error: "সার্ভারে সংযোগ করা যাচ্ছে না।" }));
          return;
        }
        const data = await res.json();
        setState((s) => ({
          ...s,
          promptText: data.prompt_text,
          promptId: data.prompt_id,
          uiUpdate: data.ui_update,
          sandbox: data.ui_update?.sandbox ?? s.sandbox,
          displayBalance: data.ui_update?.balance ?? s.displayBalance,
          isLoading: false,
        }));
        return data.prompt_text as string;
      } catch {
        setState((s) => ({
          ...s,
          isLoading: false,
          sandbox: false,
          error: "সার্ভারে সংযোগ করা যাচ্ছে না।",
        }));
      }
    },
    [state.sessionId]
  );

  const sendTap = useCallback(
    async (tapType: string, tapValue: string) => {
      if (!state.sessionId) return;
      setState((s) => ({ ...s, isLoading: true }));
      try {
        const res = await fetch(`${API_BASE}/api/tap`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            session_id: state.sessionId,
            tap_type: tapType,
            tap_value: tapValue,
          }),
        });
        if (res.status === 404) {
          setState((s) => ({ ...s, isLoading: false, sandbox: false, error: "সার্ভারে সংযোগ করা যাচ্ছে না।" }));
          return;
        }
        const data = await res.json();
        setState((s) => ({
          ...s,
          promptText: data.prompt_text,
          promptId: data.prompt_id,
          uiUpdate: data.ui_update,
          sandbox: data.ui_update?.sandbox ?? s.sandbox,
          displayBalance: data.ui_update?.balance ?? s.displayBalance,
          isLoading: false,
        }));
        return data.prompt_text as string;
      } catch {
        setState((s) => ({
          ...s,
          isLoading: false,
          sandbox: false,
          error: "সার্ভারে সংযোগ করা যাচ্ছে না।",
        }));
      }
    },
    [state.sessionId]
  );

  // Toggle খেলাঘর (practice / sandbox) mode via the dedicated endpoint.
  const setSandbox = useCallback(
    async (on: boolean) => {
      if (!state.sessionId) return;
      setState((s) => ({ ...s, isLoading: true }));
      try {
        const res = await fetch(`${API_BASE}/api/mode`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ session_id: state.sessionId, sandbox: on }),
        });
        if (res.status === 404) {
          setState((s) => ({ ...s, isLoading: false, sandbox: false, error: "সার্ভারে সংযোগ করা যাচ্ছে না।" }));
          return;
        }
        const data = await res.json();
        setState((s) => ({
          ...s,
          promptText: data.prompt_text,
          promptId: data.prompt_id,
          uiUpdate: data.ui_update,
          sandbox: data.ui_update?.sandbox ?? on,
          displayBalance: data.ui_update?.balance ?? s.displayBalance,
          isLoading: false,
        }));
        return data.prompt_text as string;
      } catch {
        setState((s) => ({ ...s, isLoading: false, sandbox: false, error: "সার্ভারে সংযোগ করা যাচ্ছে না।" }));
      }
    },
    [state.sessionId]
  );

  return {
    ...state,
    startSession,
    loadSessionData,
    sendTranscript,
    sendTap,
    setSandbox,
  };
}
