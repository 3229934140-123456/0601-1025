import type { WorkOrder } from '@/types'

export const workOrders: WorkOrder[] = [
  {
    id: '1',
    orderNo: 'WO20240101001',
    assetName: '数控车床A-01',
    assetCode: 'NC-LATHE-001',
    faultDescription: '主轴异响，加工精度下降，需要紧急检修',
    urgency: 'high',
    status: 'processing',
    reporter: '张明',
    reporterDept: '生产一部',
    reportTime: '2024-01-15 09:30:00',
    assignee: '李工',
    assignedTime: '2024-01-15 09:45:00',
    arriveTime: '2024-01-15 10:15:00',
    maintenanceSteps: ['检查主轴轴承', '更换磨损部件', '调试精度', '试运行检测'],
    spareParts: [
      { id: '1', name: '主轴轴承', specification: '6205-2RS', quantity: 2, unit: '个' },
      { id: '2', name: '密封环', specification: 'φ80mm', quantity: 1, unit: '个' }
    ],
    cost: 281,
    laborCost: 0,
    materialCost: 0,
    otherCost: 0,
    images: ['https://picsum.photos/id/3/400/300', 'https://picsum.photos/id/8/400/300']
  },
  {
    id: '2',
    orderNo: 'WO20240101002',
    assetName: '注塑机B-03',
    assetCode: 'INJ-MOLD-003',
    faultDescription: '液压系统漏油，压力不足',
    urgency: 'medium',
    status: 'assigned',
    reporter: '王强',
    reporterDept: '生产二部',
    reportTime: '2024-01-15 10:20:00',
    assignee: '赵工',
    assignedTime: '2024-01-15 10:35:00'
  },
  {
    id: '3',
    orderNo: 'WO20240101003',
    assetName: '中央空调机组',
    assetCode: 'HVAC-001',
    faultDescription: '制冷效果差，出风口温度偏高',
    urgency: 'low',
    status: 'pending',
    reporter: '刘芳',
    reporterDept: '行政部',
    reportTime: '2024-01-15 11:00:00'
  },
  {
    id: '4',
    orderNo: 'WO20240101004',
    assetName: '激光切割机',
    assetCode: 'LASER-CUT-002',
    faultDescription: '激光头定位不准，切割边缘有毛刺',
    urgency: 'medium',
    status: 'completed',
    reporter: '陈伟',
    reporterDept: '钣金车间',
    reportTime: '2024-01-14 14:30:00',
    assignee: '李工',
    assignedTime: '2024-01-14 14:45:00',
    arriveTime: '2024-01-14 15:00:00',
    completeTime: '2024-01-14 17:30:00',
    maintenanceSteps: ['清洁激光镜头', '校准光路', '调整切割参数', '试切验证'],
    spareParts: [
      { id: '3', name: '保护镜片', specification: 'φ20mm', quantity: 1, unit: '片' }
    ],
    cost: 320,
    laborCost: 0,
    materialCost: 0,
    otherCost: 0,
    rating: 5,
    comment: '维修及时，效果很好，设备恢复正常运行'
  },
  {
    id: '5',
    orderNo: 'WO20240101005',
    assetName: '流水线输送带',
    assetCode: 'CONVEYOR-001',
    faultDescription: '皮带跑偏，有异响',
    urgency: 'high',
    status: 'pending',
    reporter: '周明',
    reporterDept: '装配车间',
    reportTime: '2024-01-15 13:45:00'
  },
  {
    id: '6',
    orderNo: 'WO20240101006',
    assetName: '空压机',
    assetCode: 'AIR-COMP-001',
    faultDescription: '产气压力不足，启动频繁',
    urgency: 'medium',
    status: 'assigned',
    reporter: '吴刚',
    reporterDept: '动力车间',
    reportTime: '2024-01-15 08:30:00',
    assignee: '王工',
    assignedTime: '2024-01-15 08:50:00'
  },
  {
    id: '7',
    orderNo: 'WO20240101007',
    assetName: '电梯1号',
    assetCode: 'ELEVATOR-001',
    faultDescription: '开关门不顺畅，有卡顿现象',
    urgency: 'low',
    status: 'completed',
    reporter: '孙丽',
    reporterDept: '行政部',
    reportTime: '2024-01-13 16:00:00',
    assignee: '张工',
    assignedTime: '2024-01-13 16:30:00',
    arriveTime: '2024-01-14 09:00:00',
    completeTime: '2024-01-14 11:30:00',
    maintenanceSteps: ['清洁门机导轨', '调整门机皮带', '润滑滑块', '测试运行'],
    cost: 150,
    rating: 4
  },
  {
    id: '8',
    orderNo: 'WO20240101008',
    assetName: '数控铣床B-02',
    assetCode: 'NC-MILL-002',
    faultDescription: '换刀机构故障，无法自动换刀',
    urgency: 'high',
    status: 'processing',
    reporter: '郑华',
    reporterDept: '机加工车间',
    reportTime: '2024-01-15 07:50:00',
    assignee: '赵工',
    assignedTime: '2024-01-15 08:05:00',
    arriveTime: '2024-01-15 08:30:00',
    maintenanceSteps: ['检查换刀臂', '检查刀具夹头', '更换损坏配件', '调试换刀程序']
  },
  {
    id: '9',
    orderNo: 'WO20240101009',
    assetName: '电动叉车',
    assetCode: 'FORKLIFT-003',
    faultDescription: '电池续航明显下降，充电时间变长',
    urgency: 'low',
    status: 'closed',
    reporter: '黄伟',
    reporterDept: '仓储部',
    reportTime: '2024-01-10 10:00:00',
    assignee: '李工',
    assignedTime: '2024-01-10 10:30:00',
    arriveTime: '2024-01-10 14:00:00',
    completeTime: '2024-01-11 16:00:00',
    maintenanceSteps: ['检测电池容量', '更换老化电芯', '充电系统检测', '满载测试'],
    spareParts: [
      { id: '4', name: '动力电池组', specification: '48V/500Ah', quantity: 1, unit: '组' }
    ],
    cost: 12800,
    laborCost: 0,
    materialCost: 0,
    otherCost: 0,
    rating: 5,
    comment: '服务专业，电池更换后续航恢复正常'
  },
  {
    id: '10',
    orderNo: 'WO20240101010',
    assetName: '包装机',
    assetCode: 'PACK-001',
    faultDescription: '封口不牢，时有漏封情况',
    urgency: 'medium',
    status: 'pending',
    reporter: '林小燕',
    reporterDept: '包装车间',
    reportTime: '2024-01-15 14:20:00'
  }
]

export function getWorkOrdersByStatus(status?: string): WorkOrder[] {
  if (!status || status === 'all') return workOrders
  return workOrders.filter(order => order.status === status)
}

export function getWorkOrderById(id: string): WorkOrder | undefined {
  return workOrders.find(order => order.id === id)
}
