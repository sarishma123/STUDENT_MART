import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, MessageSquare, Send } from 'lucide-react';
import { api } from '../api';

function formatTime(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleString();
}

export default function MessagesPage({ currentUser, conversationId, setCurrentPage }) {
  const [conversations, setConversations] = useState([]);
  const [listError, setListError] = useState('');
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [threadError, setThreadError] = useState('');
  const [threadLoading, setThreadLoading] = useState(Boolean(conversationId));
  const [messageText, setMessageText] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  const loadConversations = useCallback(async () => {
    const data = await api.getConversations();
    setConversations(Array.isArray(data.conversations) ? data.conversations : []);
    setListError('');
  }, []);

  const loadThread = useCallback(async () => {
    if (!conversationId) return;

    try {
      const data = await api.getConversation(conversationId);
      setConversation(data.conversation);
      setMessages(Array.isArray(data.messages) ? data.messages : []);
      setThreadError('');
    } catch (error) {
      setThreadError(error.message || 'Could not load this conversation.');
    } finally {
      setThreadLoading(false);
    }
  }, [conversationId]);

  useEffect(() => {
    let active = true;
    const refreshConversations = async () => {
      try {
        const data = await api.getConversations();
        if (active) {
          setConversations(Array.isArray(data.conversations) ? data.conversations : []);
          setListError('');
        }
      } catch (error) {
        if (active) setListError(error.message || 'Could not load conversations.');
      }
    };

    refreshConversations();
    const timer = window.setInterval(refreshConversations, 10000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (!conversationId) {
      setConversation(null);
      setMessages([]);
      setThreadError('');
      setThreadLoading(false);
      return undefined;
    }

    setThreadLoading(true);
    loadThread();
    const timer = window.setInterval(loadThread, 4000);
    return () => window.clearInterval(timer);
  }, [conversationId, loadThread]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  const handleSend = async (event) => {
    event.preventDefault();
    const message = messageText.trim();
    if (!message || !conversationId || sending) return;

    setSending(true);
    try {
      await api.sendMessage(conversationId, message);
      setMessageText('');
      await loadThread();
      loadConversations().catch((error) => {
        setListError(error.message || 'Could not refresh conversations.');
      });
    } catch (error) {
      setThreadError(error.message || 'Could not send this message.');
    } finally {
      setSending(false);
    }
  };

  return (
    <main className="page page--wide messages-page">
      <h1 className="section-title">Messages</h1>
      <div className="messages-layout">
        <aside className="messages-list" aria-label="Conversations">
          <h2 className="messages-list__title">Your conversations</h2>
          {listError && <p className="auth-error">{listError}</p>}
          {conversations.length > 0 ? (
            <div className="messages-list__items">
              {conversations.map((item) => (
                <button
                  type="button"
                  key={item.conversation_id}
                  className={`messages-list__item ${Number(conversationId) === item.conversation_id ? 'messages-list__item--active' : ''}`}
                  onClick={() => setCurrentPage(`conversation-${item.conversation_id}`)}
                >
                  <span className="messages-list__person">{item.other_user_name}</span>
                  <span className="messages-list__product">{item.product_title}</span>
                  <span className="messages-list__preview">{item.last_message || 'No messages yet'}</span>
                  <span className="messages-list__time">{formatTime(item.updated_at)}</span>
                </button>
              ))}
            </div>
          ) : (
            !listError && (
              <div className="messages-list__empty">
                <MessageSquare size={22} aria-hidden="true" />
                <p>No conversations yet.</p>
                <p className="muted">Open an item and choose “Message seller” to start one.</p>
              </div>
            )
          )}
        </aside>

        <section className="messages-thread" aria-label="Chat">
          {conversationId ? (
            <>
              <header className="messages-thread__header">
                <button
                  type="button"
                  className="messages-thread__back"
                  onClick={() => setCurrentPage('messages')}
                >
                  <ArrowLeft size={16} aria-hidden="true" />
                  All messages
                </button>
                <div>
                  <h2 className="messages-thread__title">
                    {conversation?.other_user_name || 'Conversation'}
                  </h2>
                  {conversation && (
                    <button
                      type="button"
                      className="messages-thread__product"
                      onClick={() => setCurrentPage(`product-${conversation.product_id}`)}
                    >
                      About: {conversation.product_title}
                    </button>
                  )}
                </div>
              </header>

              {threadLoading && <p className="muted messages-thread__status">Loading conversation…</p>}
              {threadError && <p className="auth-error messages-thread__status">{threadError}</p>}

              <div className="messages-thread__body" aria-live="polite">
                {messages.map((message) => {
                  const isOwnMessage = Number(message.sender_id) === Number(currentUser?.id);
                  return (
                    <article
                      key={message.message_id}
                      className={`chat-message ${isOwnMessage ? 'chat-message--own' : ''}`}
                    >
                      <p className="chat-message__sender">{isOwnMessage ? 'You' : message.sender_name}</p>
                      <p className="chat-message__body">{message.body}</p>
                      <time className="chat-message__time" dateTime={message.created_at}>
                        {formatTime(message.created_at)}
                      </time>
                    </article>
                  );
                })}
                {!threadLoading && !threadError && messages.length === 0 && (
                  <p className="messages-thread__empty">Start the conversation with a message about this listing.</p>
                )}
                <div ref={messagesEndRef} />
              </div>

              <form className="messages-compose" onSubmit={handleSend}>
                <label className="sr-only" htmlFor="chat-message">Write a message</label>
                <textarea
                  id="chat-message"
                  className="field messages-compose__input"
                  value={messageText}
                  onChange={(event) => setMessageText(event.target.value)}
                  placeholder="Write a message…"
                  rows={2}
                  maxLength={2000}
                  disabled={Boolean(threadError)}
                />
                <button
                  type="submit"
                  className="btn btn-primary messages-compose__send"
                  disabled={!messageText.trim() || sending || Boolean(threadError)}
                >
                  <Send size={16} aria-hidden="true" />
                  {sending ? 'Sending…' : 'Send'}
                </button>
              </form>
            </>
          ) : (
            <div className="messages-thread__placeholder">
              <MessageSquare size={28} aria-hidden="true" />
              <h2>Select a conversation</h2>
              <p className="muted">Choose a chat or message a seller from an item page.</p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
