import React, { useMemo } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import styles from './index.module.scss'
import { useAppStore } from '@/store/useAppStore'
import StatusTag from '@/components/StatusTag'
import type { WorkOrder } from '@/types'

const HistoryOrdersPage: React.FC = () => {
  const { getCompletedOrders } = useAppStore()
  const completedOrders = useMemo(() => getCompletedOrders(), [getCompletedOrders])

  const handleOrderClick = (order: WorkOrder) => {
    Taro.navigateTo({ url: `/pages/workorder-detail/index?id=${order.id}` })
  }

  return (
    <View className={styles.page}>
      <ScrollView scrollY className={styles.listContent} showScrollbar={false}>
        {completedOrders.length > 0 ? (
          completedOrders.map(order => (
            <View
              key={order.id}
              className={styles.orderCard}
              onClick={() => handleOrderClick(order)}
            >
              <View className={styles.cardHeader}>
                <Text className={styles.orderNo}>{order.orderNo}</Text>
                <StatusTag type="status" value={order.status} />
              </View>
              <Text className={styles.assetName}>{order.assetName}</Text>
              <Text className={styles.faultDesc}>{order.faultDescription}</Text>
              <View className={styles.cardFooter}>
                <Text className={styles.reporter}>报修人：{order.reporter}</Text>
                <Text className={styles.time}>{order.completeTime || order.reportTime}</Text>
              </View>
              {order.cost !== undefined && (
                <View className={styles.costRow}>
                  <Text className={styles.costLabel}>维修费用</Text>
                  <Text className={styles.costValue}>¥{order.cost.toFixed(2)}</Text>
                </View>
              )}
            </View>
          ))
        ) : (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>📋</Text>
            <Text className={styles.emptyText}>暂无历史记录</Text>
          </View>
        )}
      </ScrollView>
    </View>
  )
}

export default HistoryOrdersPage
