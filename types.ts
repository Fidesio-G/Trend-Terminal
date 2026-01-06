
export enum Category {
  Politics = 'Politics',
  Business = 'Business',
  Tech = 'Tech',
  Sports = 'Sports',
  Entertainment = 'Entertainment',
  Conflict = 'Conflict',
  Health = 'Health',
  Climate = 'Climate',
  Culture = 'Culture'
}

export enum Scope {
  Global = 'Global',
  Continental = 'Continental',
  Regional = 'Regional',
  Local = 'Local'
}

export enum TrendStatus {
  Breaking = 'Breaking',
  New = 'New',
  Cooling = 'Cooling'
}

export interface SocialImpression {
  platform: 'X' | 'TikTok' | 'Reddit' | 'Instagram' | 'YouTube';
  count: number;
}

export interface TrendTopic {
  id: string;
  rank: number;
  topic: string; // 3 words max
  category: Category;
  scope: Scope;
  score: number; // 0-100
  percentageChange: number;
  timestamp: Date;
  status: TrendStatus;
  sourceCount: number;
  momentum: 'up' | 'down' | 'neutral';
  history: number[]; // For sparklines
  socialImpressions: SocialImpression[];
}

export interface TopicDetail extends TrendTopic {
  summary: string;
  geographicDistribution: { region: string; value: number }[];
  sources: { name: string; url: string; type: string }[];
  relatedTopics: string[];
  timeline: { time: string; event: string }[];
}
