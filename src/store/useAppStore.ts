import { create } from 'zustand'
import type { UserInfo, StatisticsData } from '@/types'
import { workOrders } from '@/data/workOrders'

interface AppState {
  userInfo: UserInfo
  statistics: StatisticsData
  favoriteKnowledgeIds: string[]
  setUserInfo: (info: UserInfo) => void
  toggleFavorite: (id: string) => void
  isFavorite: (id: string) => boolean
}

export const useAppStore = create<AppState>((set, get) => ({
  userInfo: {
    id: 'user001',
    name: '李维修',
    avatar: 'https://picsum.photos/id/1005/200/200',
    dept: '设备部维修组',
    role: '维修工程师',
    phone: '138****8888'
  },
  statistics: {
    todayOrders: 3,
    monthOrders: 42,
    completedOrders: 35,
    avgRepairTime: 2.5,
    pendingOrders: 4,
    overdueOrders: 1
  },
  favoriteKnowledgeIds: ['1', '4'],
  setUserInfo: (info) => set({ userInfo: info }),
  toggleFavorite: (id) => {
    const { favoriteKnowledgeIds } = get()
    const hasId = favoriteKnowledgeIds.includes(id)
    set({
      favoriteKnowledgeIds: hasId
        ? favoriteKnowledgeIds.filter(fid => fid !== id)
        : [...favoriteKnowledgeIds, id]
    })
  },
  isFavorite: (id) => {
    return get().favoriteKnowledgeIds.includes(id)
  }
}))

export function calculateStatistics() {
  const today = new Date().toDateString()
  const thisMonth = new Date().getMonth()
  
  const todayOrders = workOrders.filter(o => 
    new Date(o.reportTime).toDateString() === today
  ).length
  
  const monthOrders = workOrders.filter(o => 
    new Date(o.reportTime).getMonth() === thisMonth
  ).length
  
  const completedOrders = workOrders.filter(o => 
    o.status === 'completed' || o.status === 'closed'
  ).length
  
  const pendingOrders = workOrders.filter(o => 
    o.status === 'pending'
  ).length
  
  return {
    todayOrders: todayOrders || workOrders.filter(o => o.status === 'processing').length,
    monthOrders: monthOrders || workOrders.length,
    completedOrders,
    avgRepairTime: 2.5,
    pendingOrders,
    overdueOrders: 1
  }
}
