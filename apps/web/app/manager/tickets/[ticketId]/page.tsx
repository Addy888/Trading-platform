'use client';
import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, AlertCircle, Send, Lock, ChevronDown } from 'lucide-react';
import ManagerLayout from '@/components/manager/ManagerLayout';
import { useAuth } from '@/lib/auth-context';

interface Message {
  id: string;
  senderId: string;
  senderRole: string;
  message: string;
  createdAt: string;
}

interface InternalNote {
  id: string;
  note: string;
  manager?: { managerId: string };
  createdAt: string;
}

interface TicketDetail {
  id: string;
  subject: string;
  description: string;
  status: string;
  priority: string;
  user?: { email: string; firstName: string; lastName: string };
  createdAt: string;
  messages: Message[];
  internalNotes: InternalNote[];
}

export default function TicketDetailPage() {
  const router = useRouter();
  const params = useParams();
  const { user, accessToken } = useAuth();
  const ticketId = params?.ticketId as string;

  const [ticket, setTicket] = useState<TicketDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [internalNote, setInternalNote] = useState('');
  const [sending, setSending] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [showInternalNotes, setShowInternalNotes] = useState(true);

  useEffect(() => {
    if (user?.role === 'MANAGER' && accessToken && ticketId) {
      loadTicket();
    }
  }, [user, accessToken, ticketId]);

  const loadTicket = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await fetch(
        `http://localhost:3001/api/support-tickets/${ticketId}`,
        {
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to load ticket: ${response.statusText}`);
      }

      const data = await response.json();
      setTicket(data);
      setNewStatus(data.status);
    } catch (err) {
      console.error('Error loading ticket:', err);
      setError(err instanceof Error ? err.message : 'Failed to load ticket');
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!message.trim() || !accessToken) return;

    try {
      setSending(true);
      const response = await fetch(
        `http://localhost:3001/api/support-tickets/${ticketId}/messages`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ message: message.trim() }),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to send message');
      }

      setMessage('');
      await loadTicket();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  const addInternalNote = async () => {
    if (!internalNote.trim() || !accessToken) return;

    try {
      setSending(true);
      const response = await fetch(
        `http://localhost:3001/api/support-tickets/${ticketId}/internal-notes`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ note: internalNote.trim() }),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to add internal note');
      }

      setInternalNote('');
      await loadTicket();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add internal note');
    } finally {
      setSending(false);
    }
  };

  const updateStatus = async (status: string) => {
    if (!accessToken) return;

    try {
      setSending(true);
      const response = await fetch(
        `http://localhost:3001/api/support-tickets/${ticketId}/status`,
        {
          method: 'PATCH',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ status }),
        }
      );

      if (!response.ok) {
        throw new Error('Failed to update status');
      }

      setShowStatusMenu(false);
      await loadTicket();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update status');
    } finally {
      setSending(false);
    }
  };

  if (!user) return null;

  return (
    <ManagerLayout>
      <div className="p-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => router.back()}
            className="p-2 hover:bg-slate-800 rounded-lg transition"
          >
            <ArrowLeft className="w-5 h-5 text-slate-400" />
          </button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold text-white mb-1">{ticket?.subject || 'Loading...'}</h1>
            {ticket && (
              <p className="text-slate-400">
                ID: {ticket.id.substring(0, 8)} · {ticket.user?.firstName} {ticket.user?.lastName}
              </p>
            )}
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/50 rounded-lg flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-500">{error}</p>
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-24 bg-slate-800 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : ticket ? (
          <div className="grid grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="col-span-2 space-y-6">
              {/* Ticket Info */}
              <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-slate-500 uppercase font-semibold mb-1">Status</p>
                    <div className="relative">
                      <button
                        onClick={() => setShowStatusMenu(!showStatusMenu)}
                        className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded text-left text-white flex items-center justify-between hover:border-slate-500 transition"
                      >
                        {ticket.status}
                        <ChevronDown className="w-4 h-4" />
                      </button>
                      {showStatusMenu && (
                        <div className="absolute top-full mt-1 w-full bg-slate-700 border border-slate-600 rounded shadow-lg z-10">
                          {['OPEN', 'IN_PROGRESS', 'WAITING_FOR_USER', 'RESOLVED'].map((s) => (
                            <button
                              key={s}
                              onClick={() => updateStatus(s)}
                              className="w-full px-3 py-2 text-left hover:bg-slate-600 transition text-white text-sm"
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 uppercase font-semibold mb-1">Priority</p>
                    <p className="text-lg font-semibold text-orange-400">{ticket.priority}</p>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-slate-500 uppercase font-semibold mb-2">Description</p>
                  <p className="text-slate-300">{ticket.description}</p>
                </div>
              </div>

              {/* Messages */}
              <div className="bg-slate-800 border border-slate-700 rounded-lg p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Conversation</h3>
                <div className="space-y-4 mb-6 max-h-96 overflow-y-auto">
                  {ticket.messages.length === 0 ? (
                    <p className="text-slate-400 text-center py-8">No messages yet</p>
                  ) : (
                    ticket.messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`p-3 rounded-lg ${
                          msg.senderRole === 'MANAGER'
                            ? 'bg-blue-500/20 border border-blue-500/30 ml-8'
                            : 'bg-slate-700/50 border border-slate-600 mr-8'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-semibold text-white">
                            {msg.senderRole === 'MANAGER' ? 'You' : 'Trader'}
                          </span>
                          <span className="text-xs text-slate-400">
                            {new Date(msg.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="text-slate-200">{msg.message}</p>
                      </div>
                    ))
                  )}
                </div>

                {/* Send Message */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && !sending) {
                        sendMessage();
                      }
                    }}
                    placeholder="Type your response..."
                    className="flex-1 px-4 py-2 bg-slate-700 border border-slate-600 rounded text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition"
                  />
                  <button
                    onClick={sendMessage}
                    disabled={sending || !message.trim()}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded text-white font-medium transition flex items-center gap-2"
                  >
                    <Send className="w-4 h-4" />
                    Send
                  </button>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Internal Notes */}
              <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
                <button
                  onClick={() => setShowInternalNotes(!showInternalNotes)}
                  className="flex items-center gap-2 font-semibold text-white mb-4 hover:text-blue-400 transition w-full"
                >
                  <Lock className="w-4 h-4" />
                  Internal Notes
                  <ChevronDown className={`w-4 h-4 ml-auto transition ${showInternalNotes ? 'rotate-180' : ''}`} />
                </button>

                {showInternalNotes && (
                  <>
                    <div className="space-y-3 mb-4 max-h-48 overflow-y-auto">
                      {ticket.internalNotes.length === 0 ? (
                        <p className="text-sm text-slate-400">No internal notes</p>
                      ) : (
                        ticket.internalNotes.map((note) => (
                          <div key={note.id} className="text-sm bg-slate-700/50 p-2 rounded border border-slate-600">
                            <p className="text-slate-200">{note.note}</p>
                            <p className="text-xs text-slate-500 mt-1">
                              {new Date(note.createdAt).toLocaleString()}
                            </p>
                          </div>
                        ))
                      )}
                    </div>

                    {/* Add Note */}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={internalNote}
                        onChange={(e) => setInternalNote(e.target.value)}
                        placeholder="Add a note..."
                        className="flex-1 px-2 py-1 text-sm bg-slate-700 border border-slate-600 rounded text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 transition"
                      />
                      <button
                        onClick={addInternalNote}
                        disabled={sending || !internalNote.trim()}
                        className="px-2 py-1 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 rounded text-white text-sm font-medium transition"
                      >
                        Add
                      </button>
                    </div>
                  </>
                )}
              </div>

              {/* Quick Actions */}
              <div className="bg-slate-800 border border-slate-700 rounded-lg p-4 space-y-2">
                <h4 className="font-semibold text-white text-sm mb-3">Quick Actions</h4>
                <button
                  onClick={() => updateStatus('ESCALATED')}
                  className="w-full px-3 py-2 bg-red-600 hover:bg-red-700 rounded text-white text-sm font-medium transition"
                >
                  Escalate to Admin
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </ManagerLayout>
  );
}
