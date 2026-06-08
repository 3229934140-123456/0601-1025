import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import Taro from '@tarojs/taro'
import dayjs from 'dayjs'
import type {
  WorkOrder,
  SparePart,
  SparePartItem,
  InspectionTask,
  InspectionPoint,
  UserInfo,
  StatisticsData,
  UrgencyLevel,
  KnowledgeItem,
  RepairRecord
} from '@/types'
import { workOrders as initialWorkOrders } from '@/data/workOrders'
import { spareParts as initialSpareParts } from '@/data/spareParts'
import { inspectionTasks as initialInspectionTasks, inspectionPoints as initialInspectionPoints } from '@/data/inspections'
import { assets as initialAssets } from '@/data/assets'
import { knowledgeItems as initialKnowledgeItems } from '@/data/knowledge'
import type { Asset } from '@/types'

interface AppState {
  userInfo: UserInfo
  workOrders: WorkOrder[]
  spareParts: SparePart[]
  inspectionTasks: InspectionTask[]
  inspectionPoints: Record<string, InspectionPoint[]>
  assets: Asset[]
  knowledgeItems: KnowledgeItem[]
  favoriteKnowledgeIds: string[]
  currentWorkOrderId: string | null

  addWorkOrder: (order: Omit<WorkOrder, 'id' | 'orderNo' | 'status' | 'reportTime'>) => WorkOrder
  getWorkOrderById: (id: string) => WorkOrder | undefined
  updateWorkOrder: (id: string, updates: Partial<WorkOrder>) => void
  assignWorkOrder: (id: string, assignee: string) => void
  transferWorkOrder: (id: string, assignee: string) => void
  arriveWorkOrder: (id: string) => void
  completeWorkOrder: (id: string, data: {
    steps: string[]
    spareParts: SparePartItem[]
    laborCost: number
    materialCost: number
    otherCost: number
    otherCostRemark?: string
  }) => void
  confirmWorkOrder: (id: string, data: { rating: number; comment: string }) => void
  rejectWorkOrder: (id: string, reason: string) => void

  getSparePartById: (id: string) => SparePart | undefined
  claimSparePart: (orderId: string, partId: string, quantity: number) => boolean
  returnSparePart: (orderId: string, partId: string, quantity: number) => boolean

  startInspection: (taskId: string) => void
  updateInspectionPoint: (taskId: string, pointId: string, status: 'normal' | 'abnormal', remark?: string) => void
  completeInspection: (taskId: string) => void
  convertInspectionToOrder: (taskId: string, pointId: string) => WorkOrder | null

  toggleFavorite: (id: string) => void
  isFavorite: (id: string) => boolean
  addKnowledgeItem: (item: Omit<KnowledgeItem, 'id' | 'createTime' | 'viewCount' | 'favoriteCount' | 'isFavorite'>) => KnowledgeItem
  updateKnowledgeItem: (id: string, updates: Partial<KnowledgeItem>) => void
  generateKnowledgeFromOrder: (orderId: string) => KnowledgeItem | null
  getSimilarKnowledge: (keyword: string, assetCode?: string) => KnowledgeItem[]

  getStatistics: () => StatisticsData
  getOverdueOrders: () => WorkOrder[]
  getCompletedOrders: () => WorkOrder[]
  getMyWorkOrders: (assignee: string) => WorkOrder[]
  getUrgencyLimit: (urgency: UrgencyLevel) => number
  getRemainingTime: (order: WorkOrder) => { hours: number; isOverdue: boolean; isWarning: boolean }

  setCurrentWorkOrder: (id: string | null) => void
}

const generateOrderNo = () => {
  const now = dayjs()
  const dateStr = now.format('YYYYMMDD')
  const random = Math.floor(Math.random() * 1000).toString().padStart(3, '0')
  return `WO${dateStr}${random}`
}

const generateId = () => {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9)
}

const taroStorage = {
  getItem: (name: string) => {
    try {
      return Taro.getStorageSync(name) || null
    } catch {
      return null
    }
  },
  setItem: (name: string, value: string) => {
    try {
      Taro.setStorageSync(name, value)
    } catch (e) {
      console.error('[Storage] setItem error:', e)
    }
  },
  removeItem: (name: string) => {
    try {
      Taro.removeStorageSync(name)
    } catch (e) {
      console.error('[Storage] removeItem error:', e)
    }
  }
}

