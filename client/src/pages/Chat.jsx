import { useEffect, useRef, useState } from 'react';
import { MessageSquarePlus, Send, Trash2 } from 'lucide-react';
import Markdown from '../components/Markdown';
import NeedDocument from '../components/NeedDocument';
import Alert from '../components/ui/Alert';
import Button from '../components/ui/Button';
import PageHeader from '../components/ui/PageHeader';
import SelectField from '../components/ui/SelectField';
import { useAuth } from '../context/AuthContext';
import { useCollection } from '../hooks/useCollection';
import { useDocumentSelection } from '../hooks/useDocumentSelection';
import { useSessionTimer } from '../hooks/useSessionTimer';
import { apiRequest } from '../lib/api';
import { deleteChatSession, saveChatSession } from '../services/contentService';

const SUGGESTIONS = [
  'Explain this topic in simple language.',
  'Give me an example.',
  'What are the important points from this chapter?',
  'Create a 5-mark answer.',
  'Explain this like I am a beginner.',
];

function SourceNote({ message }) {
  if (message.role !== 'assistant') return null;
  let text;
  if (!message.grounded) text = 'General knowledge, not based on your material.';
  else if (message.matched) text = `Based on sections ${message.sources.slice(0, 8).join(', ')} of your document.`;
  else text = 'No section clearly matched your question, so this answer may not come from your material.';
  return <p className="mt-2 text-xs text-muted">{text}</p>;
}

function TypingDots() {
  return (
    <div className="flex w-fit items-center gap-1.5 rounded-2xl border border-line bg-white px-4 py-3" role="status" aria-label="LearnMate is thinking">
      {[0, 150, 300].map((delay) => (
        <span key={delay} className="h-2 w-2 animate-bounce rounded-full bg-chalk-600" style={{ animationDelay: `${delay}ms` }} />
      ))}
    </div>
  );
}

export default function Chat() {
  useSessionTimer('chat');
  const { user } = useAuth();
  const selection = useDocumentSelection();
  const { documents, loading, error, selectedDoc, docId, changeDoc } = selection;
  const { data: sessions } = useCollection('chatSessions', { orderField: 'updatedAt' });

  const [sessionId, setSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [general, setGeneral] = useState(false);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [messages, sending]);

  function startNew() {
    setSessionId(null);
    setMessages([]);
    setProblem('');
  }

  function openSession(id) {
    if (!id) return startNew();
    const session = sessions.find((item) => item.id === id);
    if (!session) return undefined;
    setSessionId(id);
    setMessages(session.messages ?? []);
    setProblem('');
    if (session.docId && documents.some((item) => item.id === session.docId)) changeDoc(session.docId);
    return undefined;
  }

  async function clearConversation() {
    setMessages([]);
    setProblem('');
    if (sessionId) await saveChatSession(user.uid, sessionId, { messages: [] }).catch(() => {});
  }

  async function removeConversation() {
    if (sessionId) await deleteChatSession(user.uid, sessionId).catch(() => {});
    startNew();
  }

  async function send(text) {
    const question = text.trim();
    if (!question || sending) return;

    const withQuestion = [...messages, { role: 'user', content: question }];
    setMessages(withQuestion);
    setInput('');
    setSending(true);
    setProblem('');

    try {
      const data = await apiRequest('/api/ai/chat', {
        method: 'POST',
        body: {
          docId: general ? undefined : docId,
          messages: withQuestion.map(({ role, content }) => ({ role, content })),
        },
      });
      const reply = {
        role: 'assistant',
        content: data.answer,
        grounded: data.grounded,
        matched: data.matched,
        sources: data.sources.map((source) => source.section),
      };
      const updated = [...withQuestion, reply];
      setMessages(updated);

      const id = await saveChatSession(user.uid, sessionId, {
        docId: general ? null : docId,
        messages: updated,
        ...(sessionId ? {} : { title: question.slice(0, 50) }),
      });
      setSessionId(id);
    } catch (requestError) {
      // Put the question back so the student can send it again.
      setMessages(messages);
      setInput(question);
      setProblem(requestError.message);
    } finally {
      setSending(false);
    }
  }

  if (loading) return <p className="text-sm text-muted">Loading...</p>;

  return (
    <div>
      <PageHeader title="Ask LearnMate" description="Ask questions about your study material. Answers are built from the sections of your document that match your question." />
      {error && <Alert type="error">{error}</Alert>}
      {documents.length === 0 ? (
        <NeedDocument feature="chat" />
      ) : (
        <>
          <section className="grid gap-4 rounded-xl border border-line bg-white p-5 sm:grid-cols-2">
            <SelectField
              label="Study material"
              value={selectedDoc?.id ?? ''}
              onChange={(event) => changeDoc(event.target.value)}
              disabled={general}
              options={documents.map((item) => ({ value: item.id, label: item.title }))}
            />
            <SelectField
              label="Conversation"
              value={sessionId ?? ''}
              onChange={(event) => openSession(event.target.value)}
              options={[
                { value: '', label: 'New conversation' },
                ...sessions.map((item) => ({ value: item.id, label: item.title || 'Untitled' })),
              ]}
            />
            <label className="flex items-center gap-2 text-sm sm:col-span-2">
              <input type="checkbox" checked={general} onChange={(event) => setGeneral(event.target.checked)} className="accent-chalk-700" />
              Answer from general knowledge instead of my material
            </label>
          </section>

          <section className="mt-4 rounded-xl border border-line bg-paper" aria-label="Conversation">
            <div className="max-h-[55vh] min-h-[320px] space-y-4 overflow-y-auto p-4" aria-live="polite">
              {messages.length === 0 && (
                <div className="py-6 text-center">
                  <p className="font-display text-2xl font-semibold">What would you like to understand?</p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    {SUGGESTIONS.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => send(suggestion)}
                        className="rounded-full border border-line bg-white px-3.5 py-1.5 text-sm hover:bg-chalk-50"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((message, index) => (
                <div key={index} className={message.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
                  <div
                    className={`max-w-[92%] rounded-2xl px-4 py-3 text-sm sm:max-w-[80%] ${
                      message.role === 'user' ? 'bg-chalk-700 text-white' : 'border border-line bg-white'
                    }`}
                  >
                    {message.role === 'user' ? <p className="whitespace-pre-wrap">{message.content}</p> : <Markdown>{message.content}</Markdown>}
                    <SourceNote message={message} />
                  </div>
                </div>
              ))}

              {sending && <TypingDots />}
              <div ref={endRef} />
            </div>

            {problem && (
              <Alert type="error" className="mx-4 mb-3">
                {problem}
              </Alert>
            )}

            <form
              className="flex items-end gap-2 border-t border-line bg-white p-3"
              onSubmit={(event) => {
                event.preventDefault();
                send(input);
              }}
            >
              <label htmlFor="chat-input" className="sr-only">
                Your question
              </label>
              <textarea
                id="chat-input"
                rows={2}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault();
                    send(input);
                  }
                }}
                placeholder="Ask a question. Press Enter to send."
                className="min-w-0 flex-1 resize-none rounded-lg border border-line p-2.5 text-sm"
              />
              <Button type="submit" loading={sending} disabled={!input.trim()} aria-label="Send">
                <Send className="h-4 w-4" />
              </Button>
            </form>
          </section>

          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="secondary" onClick={startNew}>
              <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
              New conversation
            </Button>
            <Button variant="secondary" onClick={clearConversation} disabled={messages.length === 0}>
              Clear conversation
            </Button>
            {sessionId && (
              <Button variant="ghost" onClick={removeConversation}>
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Delete
              </Button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
