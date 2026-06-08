import React from 'react'
import { View, Text } from '@tarojs/components'
import classnames from 'classnames'
import styles from './index.module.scss'
import type { WorkOrderStatus, UrgencyLevel } from '@/types'

interface StatusTagProps {
  type: 'status' | 'urgency'
  value: WorkOrderStatus | UrgencyLevel
}

const statusMap: Record<string, { label: string; className: string }> = {
  pending: { label: '待派单', className: 'pending' },
  assigned: { label: '待处理', className: 'assigned' },
  processing: { label: '处理中', className: 'processing' },
  completed: { label: '待确认', className: 'completed' },
  closed: { label: '已关闭', className: 'closed' },
  low: { label: '低', className: 'urgencyLow' },
  medium: { label: '中', className: 'urgencyMedium' },
  high: { label: '紧急', className: 'urgencyHigh' }
}

const StatusTag: React.FC<StatusTagProps> = ({ type, value }) => {
  const config = statusMap[value] || { label: value, className: 'default' }
  
  return (
    <View className={classnames(styles.tag, styles[config.className])}>
      <Text className={styles.tagText}>{config.label}</Text>
    </View>
  )
}

export default StatusTag