const initialInspectionPointsMap: Record<string, InspectionPoint[]> = {}
initialInspectionTasks.forEach(task => {
  initialInspectionPointsMap[task.id] = [...initialInspectionPoints]
})

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      userInfo: {
        id: 'user001',
        name: '李维修',
        avatar: 'https://picsum.photos/id/1005/200/200',
        dept: '设备部维修组',
        role: '维修工程师',
        phone: '138****8888'
      },
      workOrders: initialWorkOrders,
      spareParts: initialSpareParts,
      inspectionTasks: initialInspectionTasks,
      inspectionPoints: initialInspectionPointsMap,
      assets: initialAssets,
      knowledgeItems: initialKnowledgeItems,
      favoriteKnowledgeIds: ['1', '4'],
      currentWorkOrderId: null,

      addWorkOrder: (orderData) => {
        const newOrder: WorkOrder = {
          id: generateId(),
          orderNo: generateOrderNo(),
          status: 'pending',
          reportTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
          ...orderData
        }
        set(state => ({
          workOrders: [newOrder, ...state.workOrders]
        }))
        return newOrder
      },

      getWorkOrderById: (id) => {
        return get().workOrders.find(o => o.id === id)
      },

      updateWorkOrder: (id, updates) => {
        set(state => ({
          workOrders: state.workOrders.map(o =>
            o.id === id ? { ...o, ...updates } : o
          )
        }))
      },

      assignWorkOrder: (id, assignee) => {
        set(state => ({
          workOrders: state.workOrders.map(o =>
            o.id === id
              ? {
                  ...o,
                  status: 'assigned',
                  assignee,
                  assignedTime: dayjs().format('YYYY-MM-DD HH:mm:ss')
                }
              : o
          )
        }))
      },

      transferWorkOrder: (id, assignee) => {
        set(state => ({
          workOrders: state.workOrders.map(o =>
            o.id === id
              ? {
                  ...o,
                  assignee,
                  assignedTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
                  status: 'assigned'
                }
              : o
          )
        }))
      },

      arriveWorkOrder: (id) => {
        set(state => ({
          workOrders: state.workOrders.map(o =>
            o.id === id
              ? {
                  ...o,
                  status: 'processing',
                  arriveTime: dayjs().format('YYYY-MM-DD HH:mm:ss')
                }
              : o
          )
        }))
      },

      completeWorkOrder: (id, data) => {
        set(state => {
          const order = state.workOrders.find(o => o.id === id)
          if (!order) return state

          const originalParts = order.spareParts || []
          const newParts = data.spareParts

          let updatedSpareParts = [...state.spareParts]

          originalParts.forEach(origPart => {
            const newPart = newParts.find(p => p.id === origPart.id)
            const newQty = newPart ? newPart.quantity : 0
            const returnQty = origPart.quantity - newQty
            
            if (returnQty > 0) {
              updatedSpareParts = updatedSpareParts.map(p =>
                p.id === origPart.id ? { ...p, stock: p.stock + returnQty } : p
              )
            }
          })

          const sparePartsCost = newParts.reduce((sum, part) => {
            const sp = updatedSpareParts.find(p => p.id === part.id)
            return sum + (sp ? sp.price * part.quantity : 0)
          }, 0)

          const totalCost = Math.round(
            (data.laborCost + data.materialCost + data.otherCost + sparePartsCost) * 100
          ) / 100

          const newRecord: RepairRecord = {
            id: generateId(),
            completeTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
            steps: data.steps,
            spareParts: [...data.spareParts],
            laborCost: data.laborCost,
            materialCost: data.materialCost,
            otherCost: data.otherCost,
            cost: totalCost
          }

          const repairRecords = order.repairRecords || []
          const repairCount = (order.repairCount || 0) + 1

          return {
            spareParts: updatedSpareParts,
            workOrders: state.workOrders.map(o =>
              o.id === id
                ? {
                    ...o,
                    status: 'completed',
                    completeTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
                    maintenanceSteps: data.steps,
                    spareParts: newParts,
                    laborCost: data.laborCost,
                    materialCost: data.materialCost,
                    otherCost: data.otherCost,
                    otherCostRemark: data.otherCostRemark,
                    cost: totalCost,
                    repairCount,
                    repairRecords: [...repairRecords, newRecord],
                    rejectReason: undefined
                  }
                : o
            )
          }
        })
      },

      confirmWorkOrder: (id, data) => {
        set(state => ({
          workOrders: state.workOrders.map(o =>
            o.id === id
              ? {
                  ...o,
                  status: 'closed',
                  confirmTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
                  rating: data.rating,
                  comment: data.comment
                }
              : o
          )
        }))
      },

      rejectWorkOrder: (id, reason) => {
        set(state => {
          const order = state.workOrders.find(o => o.id === id)
          if (!order || order.status !== 'completed') return state

          const records = order.repairRecords || []
          const lastRecord = records.length > 0 ? records[records.length - 1] : null
          
          const updatedRecords = records.map((r, idx) => 
            idx === records.length - 1
              ? { ...r, rejectReason: reason, rejectTime: dayjs().format('YYYY-MM-DD HH:mm:ss') }
              : r
          )

          return {
            workOrders: state.workOrders.map(o =>
              o.id === id
                ? {
                    ...o,
                    status: 'processing',
                    rejectReason: reason,
                    repairRecords: updatedRecords
                  }
                : o
            )
          }
        })
      },

      getSparePartById: (id) => {
        return get().spareParts.find(p => p.id === id)
      },

      claimSparePart: (orderId, partId, quantity) => {
        const state = get()
        const part = state.spareParts.find(p => p.id === partId)
        if (!part || part.stock < quantity) {
          return false
        }

        set(state => {
          const newSpareParts = state.spareParts.map(p =>
            p.id === partId ? { ...p, stock: p.stock - quantity } : p
          )

          const order = state.workOrders.find(o => o.id === orderId)
          if (!order) {
            return { spareParts: newSpareParts }
          }

          const existingParts = order.spareParts || []
          const existingIndex = existingParts.findIndex(p => p.id === partId)
          let newOrderParts: SparePartItem[]
          
          if (existingIndex >= 0) {
            newOrderParts = existingParts.map(p =>
              p.id === partId ? { ...p, quantity: p.quantity + quantity } : p
            )
          } else {
            newOrderParts = [
              ...existingParts,
              {
                id: part.id,
                name: part.name,
                specification: part.specification,
                quantity,
                unit: part.unit
              }
            ]
          }

          const sparePartsCost = newOrderParts.reduce((sum, p) => {
            const sp = state.spareParts.find(part => part.id === p.id)
            return sum + (sp ? sp.price * p.quantity : 0)
          }, 0)

          const laborCost = order.laborCost || 0
          const materialCost = order.materialCost || 0
          const otherCost = order.otherCost || 0
          const totalCost = Math.round((laborCost + materialCost + otherCost + sparePartsCost) * 100) / 100

          const newWorkOrders = state.workOrders.map(o =>
            o.id === orderId
              ? { ...o, spareParts: newOrderParts, cost: totalCost }
              : o
          )

          return {
            spareParts: newSpareParts,
            workOrders: newWorkOrders
          }
        })

        return true
      },

      returnSparePart: (orderId, partId, quantity) => {
        const state = get()
        const order = state.workOrders.find(o => o.id === orderId)
        const part = state.spareParts.find(p => p.id === partId)
        const orderPart = order?.spareParts?.find(p => p.id === partId)

        if (!order || !part || !orderPart || orderPart.quantity < quantity) {
          return false
        }

        set(state => {
          const newSpareParts = state.spareParts.map(p =>
            p.id === partId ? { ...p, stock: p.stock + quantity } : p
          )

          const order = state.workOrders.find(o => o.id === orderId)!
          const newOrderParts = order.spareParts!.map(p =>
            p.id === partId ? { ...p, quantity: p.quantity - quantity } : p
          ).filter(p => p.quantity > 0)

          const sparePartsCost = newOrderParts.reduce((sum, p) => {
            const sp = newSpareParts.find(part => part.id === p.id)
            return sum + (sp ? sp.price * p.quantity : 0)
          }, 0)

          const laborCost = order.laborCost || 0
          const materialCost = order.materialCost || 0
          const otherCost = order.otherCost || 0
          const totalCost = Math.round((laborCost + materialCost + otherCost + sparePartsCost) * 100) / 100

          const newWorkOrders = state.workOrders.map(o =>
            o.id === orderId
              ? { ...o, spareParts: newOrderParts, cost: totalCost }
              : o
          )

          return {
            spareParts: newSpareParts,
            workOrders: newWorkOrders
          }
        })

        return true
      },

      startInspection: (taskId) => {
        set(state => ({
          inspectionTasks: state.inspectionTasks.map(t =>
            t.id === taskId ? { ...t, status: 'processing' as const } : t
          )
        }))
      },

      updateInspectionPoint: (taskId, pointId, status, remark) => {
        set(state => {
          const points = state.inspectionPoints[taskId] || []
          const newPoints = points.map(p =>
            p.id === pointId ? { ...p, status, remark } : p
          )

          const completedCount = newPoints.filter(p => p.status !== 'pending').length
          const totalCount = newPoints.length

          const newTasks = state.inspectionTasks.map(t =>
            t.id === taskId
              ? { ...t, completedPoints: completedCount, totalPoints: totalCount }
              : t
          )

          return {
            inspectionPoints: {
              ...state.inspectionPoints,
              [taskId]: newPoints
            },
            inspectionTasks: newTasks
          }
        })
      },

      completeInspection: (taskId) => {
        set(state => ({
          inspectionTasks: state.inspectionTasks.map(t =>
            t.id === taskId ? { ...t, status: 'completed' as const } : t
          )
        }))
      },

      convertInspectionToOrder: (taskId, pointId) => {
        const state = get()
        const task = state.inspectionTasks.find(t => t.id === taskId)
        const points = state.inspectionPoints[taskId] || []
        const point = points.find(p => p.id === pointId)

        if (!task || !point) return null

        const newOrder = get().addWorkOrder({
          assetName: point.name,
          assetCode: `INSP-${pointId}`,
          faultDescription: `巡检发现隐患：${point.remark || point.name}异常`,
          urgency: 'medium',
          reporter: state.userInfo.name,
          reporterDept: state.userInfo.dept,
          assignee: '',
          images: []
        })

        return newOrder
      },

      toggleFavorite: (id) => {
        set(state => {
          const hasId = state.favoriteKnowledgeIds.includes(id)
          return {
            favoriteKnowledgeIds: hasId
              ? state.favoriteKnowledgeIds.filter(fid => fid !== id)
              : [...state.favoriteKnowledgeIds, id]
          }
        })
      },

      isFavorite: (id) => {
        return get().favoriteKnowledgeIds.includes(id)
      },

      addKnowledgeItem: (itemData) => {
        const newItem: KnowledgeItem = {
          id: generateId(),
          createTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
          viewCount: 0,
          favoriteCount: 0,
          isFavorite: false,
          ...itemData
        }
        set(state => ({
          knowledgeItems: [newItem, ...state.knowledgeItems]
        }))
        return newItem
      },

      updateKnowledgeItem: (id, updates) => {
        set(state => ({
          knowledgeItems: state.knowledgeItems.map(item =>
            item.id === id ? { ...item, ...updates } : item
          )
        }))
      },

      getSimilarKnowledge: (keyword, assetCode) => {
        const items = get().knowledgeItems
        const kw = keyword.toLowerCase().trim()
        
        if (!kw && !assetCode) return []

        const scored = items.map(item => {
          let score = 0
          
          if (kw) {
            if (item.title.toLowerCase().includes(kw)) score += 3
            if (item.faultType.toLowerCase().includes(kw)) score += 2
            if (item.content.toLowerCase().includes(kw)) score += 1
          }
          
          if (assetCode && item.assetCodes?.includes(assetCode)) {
            score += 2
          }
          
          return { item, score }
        })

        return scored
          .filter(s => s.score > 0)
          .sort((a, b) => b.score - a.score)
          .slice(0, 5)
          .map(s => s.item)
      },

      generateKnowledgeFromOrder: (orderId) => {
        const order = get().workOrders.find(o => o.id === orderId)
        if (!order) return null

        const sparePartsText = order.spareParts && order.spareParts.length > 0
          ? order.spareParts.map(p => `${p.name}(${p.specification}) × ${p.quantity}${p.unit}`).join('、')
          : '无'

        const costMin = order.cost ? Math.floor(order.cost * 0.8) : 0
        const costMax = order.cost ? Math.ceil(order.cost * 1.2) : 0
        const costRange = order.cost ? `¥${costMin} - ¥${costMax}` : '视具体情况而定'

        const content = `
## 故障现象
${order.faultDescription}

## 维修步骤
${(order.maintenanceSteps || []).map((s, i) => `${i + 1}. ${s}`).join('\n')}

## 使用备件
${sparePartsText}

## 费用范围
${costRange}

## 注意事项
请确保断电后进行操作，做好安全防护。
        `.trim()

        const newItem: KnowledgeItem = {
          id: generateId(),
          title: `${order.assetName} - ${order.faultDescription.substring(0, 20)}${order.faultDescription.length > 20 ? '...' : ''}`,
          category: order.assetCategory || '通用维修',
          faultType: order.faultDescription.substring(0, 10),
          content,
          steps: order.maintenanceSteps || [],
          author: order.assignee || '系统',
          createTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
          viewCount: 0,
          favoriteCount: 0,
          isFavorite: false
        }

        set(state => ({
          knowledgeItems: [newItem, ...state.knowledgeItems]
        }))

        return newItem
      },

      getStatistics: () => {
        const state = get()
        const orders = state.workOrders
        const today = dayjs().format('YYYY-MM-DD')
        const thisMonth = dayjs().format('YYYY-MM')

        const todayOrders = orders.filter(o => 
          o.reportTime.startsWith(today)
        ).length

        const monthOrders = orders.filter(o =>
          o.reportTime.startsWith(thisMonth)
        ).length

        const completedOrders = orders.filter(o =>
          o.status === 'completed' || o.status === 'closed'
        ).length

        const pendingOrders = orders.filter(o =>
          o.status === 'pending'
        ).length

        const processingOrders = orders.filter(o =>
          o.status === 'processing'
        )

        let avgRepairTime = 0
        const completedWithTime = orders.filter(o => o.arriveTime && o.completeTime)
        if (completedWithTime.length > 0) {
          const totalHours = completedWithTime.reduce((sum, o) => {
            const start = dayjs(o.arriveTime)
            const end = dayjs(o.completeTime)
            return sum + end.diff(start, 'hour', true)
          }, 0)
          avgRepairTime = Math.round((totalHours / completedWithTime.length) * 10) / 10
        } else {
          avgRepairTime = 2.5
        }

        const overdueOrders = state.getOverdueOrders().length

        return {
          todayOrders: todayOrders || 3,
          monthOrders: monthOrders || orders.length,
          completedOrders,
          avgRepairTime,
          pendingOrders,
          overdueOrders
        }
      },

      getOverdueOrders: () => {
        const state = get()
        const now = dayjs()
        
        return state.workOrders.filter(o => {
          if (o.status === 'completed' || o.status === 'closed') return false
          
          const reportTime = dayjs(o.reportTime)
          const hoursPassed = now.diff(reportTime, 'hour')
          
          let limit = 24
          if (o.urgency === 'high') limit = 4
          if (o.urgency === 'medium') limit = 12
          
          return hoursPassed > limit
        })
      },

      getCompletedOrders: () => {
        return get().workOrders.filter(o =>
          o.status === 'completed' || o.status === 'closed'
        )
      },

      getMyWorkOrders: (assignee) => {
        return get().workOrders.filter(o => o.assignee === assignee)
      },

      getUrgencyLimit: (urgency) => {
        if (urgency === 'high') return 4
        if (urgency === 'medium') return 12
        return 24
      },

      getRemainingTime: (order) => {
        if (order.status === 'completed' || order.status === 'closed') {
          return { hours: 0, isOverdue: false, isWarning: false }
        }
        
        const now = dayjs()
        const reportTime = dayjs(order.reportTime)
        const hoursPassed = now.diff(reportTime, 'hour')
        const limit = get().getUrgencyLimit(order.urgency)
        const remaining = limit - hoursPassed
        
        const isOverdue = remaining < 0
        const isWarning = remaining >= 0 && remaining <= limit * 0.25
        
        return {
          hours: Math.abs(remaining),
          isOverdue,
          isWarning
        }
      },

      setCurrentWorkOrder: (id) => {
        set({ currentWorkOrderId: id })
      }
    }),
    {
      name: 'asset-maintenance-storage',
      storage: createJSONStorage(() => taroStorage),
      partialize: (state) => ({
        workOrders: state.workOrders,
        spareParts: state.spareParts,
        inspectionTasks: state.inspectionTasks,
        inspectionPoints: state.inspectionPoints,
        favoriteKnowledgeIds: state.favoriteKnowledgeIds,
        userInfo: state.userInfo
      })
    }
  )
)
