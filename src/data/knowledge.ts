import type { KnowledgeItem } from '@/types'

export const knowledgeItems: KnowledgeItem[] = [
  {
    id: '1',
    title: '数控车床主轴异响故障排查与维修',
    category: '数控设备',
    faultType: '机械故障',
    content: '数控车床主轴异响是常见故障，通常由轴承磨损、润滑不良或装配不当引起。本文详细介绍故障排查步骤和维修方法。',
    steps: [
      '首先停机断电，确保安全操作',
      '打开主轴箱盖，检查润滑油位和油质',
      '手动转动主轴，听异响来源位置',
      '检查轴承间隙，判断磨损程度',
      '如轴承磨损严重，更换同型号轴承',
      '重新加注润滑脂，按规定量添加',
      '装配后进行空转测试，检查异响是否消除',
      '加载测试，确认加工精度恢复正常'
    ],
    author: '李工',
    createTime: '2023-12-10',
    viewCount: 328,
    favoriteCount: 45,
    isFavorite: true
  },
  {
    id: '2',
    title: '注塑机液压系统漏油处理方案',
    category: '注塑设备',
    faultType: '液压故障',
    content: '液压系统漏油会导致压力不足、污染环境和安全隐患。掌握常见泄漏点的处理方法对保障生产至关重要。',
    steps: [
      '停机并释放系统压力',
      '清洁泄漏部位，确定泄漏源',
      '检查密封件是否老化或损坏',
      '检查连接螺纹是否松动',
      '更换损坏的密封件或油管',
      '按规定扭矩拧紧连接部位',
      '启动系统，观察是否还有泄漏',
      '记录处理情况，定期复查'
    ],
    author: '王工',
    createTime: '2023-11-25',
    viewCount: 256,
    favoriteCount: 32,
    isFavorite: false
  },
  {
    id: '3',
    title: '激光切割机光路调整方法',
    category: '切割设备',
    faultType: '精度问题',
    content: '激光切割机的光路直接影响切割质量。定期校准光路是保证切割精度的关键维护工作。',
    steps: [
      '准备调光纸和调光工具',
      '检查激光管出光位置',
      '调整第一反射镜，使光束居中',
      '调整第二反射镜，确保远近距离一致',
      '调整聚焦镜，检查焦点位置',
      '进行试切，检查切割断面质量',
      '微调参数，直至达到最佳效果',
      '记录调整数据，建立维护档案'
    ],
    author: '张工',
    createTime: '2024-01-05',
    viewCount: 189,
    favoriteCount: 28,
    isFavorite: false
  },
  {
    id: '4',
    title: '空压机产气不足原因分析',
    category: '动力设备',
    faultType: '性能下降',
    content: '空压机产气不足会影响生产用气，需要从进气、压缩、排气等环节逐一排查。',
    steps: [
      '检查进气过滤器是否堵塞',
      '检查进气阀是否完全开启',
      '检查油气分离器是否需要更换',
      '检查最小压力阀是否正常',
      '检查管路是否有泄漏',
      '检查用气量是否超过设计值',
      '检查机头是否磨损',
      '根据排查结果进行针对性维修'
    ],
    author: '赵工',
    createTime: '2023-12-20',
    viewCount: 215,
    favoriteCount: 19,
    isFavorite: true
  },
  {
    id: '5',
    title: '电梯开关门故障维修指南',
    category: '起重运输',
    faultType: '机械故障',
    content: '电梯开关门故障是常见问题，可能由门机系统、光幕、安全触板等多方面原因引起。',
    steps: [
      '确认故障现象，观察开关门动作',
      '检查门机皮带是否松动或断裂',
      '检查门轨是否有异物堵塞',
      '检查光幕是否有灰尘遮挡',
      '检查安全触板是否正常',
      '检查门机控制器是否有故障代码',
      '根据故障代码或现象进行维修',
      '维修后多次测试，确保安全可靠'
    ],
    author: '李工',
    createTime: '2024-01-08',
    viewCount: 142,
    favoriteCount: 15,
    isFavorite: false
  },
  {
    id: '6',
    title: '电动叉车电池维护与保养',
    category: '仓储设备',
    faultType: '维护保养',
    content: '正确的电池维护保养可以延长电池使用寿命，降低使用成本，保障日常作业。',
    steps: [
      '定期检查电解液液位',
      '保持电池表面清洁干燥',
      '检查连接端子是否松动腐蚀',
      '均衡充电，避免过充过放',
      '定期进行电池容量测试',
      '及时补充蒸馏水（非免维护电池）',
      '注意充电环境通风',
      '记录电池使用和维护数据'
    ],
    author: '刘工',
    createTime: '2023-12-15',
    viewCount: 178,
    favoriteCount: 22,
    isFavorite: false
  }
]

export const knowledgeCategories = [
  { key: 'all', name: '全部' },
  { key: '数控设备', name: '数控设备' },
  { key: '注塑设备', name: '注塑设备' },
  { key: '切割设备', name: '切割设备' },
  { key: '动力设备', name: '动力设备' },
  { key: '起重运输', name: '起重运输' },
  { key: '仓储设备', name: '仓储设备' }
]

export function getKnowledgeByCategory(category: string): KnowledgeItem[] {
  if (!category || category === 'all') return knowledgeItems
  return knowledgeItems.filter(item => item.category === category)
}

export function getKnowledgeById(id: string): KnowledgeItem | undefined {
  return knowledgeItems.find(item => item.id === id)
}
