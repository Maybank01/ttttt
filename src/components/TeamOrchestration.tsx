import React, { useState, useId, useRef, useEffect } from 'react';
import { Team, Workflow, ExecutionMode, TeamEvent } from '../types';
import { Plus, Trash2, Zap, PlayCircle, Users, MessageSquare, Flag, Settings2, Workflow as WorkflowIcon, X, Book, Activity, Download, Upload, MoreVertical } from 'lucide-react';

interface TeamOrchestrationProps {
  team: Team;
  onUpdateTeam: (team: Team) => void;
}

const TagInput = ({ tags, onChange, placeholder, colorClass, suggestions = [] }: { tags: string[], onChange: (tags: string[]) => void, placeholder: string, colorClass: string, suggestions?: string[] }) => {
  const availableSuggestions = Array.from(new Set(suggestions)).filter(s => !tags.includes(s));

  return (
    <div className="flex flex-wrap gap-2 items-center bg-white border border-gray-200 rounded-lg px-3 py-2 focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500 transition-all shadow-sm min-h-[42px]">
      {tags.map(tag => (
        <span key={tag} className={`flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium ${colorClass}`}>
          {tag}
          <button onClick={() => onChange(tags.filter(t => t !== tag))} className="hover:opacity-70 focus:outline-none">
            <X size={12} />
          </button>
        </span>
      ))}
      {availableSuggestions.length > 0 ? (
        <select
          value=""
          onChange={e => {
            if (e.target.value) {
              onChange([...tags, e.target.value]);
            }
          }}
          className="flex-1 min-w-[120px] bg-transparent border-none p-0 text-sm focus:ring-0 text-gray-700 cursor-pointer outline-none"
        >
          <option value="" disabled>{tags.length === 0 ? placeholder : 'Select event...'}</option>
          {availableSuggestions.map(s => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      ) : (
        <span className="text-xs text-gray-400 italic px-1">
          {suggestions.length === 0 ? 'No events defined' : 'All events selected'}
        </span>
      )}
    </div>
  );
};

const LoopInput = ({ value, mode, onChange }: { value: number, mode: ExecutionMode, onChange: (val: number) => void }) => {
  const [localValue, setLocalValue] = useState<string>(value.toString());

  useEffect(() => {
    setLocalValue(value.toString());
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalValue(e.target.value);
  };

  const handleBlur = () => {
    const parsed = parseFloat(localValue);
    if (isNaN(parsed) || parsed < 0) {
      setLocalValue(value.toString());
    } else {
      onChange(parsed);
      setLocalValue(parsed.toString());
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.currentTarget.blur();
    }
  };

  return (
    <input
      type="number"
      min="0"
      step={mode === 'TimeLoop' ? '0.5' : '1'}
      value={localValue}
      onChange={handleChange}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm"
    />
  );
};

const EventRow = ({ event, onUpdate, onDelete, allEvents }: { event: TeamEvent, onUpdate: (updates: Partial<TeamEvent>) => void, onDelete: () => void, allEvents: TeamEvent[] }) => {
  const [localName, setLocalName] = useState(event.name);
  const isDuplicate = allEvents.some(e => e.id !== event.id && e.name === localName);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    setLocalName(newName);
    if (!allEvents.some(ev => ev.id !== event.id && ev.name === newName)) {
      onUpdate({ name: newName });
    }
  };

  const handleBlur = () => {
    if (isDuplicate) {
      setLocalName(event.name);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-sm p-6 flex gap-6 items-start group transition-all hover:shadow-md">
      <div className="w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center shrink-0">
        <Activity size={18} className="text-indigo-600" />
      </div>
      <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
            Event Name
          </label>
          <input
            type="text"
            value={localName}
            onChange={handleNameChange}
            onBlur={handleBlur}
            placeholder="e.g. task_completed"
            className={`w-full bg-white border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 transition-all shadow-sm font-mono ${isDuplicate ? 'border-red-500 focus:ring-red-500/20 focus:border-red-500' : 'border-gray-200 focus:ring-indigo-500/20 focus:border-indigo-500'}`}
          />
          {isDuplicate && <p className="text-xs text-red-500 mt-1">Event name must be unique.</p>}
        </div>
        <div className="space-y-2">
          <label className="block text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
            Description
          </label>
          <input
            type="text"
            value={event.description}
            onChange={(e) => onUpdate({ description: e.target.value })}
            placeholder="What does this event represent?"
            className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm"
          />
        </div>
      </div>
      <button
        onClick={onDelete}
        className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-2 rounded-md hover:bg-red-50 mt-6"
      >
        <Trash2 size={18} />
      </button>
    </div>
  );
};

export default function TeamOrchestration({ team, onUpdateTeam }: TeamOrchestrationProps) {
  const [activeTab, setActiveTab] = useState<'workflows' | 'events'>('workflows');
  const [showMenu, setShowMenu] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAddWorkflow = () => {
    const newWorkflow: Workflow = {
      id: `workflow-${Date.now()}`,
      name: 'New Workflow',
      triggerEvents: [],
      executionMode: 'OneShot',
      loopValue: 0,
      targetAgentIds: [],
      prompt: '',
      endEvents: []
    };
    onUpdateTeam({
      ...team,
      workflows: [...(team.workflows || []), newWorkflow]
    });
  };

  const handleUpdateWorkflow = (workflowId: string, updates: Partial<Workflow>) => {
    onUpdateTeam({
      ...team,
      workflows: (team.workflows || []).map(w => w.id === workflowId ? { ...w, ...updates } : w)
    });
  };

  const handleDeleteWorkflow = (workflowId: string) => {
    onUpdateTeam({
      ...team,
      workflows: (team.workflows || []).filter(w => w.id !== workflowId)
    });
  };

  const handleAddEvent = () => {
    let baseName = 'new_event';
    let name = baseName;
    let counter = 1;
    while ((team.events || []).some(e => e.name === name)) {
      name = `${baseName}_${counter}`;
      counter++;
    }
    
    const newEvent: TeamEvent = {
      id: `event-${Date.now()}`,
      name: name,
      description: ''
    };
    onUpdateTeam({
      ...team,
      events: [...(team.events || []), newEvent]
    });
  };

  const handleUpdateEvent = (eventId: string, updates: Partial<TeamEvent>) => {
    onUpdateTeam({
      ...team,
      events: (team.events || []).map(e => e.id === eventId ? { ...e, ...updates } : e)
    });
  };

  const handleDeleteEvent = (eventId: string) => {
    onUpdateTeam({
      ...team,
      events: (team.events || []).filter(e => e.id !== eventId)
    });
  };

  const eventSuggestions = (team.events || []).map(e => e.name);

  const handleExport = () => {
    const exportData = {
      teamName: team.name,
      workflows: team.workflows || [],
      events: team.events || []
    };
    const dataStr = JSON.stringify(exportData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${team.name.replace(/\s+/g, '_').toLowerCase()}_orchestration.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setShowMenu(false);
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const parsed = JSON.parse(content);
        
        if (parsed && (parsed.workflows || parsed.events)) {
          onUpdateTeam({
            ...team,
            workflows: parsed.workflows || team.workflows || [],
            events: parsed.events || team.events || []
          });
        }
      } catch (error) {
        console.error("Failed to parse JSON", error);
        alert("Invalid JSON file. Please upload a valid orchestration export.");
      }
    };
    reader.readAsText(file);
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setShowMenu(false);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#fafafa] overflow-hidden">
      <div className="h-20 border-b border-gray-200 px-8 flex items-center justify-between bg-white shrink-0 shadow-sm z-10">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center">
              <WorkflowIcon className="text-indigo-600" size={18} strokeWidth={2} />
            </div>
            <div>
              <h1 className="font-medium text-lg text-gray-900 tracking-tight">
                {team.name}
              </h1>
              <p className="text-[11px] text-gray-500 font-medium tracking-wider uppercase">Orchestration</p>
            </div>
          </div>
          
          <div className="h-8 w-px bg-gray-200 mx-2"></div>
          
          <div className="flex items-center bg-gray-100 p-1 rounded-lg">
            <button
              onClick={() => setActiveTab('workflows')}
              className={`flex items-center gap-2 px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                activeTab === 'workflows' 
                  ? 'bg-white text-gray-900 shadow-sm' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <WorkflowIcon size={16} /> Workflows
            </button>
            <button
              onClick={() => setActiveTab('events')}
              className={`flex items-center gap-2 px-4 py-1.5 text-sm font-medium rounded-md transition-all ${
                activeTab === 'events' 
                  ? 'bg-white text-gray-900 shadow-sm' 
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Book size={16} /> Event Dictionary
            </button>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <button
              onClick={() => setShowMenu(!showMenu)}
              className="p-2 text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              title="More Options"
            >
              <MoreVertical size={20} />
            </button>

            {showMenu && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)}></div>
                <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-20 py-1">
                  <button
                    onClick={() => { fileInputRef.current?.click(); }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                  >
                    <Upload size={16} /> Import JSON
                  </button>
                  <button
                    onClick={handleExport}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                  >
                    <Download size={16} /> Export JSON
                  </button>
                </div>
              </>
            )}
            <input
              type="file"
              accept=".json"
              ref={fileInputRef}
              onChange={handleImport}
              className="hidden"
            />
          </div>

          {activeTab === 'workflows' ? (
            <button 
              onClick={handleAddWorkflow}
              className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors shadow-sm"
            >
              <Plus size={16} /> New Workflow
            </button>
          ) : (
            <button 
              onClick={handleAddEvent}
              className="flex items-center gap-2 px-4 py-2 bg-gray-900 text-white rounded-lg text-sm font-medium hover:bg-gray-800 transition-colors shadow-sm"
            >
              <Plus size={16} /> Define Event
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8">
        {activeTab === 'workflows' && (
          <div className="max-w-4xl mx-auto space-y-6">
            {(!team.workflows || team.workflows.length === 0) && (
              <div className="text-center py-16 bg-white border border-dashed border-gray-200 rounded-xl">
                <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <WorkflowIcon size={24} className="text-gray-400" />
                </div>
                <h3 className="text-sm font-medium text-gray-900 mb-1">No workflows yet</h3>
                <p className="text-xs text-gray-500 mb-4">Create a workflow to automate your agents.</p>
                <button 
                  onClick={handleAddWorkflow}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors shadow-sm"
                >
                  <Plus size={16} /> Create Workflow
                </button>
              </div>
            )}

            {(team.workflows || []).map(workflow => (
              <div key={workflow.id} className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden transition-all hover:shadow-md">
                <div className="bg-gray-50/50 px-6 py-4 border-b border-gray-100 flex justify-between items-center group">
                  <input
                    type="text"
                    value={workflow.name}
                    onChange={(e) => handleUpdateWorkflow(workflow.id, { name: e.target.value })}
                    className="bg-transparent border-none p-0 text-base font-medium text-gray-900 focus:ring-0 placeholder-gray-400 w-64"
                    placeholder="Workflow Name"
                  />
                  <button
                    onClick={() => handleDeleteWorkflow(workflow.id)}
                    className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-md hover:bg-red-50"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <div className="p-6 space-y-6">
                  <div className="grid grid-cols-2 gap-8">
                    {/* Trigger */}
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                        <Zap size={14} className="text-amber-500" /> Trigger Events
                      </label>
                      <TagInput
                        tags={workflow.triggerEvents || []}
                        onChange={(tags) => handleUpdateWorkflow(workflow.id, { triggerEvents: tags })}
                        placeholder="Select trigger event..."
                        colorClass="bg-amber-50 text-amber-700 border border-amber-200"
                        suggestions={eventSuggestions}
                      />
                    </div>

                    {/* Target Agent Queue */}
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                        <Users size={14} className="text-blue-500" /> Target Agent Queue
                      </label>
                      <div className="bg-white border border-gray-200 rounded-lg p-2 shadow-sm space-y-2">
                        {(workflow.targetAgentIds || []).map((agentId, index) => {
                          const agent = team.agents.find(a => a.id === agentId);
                          return (
                            <div key={`${agentId}-${index}`} className="flex items-center justify-between bg-gray-50 border border-gray-100 rounded-md px-3 py-2">
                              <div className="flex items-center gap-3">
                                <span className="flex items-center justify-center w-5 h-5 rounded-full bg-blue-100 text-blue-700 text-[10px] font-bold">
                                  {index + 1}
                                </span>
                                <span className="text-sm font-medium text-gray-700">{agent?.name || 'Unknown Agent'}</span>
                              </div>
                              <button
                                onClick={() => {
                                  const newQueue = [...(workflow.targetAgentIds || [])];
                                  newQueue.splice(index, 1);
                                  handleUpdateWorkflow(workflow.id, { targetAgentIds: newQueue });
                                }}
                                className="text-gray-400 hover:text-red-500 transition-colors"
                              >
                                <X size={14} />
                              </button>
                            </div>
                          );
                        })}
                        <select
                          value=""
                          onChange={(e) => {
                            if (e.target.value) {
                              handleUpdateWorkflow(workflow.id, { targetAgentIds: [...(workflow.targetAgentIds || []), e.target.value] });
                            }
                          }}
                          className="w-full bg-transparent border border-dashed border-gray-300 rounded-md px-3 py-2 text-sm text-gray-500 focus:outline-none hover:border-gray-400 hover:text-gray-700 transition-colors appearance-none cursor-pointer"
                        >
                          <option value="" disabled>+ Add agent to queue...</option>
                          {team.agents.map(agent => (
                            <option key={agent.id} value={agent.id}>{agent.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-8">
                    {/* Execution Mode */}
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                        <PlayCircle size={14} className="text-emerald-500" /> Execution Mode
                      </label>
                      <select
                        value={workflow.executionMode}
                        onChange={(e) => handleUpdateWorkflow(workflow.id, { executionMode: e.target.value as ExecutionMode })}
                        className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm appearance-none cursor-pointer"
                      >
                        <option value="OneShot">One Shot</option>
                        <option value="TimeLoop">Time Loop</option>
                        <option value="CountLoop">Count Loop</option>
                      </select>
                    </div>

                    {/* Loop Value */}
                    {workflow.executionMode !== 'OneShot' && (
                      <div className="space-y-2">
                        <label className="flex items-center gap-2 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                          <Settings2 size={14} className="text-gray-400" /> 
                          {workflow.executionMode === 'TimeLoop' ? 'Duration (Hours)' : 'Number of Rounds'}
                        </label>
                        <LoopInput
                          value={workflow.loopValue || 0}
                          mode={workflow.executionMode}
                          onChange={(val) => handleUpdateWorkflow(workflow.id, { loopValue: val })}
                        />
                      </div>
                    )}
                  </div>

                  {/* Prompt */}
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                      <MessageSquare size={14} className="text-purple-500" /> Prompt
                    </label>
                    <textarea
                      value={workflow.prompt}
                      onChange={(e) => handleUpdateWorkflow(workflow.id, { prompt: e.target.value })}
                      placeholder="Enter the prompt to send to the agent when triggered..."
                      rows={3}
                      className="w-full bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all shadow-sm resize-none"
                    />
                  </div>

                  {/* End Event */}
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                      <Flag size={14} className="text-rose-500" /> End Events
                    </label>
                    <TagInput
                      tags={workflow.endEvents || []}
                      onChange={(tags) => handleUpdateWorkflow(workflow.id, { endEvents: tags })}
                      placeholder="Select end event..."
                      colorClass="bg-rose-50 text-rose-700 border border-rose-200"
                      suggestions={eventSuggestions}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'events' && (
          <div className="max-w-4xl mx-auto space-y-4">
            {(!team.events || team.events.length === 0) && (
              <div className="text-center py-16 bg-white border border-dashed border-gray-200 rounded-xl">
                <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Book size={24} className="text-gray-400" />
                </div>
                <h3 className="text-sm font-medium text-gray-900 mb-1">Event Dictionary is empty</h3>
                <p className="text-xs text-gray-500 mb-4">Define events to use as triggers and end states in your workflows.</p>
                <button 
                  onClick={handleAddEvent}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors shadow-sm"
                >
                  <Plus size={16} /> Define Event
                </button>
              </div>
            )}

            {(team.events || []).map(event => (
              <EventRow
                key={event.id}
                event={event}
                allEvents={team.events || []}
                onUpdate={(updates) => handleUpdateEvent(event.id, updates)}
                onDelete={() => handleDeleteEvent(event.id)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
