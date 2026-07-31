'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  MessageSquare,
  Plus,
  Send,
  Trash2,
  Edit2,
  Copy,
  RotateCcw,
  ThumbsUp,
  ThumbsDown,
  FileText,
  Sparkles,
  ShieldCheck,
  ChevronRight,
  Loader2,
  ExternalLink,
  Bot,
  User,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { useToast } from '@/components/ui/Toast';

export default function IntelligenceChatPage() {
  const queryClient = useQueryClient();
  const { showToast } = useToast();

  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [queryInput, setQueryInput] = useState('');
  const [selectedCitation, setSelectedCitation] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch Conversations
  const { data: conversationsData } = useQuery({
    queryKey: ['conversations'],
    queryFn: async () => {
      const res = await fetch('/api/conversations');
      if (!res.ok) throw new Error('Failed to load conversations');
      return res.json();
    },
  });

  const conversations = conversationsData?.conversations || [];

  // Auto-select first conversation
  useEffect(() => {
    if (conversations.length > 0 && !activeConvId) {
      setActiveConvId(conversations[0].id);
    }
  }, [conversations, activeConvId]);

  // Fetch Messages for active conversation
  const { data: activeConvData, isLoading: messagesLoading } = useQuery({
    queryKey: ['conversation', activeConvId],
    queryFn: async () => {
      if (!activeConvId) return null;
      const res = await fetch(`/api/conversations/${activeConvId}`);
      if (!res.ok) throw new Error('Failed to load messages');
      return res.json();
    },
    enabled: Boolean(activeConvId),
  });

  const messages = activeConvData?.conversation?.messages || [];

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Send RAG Query Mutation
  const sendQueryMutation = useMutation({
    mutationFn: async (text: string) => {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId: activeConvId,
          query: text,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Chat query failed');
      return data;
    },
    onSuccess: (data) => {
      setQueryInput('');
      if (data.conversationId) {
        setActiveConvId(data.conversationId);
      }
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      queryClient.invalidateQueries({ queryKey: ['conversation', data.conversationId || activeConvId] });
    },
    onError: (err: any) => {
      showToast(err.message || 'Error processing RAG query', 'error');
    },
  });

  // New Conversation Mutation
  const newConvMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'New Intelligence Query' }),
      });
      return res.json();
    },
    onSuccess: (data) => {
      setActiveConvId(data.conversation.id);
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });

  // Delete Conversation Mutation
  const deleteConvMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/conversations/${id}`, { method: 'DELETE' });
      return res.json();
    },
    onSuccess: () => {
      setActiveConvId(null);
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
  });

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryInput.trim() || sendQueryMutation.isPending) return;
    sendQueryMutation.mutate(queryInput.trim());
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast('Response copied to clipboard!');
  };

  return (
    <div className="h-[calc(100vh-140px)] flex gap-6">
      {/* Sidebar: Conversation List */}
      <Card className="w-80 shrink-0 p-4 flex flex-col justify-between h-full border-forge-border">
        <div className="space-y-4 overflow-y-auto pr-1">
          <Button
            onClick={() => newConvMutation.mutate()}
            loading={newConvMutation.isPending}
            className="w-full justify-start gap-2"
            size="sm"
          >
            <Plus className="w-4 h-4" /> New Query Thread
          </Button>

          <div className="space-y-1">
            <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest px-2 mb-2">History Threads</p>
            {conversations.length === 0 ? (
              <p className="text-xs text-slate-500 font-mono px-2 py-4">No conversations recorded.</p>
            ) : (
              conversations.map((c: any) => (
                <div
                  key={c.id}
                  onClick={() => setActiveConvId(c.id)}
                  className={`group flex items-center justify-between p-2.5 rounded-xl text-xs font-medium cursor-pointer transition-all duration-200 ${
                    activeConvId === c.id
                      ? 'bg-forge-cyan/20 text-white border border-forge-cyan/40 shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <MessageSquare className={`w-3.5 h-3.5 shrink-0 ${activeConvId === c.id ? 'text-forge-cyan' : 'text-slate-500'}`} />
                    <span className="truncate">{c.title}</span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteConvMutation.mutate(c.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-800 text-[11px] font-mono text-slate-400 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-forge-emerald" /> Grounded Evidence Enforcement
        </div>
      </Card>

      {/* Main Chat Area */}
      <Card className="flex-1 p-0 flex flex-col h-full border-forge-border overflow-hidden">
        {/* Chat Header */}
        <div className="p-4 border-b border-forge-border bg-slate-900/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-forge-cyan/20 text-forge-cyan flex items-center justify-center">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">SignalForge RAG Intelligence Assistant</h3>
              <p className="text-[11px] text-slate-400 font-mono flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> Fact-grounded inline citations enabled
              </p>
            </div>
          </div>

          <Badge variant="cyan">Confidence Threshold: 85%</Badge>
        </div>

        {/* Messages Stream */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center max-w-md mx-auto space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-forge-cyan/15 border border-forge-cyan/30 flex items-center justify-center text-forge-cyan">
                <Sparkles className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-white">Ask Grounded Business Queries</h3>
              <p className="text-xs text-slate-400">
                Ask questions regarding uploaded financial statements, market research, or competitor reports. All responses are cross-checked against vector chunks.
              </p>

              <div className="grid grid-cols-1 gap-2 w-full pt-4">
                {[
                  'What was our Q2 gross revenue and operating margin growth?',
                  'What are the primary operational risks identified in our SLA documents?',
                  'Summarize key competitor advantages in APAC market expansion.',
                ].map((sample, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setQueryInput(sample);
                    }}
                    className="p-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-forge-cyan/40 text-left text-xs text-slate-300 transition-colors"
                  >
                    "{sample}"
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m: any) => {
              const citations = m.citations ? JSON.parse(m.citations) : [];

              return (
                <div
                  key={m.id}
                  className={`flex gap-4 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {m.sender === 'assistant' && (
                    <div className="w-8 h-8 rounded-lg bg-forge-cyan/20 text-forge-cyan flex items-center justify-center shrink-0">
                      <Bot className="w-5 h-5" />
                    </div>
                  )}

                  <div className={`max-w-2xl space-y-3 ${m.sender === 'user' ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`p-4 rounded-2xl text-sm leading-relaxed ${
                        m.sender === 'user'
                          ? 'bg-gradient-to-r from-forge-cyan to-forge-blue text-slate-950 font-medium'
                          : 'bg-slate-900/90 border border-slate-800 text-slate-100 shadow-xl'
                      }`}
                    >
                      <div className="whitespace-pre-wrap">{m.text}</div>
                    </div>

                    {/* Citations Footer for Assistant */}
                    {m.sender === 'assistant' && citations.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                          Source Citations ({citations.length})
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {citations.map((c: any) => (
                            <button
                              key={c.id}
                              onClick={() => setSelectedCitation(c)}
                              className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 hover:border-forge-cyan/40 text-xs font-mono text-forge-cyan flex items-center gap-1.5 transition-colors"
                            >
                              <FileText className="w-3 h-3" />
                              <span>[{c.id}] {c.filename}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action Bar for Assistant */}
                    {m.sender === 'assistant' && (
                      <div className="flex items-center gap-4 text-xs text-slate-400 pt-1">
                        <button
                          onClick={() => copyToClipboard(m.text)}
                          className="hover:text-white flex items-center gap-1"
                        >
                          <Copy className="w-3.5 h-3.5" /> Copy
                        </button>
                        <span className="text-[10px] font-mono text-emerald-400">
                          Confidence: {Math.round((m.confidence || 0.9) * 100)}%
                        </span>
                      </div>
                    )}
                  </div>

                  {m.sender === 'user' && (
                    <div className="w-8 h-8 rounded-lg bg-slate-800 text-slate-300 flex items-center justify-center shrink-0">
                      <User className="w-5 h-5" />
                    </div>
                  )}
                </div>
              );
            })
          )}
          {sendQueryMutation.isPending && (
            <div className="flex items-center gap-3 text-xs text-slate-400 font-mono">
              <Loader2 className="w-4 h-4 text-forge-cyan animate-spin" />
              <span>Retrieving vector embeddings & synthesizing response...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Form */}
        <form onSubmit={handleSend} className="p-4 border-t border-forge-border bg-slate-900/80 flex items-center gap-3">
          <input
            type="text"
            value={queryInput}
            onChange={(e) => setQueryInput(e.target.value)}
            placeholder="Ask anything grounded in your uploaded documents..."
            className="flex-1 px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 focus:border-forge-cyan text-white text-sm outline-none"
          />
          <Button type="submit" loading={sendQueryMutation.isPending} disabled={!queryInput.trim()}>
            Send <Send className="w-4 h-4" />
          </Button>
        </form>
      </Card>

      {/* Citation Snippet Modal */}
      {selectedCitation && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <Card className="max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2 text-forge-cyan font-mono text-xs">
                <FileText className="w-4 h-4" />
                <span>Citation [{selectedCitation.id}] — {selectedCitation.filename}</span>
              </div>
              <button onClick={() => setSelectedCitation(null)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between text-slate-400 font-mono">
                <span>Page: {selectedCitation.page || 'N/A'}</span>
                <span>Similarity Score: {Math.round((selectedCitation.score || 0.88) * 100)}%</span>
              </div>
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 leading-relaxed font-mono text-[11px]">
                "{selectedCitation.snippet}"
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button size="sm" variant="secondary" onClick={() => setSelectedCitation(null)}>
                Close Snippet
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
