import type { InspectionTask, InspectionPoint } from '@/types'

export const inspectionTasks: InspectionTask[] = [
  {
    id: '1',
    taskNo: 'INSP20240115001',
    title: '机加工车间日常巡检',
    route: '机加工车间A区→B区→C区',
    inspector: '李工',
    planTime: '2024-01-15 08:00',
    status: 'processing',
    totalPoints: 12,
    completedPoints: 5
  },
  {
    id: '2',
    taskNo: 'INSP20240115002',
    title: '动力设备周检',
    route: '空压机站→配电房→锅炉房',
    inspector: '王工',
    planTime: '2024-01-15 09:00',
    status: 'pending',
    totalPoints: 8,
    completedPoints: 0
  },
  {
    id: '3',
    taskNo: 'INSP20240115003',
    title: '消防设施月检',
    route: '1号楼→2号楼→3号楼→仓库',
    inspector: '张工',
    planTime: '2024-01-15 14:00',
    status: 'pending',
    totalPoints: 20,
    completedPoints: 0
  },
  {
    id: '4',
    taskNo: 'INSP20240114001',
    title: '注塑车间日常巡检',
    route: '注塑车间A区→B区',
    inspector: '赵工',
    planTime: '2024-01-14 08:00',
    status: 'completed',
    totalPoints: 10,
    completedPoints: 10
  },
  {
    id: '5',
    taskNo: 'INSP20240114002',
    title: '办公楼电梯巡检',
    route: '1号电梯→2号电梯→3号电梯',
    inspector: '李工',
    planTime: '2024-01-14 10:00',
    status: 'completed',
    totalPoints: 6,
    completedPoints: 6
  }
]

export const inspectionPoints: InspectionPoint[] = [
  {
    id: '1',
    name: '数控车床A-01',
    location: '机加工车间A区',
    standard: '设备运行正常，无异响，温度正常',
    status: 'abnormal',
    remark: '主轴有异响，需进一步检查'
  },
  {
    id: '2',
    name: '数控车床A-02',
    location: '机加工车间A区',
    standard: '设备运行正常，无异响，温度正常',
    status: 'normal'
  },
  {
    id: '3',
    name: '数控铣床A-01',
    location: '机加工车间A区',
    standard: '设备运行正常，精度达标',
    status: 'normal'
  },
  {
    id: '4',
    name: '磨床A-01',
    location: '机加工车间A区',
    standard: '砂轮完好，冷却系统正常',
    status: 'pending'
  },
  {
    id: '5',
    name: '钻床A-01',
    location: '机加工车间A区',
    standard: '设备运行正常，安全防护完好',
    status: 'pending'
  }
]

export function getInspectionTasksByStatus(status?: string): InspectionTask[] {
  if (!status || status === 'all') return inspectionTasks
  return inspectionTasks.filter(task => task.status === status)
}
