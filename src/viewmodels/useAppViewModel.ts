import { useState, useEffect, useCallback } from 'react';
import { Team, Selection, Agent, Message } from '../types';
import { IAppAdapter, defaultAdapter } from './adapter';

export function useAppViewModel(adapter: IAppAdapter = defaultAdapter) {
  const [teams, setTeams] = useState<Team[]>([]);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    adapter.getTeams().then(data => {
      if (mounted) {
        setTeams(data);
        if (data.length > 0 && !selection) {
          setSelection({ type: 'orchestration', teamId: data[0].id });
        }
        setIsLoading(false);
      }
    }).catch(err => {
      console.error("Failed to load teams:", err);
      if (mounted) setIsLoading(false);
    });
    return () => { mounted = false; };
  }, [adapter]);

  const updateTeamsState = useCallback((newTeams: Team[]) => {
    setTeams(newTeams);
    adapter.saveTeams(newTeams).catch(console.error);
  }, [adapter]);

  const handleUpdateTeam = useCallback((updatedTeam: Team) => {
    updateTeamsState(teams.map(t => t.id === updatedTeam.id ? updatedTeam : t));
  }, [teams, updateTeamsState]);

  const handleAddTeam = useCallback(() => {
    const newTeam: Team = {
      id: `team-${Date.now()}`,
      name: 'New Team',
      description: '',
      agents: [],
      workflows: [],
      events: []
    };
    const newTeams = [...teams, newTeam];
    updateTeamsState(newTeams);
    setSelection({ type: 'orchestration', teamId: newTeam.id });
    return newTeam;
  }, [teams, updateTeamsState]);

  const handleRenameTeam = useCallback((teamId: string, newName: string) => {
    updateTeamsState(teams.map(t => t.id === teamId ? { ...t, name: newName } : t));
  }, [teams, updateTeamsState]);

  const handleRenameAgent = useCallback((teamId: string, agentId: string, newName: string) => {
    updateTeamsState(teams.map(team => {
      if (team.id !== teamId) return team;
      return {
        ...team,
        agents: team.agents.map(agent => 
          agent.id === agentId ? { ...agent, name: newName } : agent
        )
      };
    }));
  }, [teams, updateTeamsState]);

  const handleAddAgent = useCallback((teamId: string) => {
    const newAgentId = `agent-${Date.now()}`;
    updateTeamsState(teams.map(team => {
      if (team.id !== teamId) return team;
      const newAgent: Agent = {
        id: newAgentId,
        name: 'New Agent',
        description: 'A new agent',
        systemPrompt: '',
        messages: [],
        status: 'idle'
      };
      return {
        ...team,
        agents: [...team.agents, newAgent]
      };
    }));
    return newAgentId;
  }, [teams, updateTeamsState]);

  const handleCopyAgent = useCallback((teamId: string, agentId: string) => {
    updateTeamsState(teams.map(team => {
      if (team.id !== teamId) return team;
      const agentToCopy = team.agents.find(a => a.id === agentId);
      if (!agentToCopy) return team;
      
      const newAgent: Agent = {
        ...agentToCopy,
        id: `agent-${Date.now()}`,
        name: `${agentToCopy.name} (Copy)`,
        messages: [],
        status: 'idle'
      };
      return {
        ...team,
        agents: [...team.agents, newAgent]
      };
    }));
  }, [teams, updateTeamsState]);

  const handleUpdateAgent = useCallback((teamId: string, agentId: string, updates: Partial<Agent>) => {
    updateTeamsState(teams.map(team => {
      if (team.id !== teamId) return team;
      return {
        ...team,
        agents: team.agents.map(agent => 
          agent.id === agentId ? { ...agent, ...updates } : agent
        )
      };
    }));
  }, [teams, updateTeamsState]);

  const handleSendMessage = useCallback((teamId: string, agentId: string, text: string) => {
    updateTeamsState(teams.map(team => {
      if (team.id !== teamId) return team;
      return {
        ...team,
        agents: team.agents.map(agent => {
          if (agent.id !== agentId) return agent;
          const newMessage: Message = {
            id: Date.now().toString(),
            sender: 'user',
            text,
            timestamp: Date.now()
          };
          // Mock agent response
          const responseMessage: Message = {
            id: (Date.now() + 1).toString(),
            sender: 'agent',
            text: `收到你的消息："${text}"。我正在处理...`,
            timestamp: Date.now() + 1000
          };
          return {
            ...agent,
            messages: [...agent.messages, newMessage, responseMessage]
          };
        })
      };
    }));
  }, [teams, updateTeamsState]);

  const selectedTeam = selection ? teams.find(t => t.id === selection.teamId) : null;
  const selectedAgent = selection?.type === 'agent' && selectedTeam 
    ? selectedTeam.agents.find(a => a.id === selection.agentId) 
    : null;

  return {
    teams,
    selection,
    isLoading,
    selectedTeam,
    selectedAgent,
    setSelection,
    handleUpdateTeam,
    handleAddTeam,
    handleRenameTeam,
    handleRenameAgent,
    handleAddAgent,
    handleCopyAgent,
    handleUpdateAgent,
    handleSendMessage
  };
}
