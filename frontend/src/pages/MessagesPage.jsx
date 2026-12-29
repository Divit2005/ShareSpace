import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send, MessageSquare, RefreshCw } from 'lucide-react';
import axiosClient from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

function formatTime(iso) {
  if (!iso) return '';
  // Treat timezone-less timestamps (LocalDateTime from backend) as UTC
  const hasOffset = /([zZ]|[+-]\d{2}:\d{2})$/.test(iso);
  const date = new Date(hasOffset ? iso : `${iso}Z`);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function MessagesPage() {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  const [inbox, setInbox] = useState([]);
  const [activeThread, setActiveThread] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loadingInbox, setLoadingInbox] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  const bottomRef = useRef(null);

  // Initialize active thread from URL query params if navigated from ItemDetails/Activity
  useEffect(() => {
    const itemId = searchParams.get('itemId');
    const otherUserId = searchParams.get('otherUserId');
    const otherUserName = searchParams.get('otherUserName');
    const itemName = searchParams.get('itemName');

    if (itemId && otherUserId) {
      setActiveThread({
        itemId: Number(itemId),
        otherUserId: Number(otherUserId),
        otherUserName: otherUserName || `User #${otherUserId}`,
        itemName: itemName || `Item #${itemId}`,
      });
    }
  }, [searchParams]);

  useEffect(() => {
    fetchInbox();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.userId]);

  useEffect(() => {
    if (!activeThread) return;
    fetchConversation(activeThread);
    const interval = setInterval(() => {
      fetchConversation(activeThread, true);
    }, 3000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeThread?.itemId, activeThread?.otherUserId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const fetchInbox = async () => {
    setLoadingInbox(true);
    try {
      const res = await axiosClient.get(`/messages/inbox/${user.userId}`);
      const threads = res.data.map((m) => {
        const isSender = m.senderId === user.userId;
        return {
          itemId: m.itemId,
          itemName: m.itemName,
          otherUserId: isSender ? m.receiverId : m.senderId,
          otherUserName: isSender ? m.receiverName : m.senderName,
          lastContent: m.content,
          sentAt: m.sentAt,
        };
      });
      setInbox(threads);

      // Select first thread automatically if none selected via URL
      setActiveThread((prev) => prev || threads[0] || null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingInbox(false);
    }
  };

  const fetchConversation = async (thread, silent = false) => {
    try {
      const res = await axiosClient.get('/messages/conversation', {
        params: {
          itemId: thread.itemId,
          user1Id: user.userId,
          user2Id: thread.otherUserId,
        },
      });
      setMessages(res.data);
    } catch (err) {
      if (!silent) setError(err.message);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !activeThread) return;

    setError('');
    setSending(true);
    try {
      const res = await axiosClient.post('/messages', {
        senderId: user.userId,
        receiverId: activeThread.otherUserId,
        itemId: activeThread.itemId,
        content: text.trim(),
      });
      setMessages((prev) => [...prev, res.data]);
      setText('');
      fetchInbox();
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  // Merge URL-initiated thread into sidebar list if not yet persisted
  const sidebarThreads = (() => {
    if (!activeThread) return inbox;
    const exists = inbox.some(
      (t) =>
        t.itemId === activeThread.itemId &&
        t.otherUserId === activeThread.otherUserId
    );
    return exists ? inbox : [activeThread, ...inbox];
  })();

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Messages</h1>
        <p className="mt-1 text-sm text-slate-500">
          Coordinate pickup times and locations on campus.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="grid h-[calc(100vh-13rem)] min-h-[460px] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs md:grid-cols-3">
        {/* Conversation Sidebar */}
        <aside className="border-b border-slate-200 md:border-b-0 md:border-r overflow-y-auto">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Conversations
            </span>
            <button
              type="button"
              onClick={fetchInbox}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
              title="Refresh inbox"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>

          {loadingInbox ? (
            <p className="p-4 text-xs text-slate-500">Loading chats...</p>
          ) : sidebarThreads.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500">
              No conversations yet. Click &ldquo;Message&rdquo; on any item to start chatting.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {sidebarThreads.map((t) => {
                const isActive =
                  activeThread?.itemId === t.itemId &&
                  activeThread?.otherUserId === t.otherUserId;

                return (
                  <button
                    key={`${t.itemId}-${t.otherUserId}`}
                    type="button"
                    onClick={() => setActiveThread(t)}
                    className={`w-full px-4 py-3.5 text-left transition cursor-pointer ${
                      isActive ? 'bg-emerald-50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {t.otherUserName}
                      </p>
                      {t.sentAt && (
                        <span className="shrink-0 text-[11px] text-slate-400">
                          {formatTime(t.sentAt)}
                        </span>
                      )}
                    </div>
                    <p className="truncate text-xs font-medium text-emerald-700">
                      {t.itemName}
                    </p>
                    {t.lastContent && (
                      <p className="mt-1 truncate text-xs text-slate-500">
                        {t.lastContent}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        {/* Active Chat Pane */}
        <section className="flex flex-col md:col-span-2 overflow-hidden">
          {!activeThread ? (
            <div className="flex flex-1 flex-col items-center justify-center p-8 text-center text-slate-400">
              <MessageSquare className="h-10 w-10 mb-2" />
              <p className="text-sm font-medium text-slate-600">
                Select a conversation to view messages
              </p>
            </div>
          ) : (
            <>
              {/* Chat Header */}
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    {activeThread.otherUserName}
                  </p>
                  <p className="text-xs text-emerald-700 font-medium">
                    Regarding: {activeThread.itemName}
                  </p>
                </div>
              </div>

              {/* Message List */}
              <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50/60 p-5">
                {messages.length === 0 ? (
                  <p className="py-10 text-center text-xs text-slate-400">
                    No messages yet. Say hi and coordinate a campus meetup!
                  </p>
                ) : (
                  messages.map((msg) => {
                    const isMine = msg.senderId === user.userId;
                    return (
                      <div
                        key={msg.id}
                        className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm shadow-xs ${
                            isMine
                              ? 'bg-emerald-700 text-white rounded-br-sm'
                              : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm'
                          }`}
                        >
                          <p className="whitespace-pre-wrap break-words">{msg.content}</p>
                          <p
                            className={`mt-1 text-[10px] text-right ${
                              isMine ? 'text-emerald-100' : 'text-slate-400'
                            }`}
                          >
                            {formatTime(msg.sentAt)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={bottomRef} />
              </div>

              {/* Input Bar */}
              <form
                onSubmit={handleSend}
                className="flex items-center gap-2 border-t border-slate-200 bg-white px-4 py-3"
              >
                <input
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Type a message..."
                  maxLength={1000}
                  className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
                <button
                  type="submit"
                  disabled={sending || !text.trim()}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-700 text-white hover:bg-emerald-800 disabled:opacity-50 transition cursor-pointer"
                  aria-label="Send message"
                >
                  <Send className="h-4 w-4" />
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
