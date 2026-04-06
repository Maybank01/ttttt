import React, { useState, useRef, useEffect } from 'react';
import { Team, Selection } from '../types';
import { ChevronDown, ChevronRight, Plus, Loader2, Workflow } from 'lucide-react';

interface SidebarProps {
  teams: Team[];
  selection: Selection;
  onSelect: (selection: Selection) => void;
  onAddTeam: () => Team;
  onRenameTeam: (teamId: string, newName: string) => void;
  onAddAgent: (teamId: string) => string;
  onCopyAgent: (teamId: string, agentId: string) => void;
  onRenameAgent: (teamId: string, agentId: string, newName: string) => void;
}

export default function Sidebar({ teams, selection, onSelect, onAddTeam, onRenameTeam, onAddAgent, onCopyAgent, onRenameAgent }: SidebarProps) {
  const [expandedTeams, setExpandedTeams] = useState<Set<string>>(new Set(teams.map(t => t.id)));
  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
  const [editingAgentId, setEditingAgentId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState('');
  const [copyingAgentId, setCopyingAgentId] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{
    type: 'team' | 'agent';
    teamId: string;
    agentId?: string;
    x: number;
    y: number;
  } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const agentInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingTeamId && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingTeamId]);

  useEffect(() => {
    if (editingAgentId && agentInputRef.current) {
      agentInputRef.current.focus();
      agentInputRef.current.select();
    }
  }, [editingAgentId]);

  useEffect(() => {
    const handleClickOutside = () => setContextMenu(null);
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const toggleTeam = (teamId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newExpanded = new Set(expandedTeams);
    if (newExpanded.has(teamId)) {
      newExpanded.delete(teamId);
    } else {
      newExpanded.add(teamId);
    }
    setExpandedTeams(newExpanded);
  };

  const handleAddClick = () => {
    const newTeam = onAddTeam();
    const newExpanded = new Set(expandedTeams);
    newExpanded.add(newTeam.id);
    setExpandedTeams(newExpanded);
    setEditingTeamId(newTeam.id);
    setEditingName(newTeam.name);
  };

  const handleRenameSubmit = (teamId: string) => {
    if (editingName.trim()) {
      onRenameTeam(teamId, editingName.trim());
    }
    setEditingTeamId(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent, teamId: string) => {
    if (e.key === 'Enter') {
      handleRenameSubmit(teamId);
    } else if (e.key === 'Escape') {
      setEditingTeamId(null);
    }
  };

  const handleAgentRenameSubmit = (teamId: string, agentId: string) => {
    if (editingName.trim()) {
      onRenameAgent(teamId, agentId, editingName.trim());
    }
    setEditingAgentId(null);
  };

  const handleAgentKeyDown = (e: React.KeyboardEvent, teamId: string, agentId: string) => {
    if (e.key === 'Enter') {
      handleAgentRenameSubmit(teamId, agentId);
    } else if (e.key === 'Escape') {
      setEditingAgentId(null);
    }
  };

  const handleTeamContextMenu = (e: React.MouseEvent, teamId: string) => {
    e.preventDefault();
    setContextMenu({
      type: 'team',
      teamId,
      x: e.clientX,
      y: e.clientY
    });
  };

  const handleAgentContextMenu = (e: React.MouseEvent, teamId: string, agentId: string) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({
      type: 'agent',
      teamId,
      agentId,
      x: e.clientX,
      y: e.clientY
    });
  };

  const handleCopyAgentClick = async (teamId: string, agentId: string) => {
    setContextMenu(null);
    setCopyingAgentId(agentId);
    await new Promise(resolve => setTimeout(resolve, 3000));
    onCopyAgent(teamId, agentId);
    setCopyingAgentId(null);
  };

  return (
    <div className="w-64 h-full bg-[#fafafa] border-r border-gray-100 flex flex-col z-20">
      <div className="p-8 pb-4">
        <span className="font-light text-xl tracking-[0.2em] text-gray-900 uppercase">Codex</span>
      </div>

      <div className="flex-1 overflow-y-auto py-4 px-4">
        <div className="mb-6 flex items-center justify-between px-2">
          <span className="text-[10px] font-medium text-gray-400 tracking-[0.15em] uppercase">Teams</span>
          <button onClick={handleAddClick} className="text-gray-400 hover:text-gray-900 transition-colors">
            <Plus size={14} strokeWidth={1.5} />
          </button>
        </div>

        <div className="space-y-4">
          {teams.map(team => {
            const isTeamSelected = selection?.type === 'orchestration' && selection.teamId === team.id;
            const isExpanded = expandedTeams.has(team.id);

            return (
              <div key={team.id} className="space-y-1">
                <div 
                  className={`flex items-center justify-between px-2 py-1.5 rounded-sm cursor-pointer transition-all duration-300 ${
                    isTeamSelected 
                      ? 'bg-white shadow-sm text-gray-900' 
                      : 'text-gray-500 hover:text-gray-900'
                  }`}
                  onClick={() => onSelect({ type: 'orchestration', teamId: team.id })}
                  onContextMenu={(e) => handleTeamContextMenu(e, team.id)}
                >
                  <div className="flex items-center gap-2 w-full">
                    <button onClick={(e) => toggleTeam(team.id, e)} className="text-gray-400 hover:text-gray-900 transition-colors shrink-0">
                      {isExpanded ? <ChevronDown size={14} strokeWidth={1.5} /> : <ChevronRight size={14} strokeWidth={1.5} />}
                    </button>
                    {editingTeamId === team.id ? (
                      <input
                        ref={inputRef}
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onBlur={() => handleRenameSubmit(team.id)}
                        onKeyDown={(e) => handleKeyDown(e, team.id)}
                        onClick={(e) => e.stopPropagation()}
                        className="bg-transparent border-b border-gray-300 outline-none text-sm tracking-wide font-medium w-full text-gray-900 pb-0.5"
                      />
                    ) : (
                      <span 
                        className={`text-sm tracking-wide truncate flex-1 ${isTeamSelected ? 'font-medium' : 'font-light'}`}
                        onDoubleClick={(e) => {
                          e.stopPropagation();
                          setEditingTeamId(team.id);
                          setEditingName(team.name);
                        }}
                      >
                        {team.name}
                      </span>
                    )}
                  </div>
                </div>

                {isExpanded && (
                  <div className="pl-6 space-y-0.5 mt-1">
                    {team.agents.map(agent => {
                      const isAgentSelected = selection?.type === 'agent' && selection.agentId === agent.id;
                      return (
                        <div
                          key={agent.id}
                          className={`flex items-center gap-2 px-2 py-1.5 rounded-sm cursor-pointer transition-all duration-300 ${
                            isAgentSelected 
                              ? 'bg-white shadow-sm text-gray-900' 
                              : 'text-gray-400 hover:text-gray-900'
                          }`}
                          onClick={() => onSelect({ type: 'agent', teamId: team.id, agentId: agent.id })}
                          onContextMenu={(e) => handleAgentContextMenu(e, team.id, agent.id)}
                        >
                          {copyingAgentId === agent.id ? (
                            <Loader2 size={12} className="animate-spin text-gray-400 shrink-0" />
                          ) : (
                            <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${agent.status === 'running' ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                          )}
                          {editingAgentId === agent.id ? (
                            <input
                              ref={agentInputRef}
                              value={editingName}
                              onChange={(e) => setEditingName(e.target.value)}
                              onBlur={() => handleAgentRenameSubmit(team.id, agent.id)}
                              onKeyDown={(e) => handleAgentKeyDown(e, team.id, agent.id)}
                              onClick={(e) => e.stopPropagation()}
                              className="bg-transparent border-b border-gray-300 outline-none text-[13px] tracking-wide font-medium w-full text-gray-900 pb-0.5"
                            />
                          ) : (
                            <span 
                              className={`text-[13px] tracking-wide truncate flex-1 ${isAgentSelected ? 'font-medium' : 'font-light'}`}
                              onDoubleClick={(e) => {
                                e.stopPropagation();
                                setEditingAgentId(agent.id);
                                setEditingName(agent.name);
                              }}
                            >
                              {agent.name}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {contextMenu && (
        <div 
          className="fixed bg-white border border-gray-100 shadow-sm rounded-sm py-1 z-50 min-w-[140px]"
          style={{ top: contextMenu.y, left: contextMenu.x }}
        >
          {contextMenu.type === 'team' && (
            <button 
              className="w-full text-left px-4 py-2 text-[13px] font-light text-gray-600 hover:bg-[#fafafa] hover:text-gray-900 transition-colors"
              onClick={() => {
                const newAgentId = onAddAgent(contextMenu.teamId);
                setExpandedTeams(new Set(expandedTeams).add(contextMenu.teamId));
                setEditingAgentId(newAgentId);
                setEditingName('New Agent');
                setContextMenu(null);
              }}
            >
              Create Agent
            </button>
          )}
          {contextMenu.type === 'agent' && (
            <>
              <button 
                className="w-full text-left px-4 py-2 text-[13px] font-light text-gray-600 hover:bg-[#fafafa] hover:text-gray-900 transition-colors"
                onClick={() => {
                  setEditingAgentId(contextMenu.agentId!);
                  const agent = teams.find(t => t.id === contextMenu.teamId)?.agents.find(a => a.id === contextMenu.agentId);
                  if (agent) setEditingName(agent.name);
                  setContextMenu(null);
                }}
              >
                Rename Agent
              </button>
              <button 
                className="w-full text-left px-4 py-2 text-[13px] font-light text-gray-600 hover:bg-[#fafafa] hover:text-gray-900 transition-colors"
                onClick={() => handleCopyAgentClick(contextMenu.teamId, contextMenu.agentId!)}
              >
                Copy Agent
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
