export type Message = {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: number;
};

export type ExecutionMode = 'OneShot' | 'TimeLoop' | 'CountLoop';

export type Workflow = {
  id: string;
  name: string;
  triggerEvents: string[];
  executionMode: ExecutionMode;
  loopValue: number;
  targetAgentIds: string[];
  prompt: string;
  endEvents: string[];
};

export type TeamEvent = {
  id: string;
  name: string;
  description: string;
};

export type Agent = {
  id: string;
  name: string;
  description: string;
  systemPrompt: string;
  messages: Message[];
  status: 'idle' | 'running';
};

export type Team = {
  id: string;
  name: string;
  description: string;
  agents: Agent[];
  workflows: Workflow[];
  events?: TeamEvent[];
};

export type Selection = 
  | { type: 'orchestration'; teamId: string }
  | { type: 'agent'; teamId: string; agentId: string }
  | null;
