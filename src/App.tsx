import React, { useState } from 'react';
import { Team, Selection, Message, Agent } from './types';
import Sidebar from './components/Sidebar';
import AgentChat from './components/AgentChat';
import TeamOrchestration from './components/TeamOrchestration';

const initialData: Team[] = [
  {
    id: 'team-1',
    name: '研发团队',
    description: '负责核心产品研发的智能体团队',
    agents: [
      {
        id: 'agent-1-1',
        name: '前端工程师',
        description: '精通React和Tailwind CSS',
        systemPrompt: '你是一个资深前端工程师...',
        status: 'idle',
        messages: [
          { id: 'm1', sender: 'agent', text: '你好！我是前端工程师，有什么我可以帮你的吗？', timestamp: Date.now() - 10000 }
        ]
      },
      {
        id: 'agent-1-2',
        name: '后端工程师',
        description: '精通Node.js和数据库设计',
        systemPrompt: '你是一个资深后端工程师...',
        status: 'idle',
        messages: []
      }
    ],
    workflows: [],
    events: []
  },
  {
    id: 'team-2',
    name: '市场营销团队',
    description: '负责产品推广和市场调研',
    agents: [
      {
        id: 'agent-2-1',
        name: '文案策划',
        description: '擅长撰写吸引人的营销文案',
        systemPrompt: '你是一个创意文案策划...',
        status: 'idle',
        messages: []
      }
    ],
    workflows: [],
    events: []
  }
];

export default function App() {
  const [teams, setTeams] = useState<Team[]>(initialData);
  const [selection, setSelection] = useState<Selection>({ type: 'orchestration', teamId: 'team-1' });

  const handleUpdateTeam = (updatedTeam: Team) => {
    setTeams(teams.map(t => t.id === updatedTeam.id ? updatedTeam : t));
  };

  const handleAddTeam = () => {
    const newTeam: Team = {
      id: `team-${Date.now()}`,
      name: 'New Team',
      description: '',
      agents: [],
      workflows: [],
      events: []
    };
    setTeams([...teams, newTeam]);
    setSelection({ type: 'orchestration', teamId: newTeam.id });
    return newTeam;
  };

  const handleRenameTeam = (teamId: string, newName: string) => {
    setTeams(teams.map(t => t.id === teamId ? { ...t, name: newName } : t));
  };

  const handleRenameAgent = (teamId: string, agentId: string, newName: string) => {
    setTeams(teams.map(team => {
      if (team.id !== teamId) return team;
      return {
        ...team,
        agents: team.agents.map(agent => 
          agent.id === agentId ? { ...agent, name: newName } : agent
        )
      };
    }));
  };

  const handleAddAgent = (teamId: string) => {
    const newAgentId = `agent-${Date.now()}`;
    setTeams(teams.map(team => {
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
  };

  const handleCopyAgent = (teamId: string, agentId: string) => {
    setTeams(teams.map(team => {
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
  };

  const handleUpdateAgent = (teamId: string, agentId: string, updates: Partial<Agent>) => {
    setTeams(teams.map(team => {
      if (team.id !== teamId) return team;
      return {
        ...team,
        agents: team.agents.map(agent => 
          agent.id === agentId ? { ...agent, ...updates } : agent
        )
      };
    }));
  };

  const handleSendMessage = (teamId: string, agentId: string, text: string) => {
    setTeams(teams.map(team => {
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
  };

  const selectedTeam = selection ? teams.find(t => t.id === selection.teamId) : null;
  const selectedAgent = selection?.type === 'agent' && selectedTeam 
    ? selectedTeam.agents.find(a => a.id === selection.agentId) 
    : null;

  return (
    <div className="flex h-screen w-full bg-white text-gray-800 font-sans antialiased overflow-hidden selection:bg-gray-200 selection:text-black">
      <Sidebar 
        teams={teams} 
        selection={selection} 
        onSelect={setSelection}
        onAddTeam={handleAddTeam}
        onRenameTeam={handleRenameTeam}
        onAddAgent={handleAddAgent}
        onCopyAgent={handleCopyAgent}
        onRenameAgent={handleRenameAgent}
      />
      
      <main className="flex-1 flex flex-col h-full bg-white relative">
        {selection?.type === 'agent' && selectedTeam && selectedAgent && (
          <AgentChat 
            team={selectedTeam} 
            agent={selectedAgent} 
            onSendMessage={(text) => handleSendMessage(selectedTeam.id, selectedAgent.id, text)} 
            onUpdateAgent={(updates) => handleUpdateAgent(selectedTeam.id, selectedAgent.id, updates)}
          />
        )}

        {selection?.type === 'orchestration' && selectedTeam && (
          <TeamOrchestration 
            team={selectedTeam} 
            onUpdateTeam={handleUpdateTeam} 
          />
        )}

        {!selection && (
          <div className="flex-1 flex items-center justify-center bg-[#fafafa]">
            <p className="text-xs text-gray-400 tracking-[0.2em] uppercase font-light">
              Select a team or agent
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
