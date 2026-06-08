export interface Asset {
  id: string
  name: string
  code: string
  category: string
  location: string
  status: 'normal' | 'fault' | 'maintenance'
  purchaseDate: string
  imageUrl: string
}

export type WorkOrderStatus = 'pending' | 'assigned' | 'processing' | 'completed' | 'closed'

export interface CostDetail {
  laborCost: number
  materialCost: number
  otherCost: number
  sparePartsCost: number
  total: number
}

export type UrgencyLevel = 'low' | 'medium' | 'high'

export interface RepairRecord {
  id: string
  completeTime: string
  steps: string[]
  spareParts: SparePartItem[]
  laborCost: number
  materialCost: number
  otherCost: number
  cost: number
  rejectReason?: string
  rejectTime?: string
}

export interface WorkOrder {
  id: string
  orderNo: string
  assetName: string
  assetCode: string
  assetCategory?: string
  faultDescription: string
  urgency: UrgencyLevel
  status: WorkOrderStatus
  reporter: string
  reporterDept: string
  reportTime: string
  assignee?: string
  assignedTime?: string
  arriveTime?: string
  completeTime?: string
  confirmTime?: string
  maintenanceSteps?: string[]
  spareParts?: SparePartItem[]
  cost?: number
  laborCost?: number
  materialCost?: number
  otherCost?: number
  otherCostRemark?: string
  rating?: number
  comment?: string
  images?: string[]
  repairCount?: number
  repairRecords?: RepairRecord[]
  rejectReason?: string
  isOverdue?: boolean
  overdueTime?: string
}

export interface SparePartItem {
  id: string
  name: string
  specification: string
  quantity: number
  unit: string
}

export interface SparePart {
  id: string
  name: string
  code: string
  category: string
  specification: string
  unit: string
  stock: number
  minStock: number
  price: number
  imageUrl: string
}

export interface InspectionTask {
  id: string
  taskNo: string
  title: string
  route: string
  inspector: string
  planTime: string
  status: 'pending' | 'processing' | 'completed'
  totalPoints: number
  completedPoints: number
}

export interface InspectionPoint {
  id: string
  name: string
  location: string
  standard: string
  status: 'normal' | 'abnormal' | 'pending'
  remark?: string
}

export interface KnowledgeItem {
  id: string
  title: string
  category: string
  faultType: string
  content: string
  steps: string[]
  author: string
  createTime: string
  viewCount: number
  favoriteCount: number
  isFavorite: boolean
}

export interface UserInfo {
  id: string
  name: string
  avatar: string
  dept: string
  role: string
  phone: string
}

export interface StatisticsData {
  todayOrders: number
  monthOrders: number
  completedOrders: number
  avgRepairTime: number
  pendingOrders: number
  overdueOrders: number
}

export interface FunctionItem {
  key: string
  name: string
  icon: string
  color: string
  pagePath?: string
}
