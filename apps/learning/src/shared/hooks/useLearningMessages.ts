import { useCallback, useEffect, useRef, useState } from "react";
import {
  learningMessagesApi,
  type LearningContact,
  type LearningConversation,
  type LearningMessage,
  type MessageFolder,
} from "../api/learningMessages";
import { ApiError } from "../api/client";

export function messageTime(value: string) {
  return new Date(value).toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
}

export function messageDate(value: string) {
  return new Date(value).toLocaleDateString([], {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function errorText(error: unknown) {
  return error instanceof Error
    ? error.message
    : "Unable to complete your request.";
}

export function useLearningMessages(
  folder: MessageFolder,
  search: string,
) {
  const [conversations, setConversations] =
    useState<LearningConversation[]>([]);
  const [contacts, setContacts] =
    useState<LearningContact[]>([]);
  const [selected, setSelected] =
    useState<LearningConversation | null>(null);
  const [messages, setMessages] =
    useState<LearningMessage[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [hasOlder, setHasOlder] = useState(false);
  const [historyPage, setHistoryPage] = useState(1);
  const [revision, setRevision] = useState(0);

  const selectedRef = useRef(selected);
  const sendLock = useRef(false);
  const pending = useRef<{
    conversation: string;
    body: string;
    id: string;
  } | null>(null);

  const refresh = useCallback(() => {
    setRevision((value) => value + 1);
  }, []);

  const select = useCallback(
    (conversation: LearningConversation | null) => {
      selectedRef.current = conversation;
      setSelected(conversation);
      setMessages([]);
      setHistoryPage(1);
      setHasOlder(false);
      setError("");
    },
    [],
  );

  useEffect(() => {
    let stopped = false;
    let busy = false;
    const controller = new AbortController();

    async function load() {
      if (stopped || busy || document.hidden) return;
      busy = true;

      try {
        const results: LearningConversation[] = [];
        let page = 1;

        while (!stopped) {
          const response = await learningMessagesApi.conversations(
            folder, search, page, controller.signal,
          );
          results.push(...response.results);

          if (
            results.length >= response.count ||
            !response.results.length
          ) break;

          page += 1;
        }

        if (stopped) return;

        setConversations(results);

        const current = selectedRef.current;

        if (current) {
          const updated = results.find(
            (item) => item.id === current.id,
          );

          if (updated) {
            selectedRef.current = updated;
            setSelected(updated);
          }
        }

        setLoading(false);
      } catch (error) {
        if (!stopped) {
          setError(errorText(error));
          setLoading(false);

          if (
            error instanceof ApiError &&
            [401, 403].includes(error.status)
          ) {
            setConversations([]);
            select(null);
          }
        }
      } finally {
        busy = false;
      }
    }

    const initial = window.setTimeout(load, 250);
    const timer = window.setInterval(load, 10000);

    return () => {
      stopped = true;
      controller.abort();
      window.clearTimeout(initial);
      window.clearInterval(timer);
    };
  }, [folder, search, revision, select]);

  useEffect(() => {
    const id = selected?.id;
    if (!id) return;

    let stopped = false;
    let busy = false;
    const controller = new AbortController();

    async function load() {
      if (!id || stopped || busy || document.hidden) return;
      busy = true;

      try {
        const response = await learningMessagesApi.messages(
          id, 1, controller.signal,
        );

        if (
          stopped ||
          selectedRef.current?.id !== id
        ) return;

        setMessages((current) => {
          const combined = new Map(
            current.map((item) => [item.id, item]),
          );

          response.results.forEach(
            (item) => combined.set(item.id, item),
          );

          return [...combined.values()].sort(
            (a, b) =>
              a.created_at.localeCompare(b.created_at) ||
              a.id.localeCompare(b.id),
          );
        });

        setHasOlder(
          response.count > historyPage * response.page_size,
        );

        if (document.hasFocus()) {
          const unread = response.results
            .filter((item) => !item.outgoing && !item.read_at)
            .map((item) => item.id);

          if (unread.length && !stopped) {
            await learningMessagesApi.markRead(id, unread);
            if (!stopped) refresh();
          }
        }
      } catch (error) {
        if (!stopped) {
          setError(errorText(error));

          if (
            error instanceof ApiError &&
            [401, 403, 404].includes(error.status)
          ) {
            select(null);
            refresh();
          }
        }
      } finally {
        busy = false;
      }
    }

    void load();
    const timer = window.setInterval(load, 5000);

    return () => {
      stopped = true;
      controller.abort();
      window.clearInterval(timer);
    };
  }, [selected?.id, revision, historyPage, refresh, select]);

  const loadContacts = useCallback(async () => {
    try {
      const results: LearningContact[] = [];
      let page = 1;

      while (true) {
        const response = await learningMessagesApi.contacts(page);
        results.push(...response.results);

        if (
          results.length >= response.count ||
          !response.results.length
        ) break;

        page += 1;
      }

      setContacts(results);
    } catch (error) {
      setError(errorText(error));
    }
  }, []);

  const start = useCallback(async (enrollmentId: string) => {
    try {
      const conversation =
        await learningMessagesApi.start(enrollmentId);

      select(conversation);
      refresh();
      return true;
    } catch (error) {
      setError(errorText(error));
      return false;
    }
  }, [select, refresh]);

  async function send(body: string) {
    const conversation = selectedRef.current;
    if (conversation?.id !== selected?.id) return false;
    const text = body.trim();

    if (
      !conversation ||
      !text ||
      text.length > 5000 ||
      sendLock.current
    ) return false;

    sendLock.current = true;
    setSending(true);
    setError("");

    if (
      !pending.current ||
      pending.current.conversation !== conversation.id ||
      pending.current.body !== text
    ) {
      pending.current = {
        conversation: conversation.id,
        body: text,
        id: crypto.randomUUID(),
      };
    }

    try {
      const message = await learningMessagesApi.send(
        conversation.id,
        text,
        pending.current.id,
      );

      pending.current = null;

      if (selectedRef.current?.id === conversation.id) {
        setMessages((current) =>
          current.some((item) => item.id === message.id)
            ? current
            : [...current, message],
        );
      }

      refresh();
      return true;
    } catch (error) {
      setError(errorText(error));
      return false;
    } finally {
      sendLock.current = false;
      setSending(false);
    }
  }

  async function preference(
    conversation: LearningConversation,
    key: "pinned" | "archived",
  ) {
    try {
      const updated = await learningMessagesApi.preferences(
        conversation.id,
        { [key]: !conversation[key] },
      );

      if (selectedRef.current?.id === updated.id) {
        selectedRef.current = updated;
        setSelected(updated);
      }

      refresh();
    } catch (error) {
      setError(errorText(error));
    }
  }

  async function loadOlder() {
    const id = selectedRef.current?.id;
    if (!id) return;

    try {
      const page = historyPage + 1;
      const response = await learningMessagesApi.messages(id, page);

      if (selectedRef.current?.id !== id) return;

      setMessages((current) => {
        const combined = new Map(
          [...response.results, ...current].map(
            (item) => [item.id, item],
          ),
        );

        return [...combined.values()].sort(
          (a, b) =>
            a.created_at.localeCompare(b.created_at) ||
            a.id.localeCompare(b.id),
        );
      });

      setHistoryPage(page);
      setHasOlder(
        response.count > page * response.page_size,
      );
    } catch (error) {
      setError(errorText(error));
    }
  }

  return {
    conversations, contacts, selected, messages,
    loading, sending, error, hasOlder,
    select, start, send, preference,
    loadContacts, loadOlder, setError,
  };
}
