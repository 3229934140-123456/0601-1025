import React, { useState, useMemo } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import { useAppStore } from '@/store/useAppStore'
import StatusTag from '@/components/StatusTag'
import type { WorkOrder } from '@/types'

const HistoryOrdersPage: React.FC = () => {
  const { getCompletedOrders } = useAppStore()
  const [activeTab, setActiveTab] = useState<string>('all')

  const completedOrders = useMemo(() => getCompletedOrders(), [getCompletedOrders])

  const tabs = [
    { key: 'all', label: '全部' },
    { key: 'completed', label: '待确认' },
    { key: 'closed', label: '已关闭' }
  ]

  const filteredOrders = useMemo(() => {
    if (activeTab === 'all') return completedOrders
    return completedOrders.filter(o => o.status === activeTab)
  }, [completedOrders, activeTab])

  const handleOrderClick = (order: WorkOrder) => {
    Taro.navigateTo({ url: `/pages/workorder-detail/index?id=${order.id}` })
  }

  return (
    <View className={styles.page}>
      <View className={styles.tabs}>
        {tabs.map(tab => (
          <View
            key={tab.key}
            className={classnames(styles.tabItem, activeTab === tab.key && styles.tabActive)}
            onClick={() => setActiveTab(tab.key)}
          >
            <Text className={styles.tabText}>{tab.label}</Text>
          </View>
        ))}
      </View>

      <ScrollView scrollY className={styles.listContent} showScrollbar={false}>
        {filteredOrders.length > 0 ? (
          filteredOrders.map(order => (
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
                <Text className={styles.time}>
                  {order.status === 'closed' && order.confirmTime ? order.confirmTime : order.completeTime}
                </Text>
              </View>
              {order.cost !== undefined && (
                <View className={styles.costRow}>
                  <Text className={styles.costLabel}>维修费用</Text>
                  <Text className={styles.costValue}>¥{order.cost.toFixed(2)}</Text>
                </View>
              )}
              {order.rating !== undefined && (
                <View className={styles.ratingRow}>
                  <Text className={styles.ratingLabel}>用户评价</Text>
                  <View className={styles.stars}>
                    {[1, 2, 3, 4, 5].map(star => (
                      <Text
                        key={star}
                        className={classnames(
                          styles.star,
                          star <= order.rating! ? styles.starFilled : styles.starEmpty
                        )}
                      >
                        ★
                      </Text>
                    ))}
                  </View>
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
