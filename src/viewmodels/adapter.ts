import { Team } from '../types';

export interface IAppAdapter {
  getTeams(): Promise<Team[]>;
  saveTeams(teams: Team[]): Promise<void>;
}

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

export class InMemoryAdapter implements IAppAdapter {
  private teams: Team[] = initialData;

  async getTeams(): Promise<Team[]> {
    // Simulate network delay
    return new Promise(resolve => setTimeout(() => resolve([...this.teams]), 100));
  }

  async saveTeams(teams: Team[]): Promise<void> {
    this.teams = [...teams];
    // Simulate network delay
    return new Promise(resolve => setTimeout(resolve, 100));
  }
}

export const defaultAdapter = new InMemoryAdapter();
