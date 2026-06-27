import { create } from 'zustand';

const initialState = {
  sessionId: null,
  messages: [],
  isLoading: false,
  persona: null,
  checklist: [],
  xp: 0,
  totalXP: 600,
  levelInfo: { level: 1, levelName: 'Newcomer', progress: 0, nextLevelXP: 150 },
  justCompletedItem: null,
  isComplete: false,
  nexEmotion: 'idle',
  sentimentHistory: [],
  hrEmailSent: false,
  theme: localStorage.getItem('theme') || 'dark',
  // Auth state
  user: JSON.parse(localStorage.getItem('user')) || null,
  token: localStorage.getItem('token') || null,
  isAuthenticated: !!localStorage.getItem('token'),
  isProvisioning: false,
};

export const useStore = create((set) => ({
  ...initialState,

  addMessage: (message) => 
    set((state) => ({ 
      messages: [...state.messages, message] 
    })),

  setLoading: (isLoading) => 
    set({ isLoading }),

  updateFromAgentResponse: (data) => 
    set((state) => ({
      ...state,
      ...data
    })),

  resetSession: () => 
    set({ 
      ...initialState, 
      sessionId: crypto.randomUUID() 
    }),


  setNexEmotion: (emotion) => 
    set({ nexEmotion: emotion }),

  toggleTheme: () => 
    set((state) => {
      const newTheme = state.theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem('theme', newTheme);
      return { theme: newTheme };
    }),

  setUser: (user, token) => {
    if (token) {
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    
    set({ 
      user, 
      token, 
      isAuthenticated: !!token 
    });
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({ 
      ...initialState, 
      token: null, 
      isAuthenticated: false,
      user: null 
    });
  },

  restoreSession: (sessionData) => {
    set((state) => ({
      ...state,
      ...sessionData,
      // Ensure we don't overwrite auth state during restore if it's not in sessionData
      user: sessionData.user || state.user,
    }));
  },

  setProvisioning: (isProvisioning) => set({ isProvisioning }),
}));
