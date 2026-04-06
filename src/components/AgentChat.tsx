import React, { useState, useRef, useEffect } from 'react';
import { Team, Agent } from '../types';
import { ArrowRight, Play, Square } from 'lucide-react';

interface AgentChatProps {
  team: Team;
  agent: Agent;
  onSendMessage: (text: string) => void;
  onUpdateAgent?: (updates: Partial<Agent>) => void;
}

export default function AgentChat({ team, agent, onSendMessage, onUpdateAgent }: AgentChatProps) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [agent.messages]);

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 128)}px`;
  };

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim()) return;
    onSendMessage(input.trim());
    setInput('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
      if (e.currentTarget) {
        e.currentTarget.style.height = 'auto';
      }
    }
  };

  const handleToggleStatus = () => {
    if (onUpdateAgent) {
      onUpdateAgent({ status: agent.status === 'running' ? 'idle' : 'running' });
    }
  };

  return (
    <div className="flex-1 flex bg-white overflow-hidden relative">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="h-20 border-b border-gray-100 px-8 flex items-center justify-between bg-white/90 backdrop-blur-sm shrink-0 z-10">
          <div className="flex items-center gap-4">
            <div className="flex flex-col">
              <div className="flex items-center gap-3">
                <h1 className="font-light text-xl text-gray-900 tracking-wide">{agent.name}</h1>
                <div className={`flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium tracking-wider uppercase ${
                  agent.status === 'running' ? 'bg-green-50 text-green-600' : 'bg-gray-100 text-gray-500'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${agent.status === 'running' ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                  {agent.status === 'running' ? 'Running' : 'Idle'}
                </div>
              </div>
              <p className="text-[10px] font-medium text-gray-400 tracking-[0.15em] uppercase mt-1">{team.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={handleToggleStatus}
              className={`flex items-center gap-2 px-4 py-2 rounded-sm text-xs font-medium tracking-wide transition-colors ${
                agent.status === 'running' 
                  ? 'bg-red-50 text-red-600 hover:bg-red-100' 
                  : 'bg-gray-900 text-white hover:bg-gray-800'
              }`}
            >
              {agent.status === 'running' ? (
                <><Square size={14} /> Stop Agent</>
              ) : (
                <><Play size={14} /> Start Agent</>
              )}
            </button>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8">
        {agent.messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4">
            <p className="text-xs tracking-[0.1em] uppercase font-light text-gray-300">
              No messages
            </p>
            <p className="text-sm font-light max-w-sm text-center text-gray-400">
              {agent.description}
            </p>
          </div>
        ) : (
          agent.messages.map((msg) => {
            const isUser = msg.sender === 'user';
            
            return (
              <div key={msg.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                <div className="flex items-baseline gap-3 mb-2">
                  <span className="text-[10px] font-medium text-gray-400 tracking-[0.1em] uppercase">
                    {isUser ? 'You' : agent.name}
                  </span>
                  <span className="text-[10px] font-light text-gray-300">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div className={`px-5 py-3 max-w-[75%] text-[14px] leading-relaxed font-light ${
                  isUser 
                    ? 'bg-gray-900 text-white rounded-l-lg rounded-br-lg' 
                    : 'bg-[#fafafa] text-gray-800 border border-gray-100 rounded-r-lg rounded-bl-lg'
                }`}>
                  <p className="whitespace-pre-wrap">{msg.text}</p>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

        {/* Input Area */}
        <div className="p-8 bg-white">
          <form 
            onSubmit={handleSend}
            className="max-w-3xl mx-auto flex items-end gap-4 border-b border-gray-200 pb-2 focus-within:border-gray-900 transition-colors duration-300"
          >
            <textarea
              value={input}
              onChange={handleInput}
              onKeyDown={handleKeyDown}
              placeholder="Type a message..."
              className="flex-1 max-h-32 min-h-[24px] bg-transparent border-none focus:ring-0 resize-none py-1 text-[14px] font-light text-gray-900 placeholder-gray-300"
              rows={1}
              style={{ height: 'auto' }}
            />
            <button
              type="submit"
              disabled={!input.trim()}
              className="shrink-0 pb-1 text-gray-300 hover:text-gray-900 disabled:text-gray-200 transition-colors"
            >
              <ArrowRight size={20} strokeWidth={1.5} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
