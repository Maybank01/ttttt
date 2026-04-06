import React from 'react';
import Sidebar from './components/Sidebar';
import AgentChat from './components/AgentChat';
import TeamOrchestration from './components/TeamOrchestration';
import { useAppViewModel } from './viewmodels';

export default function App() {
  const {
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
  } = useAppViewModel();

  if (isLoading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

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
