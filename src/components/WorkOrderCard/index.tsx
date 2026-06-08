import React from 'react'
import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import styles from './index.module.scss'
import StatusTag from '@/components/StatusTag'
import type { WorkOrder } from '@/types'

interface WorkOrderCardProps {
  order: WorkOrder
  onClick?: () => void
}

const WorkOrderCard: React.FC<WorkOrderCardProps> = ({ order, onClick }) => {
  const handleClick = () => {
    if (onClick) {
      onClick()
    } else {
      Taro.navigateTo({
        url: `/pages/workorder-detail/index?id=${order.id}`
      })
    }
  }

  return (
    <View className={styles.card} onClick={handleClick}>
      <View className={styles.header}>
        <Text className={styles.orderNo}>{order.orderNo}</Text>
        <View className={styles.tags}>
          <StatusTag type="urgency" value={order.urgency} />
          <StatusTag type="status" value={order.status} />
        </View>
      </View>
      
      <View className={styles.assetInfo}>
        <Text className={styles.assetName}>{order.assetName}</Text>
        <Text className={styles.assetCode}>{order.assetCode}</Text>
      </View>
      
      <View className={styles.description}>
        <Text className={styles.descText}>{order.faultDescription}</Text>
      </View>
      
      <View className={styles.footer}>
        <View className={styles.infoItem}>
          <Text className={styles.label}>报修人</Text>
          <Text className={styles.value}>{order.reporter}</Text>
        </View>
        <View className={styles.infoItem}>
          <Text className={styles.label}>报修时间</Text>
          <Text className={styles.value}>{order.reportTime.slice(5, 16)}</Text>
        </View>
        {order.assignee && (
          <View className={styles.infoItem}>
            <Text className={styles.label}>处理人</Text>
            <Text className={styles.value}>{order.assignee}</Text>
          </View>
        )}
      </View>
    </View>
  )
}

export default WorkOrderCard
