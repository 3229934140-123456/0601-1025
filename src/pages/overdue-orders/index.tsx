import React, { useMemo } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import { useAppStore } from '@/store/useAppStore'
import StatusTag from '@/components/StatusTag'
import type { WorkOrder } from '@/types'
import dayjs from 'dayjs'

const OverdueOrdersPage: React.FC = () => {
  const { getOverdueOrders } = useAppStore()
  const overdueOrders = useMemo(() => getOverdueOrders(), [getOverdueOrders])

  const handleOrderClick = (order: WorkOrder) => {
    Taro.navigateTo({ url: `/pages/workorder-detail/index?id=${order.id}` })
  }

  const getOverdueHours = (order: WorkOrder) => {
    const reportTime = dayjs(order.reportTime)
    const now = dayjs()
    const hoursPassed = now.diff(reportTime, 'hour')
    
    let limit = 24
    if (order.urgency === 'high') limit = 4
    if (order.urgency === 'medium') limit = 12
    
    return hoursPassed - limit
  }

  return (
    <View className={styles.page}>
      <View className={styles.warningBanner}>
        <Text className={styles.warningIcon}>⚠️</Text>
        <Text className={styles.warningText}>
          共 {overdueOrders.length} 张工单超时，请尽快处理
        </Text>
      </View>

      <ScrollView scrollY className={styles.listContent} showScrollbar={false}>
        {overdueOrders.length > 0 ? (
          overdueOrders.map(order => {
            const overdueHours = getOverdueHours(order)
            
            return (
              <View
                key={order.id}
                className={classnames(styles.orderCard, styles.overdueCard)}
                onClick={() => handleOrderClick(order)}
              >
                <View className={styles.cardHeader}>
                  <Text className={styles.orderNo}>{order.orderNo}</Text>
                  <View className={styles.overdueBadge}>
                    <Text>超时 {overdueHours}h</Text>
                  </View>
                </View>
                <Text className={styles.assetName}>{order.assetName}</Text>
                <Text className={styles.faultDesc}>{order.faultDescription}</Text>
                <View className={styles.cardFooter}>
                  <View className={styles.footerLeft}>
                    <StatusTag type="urgency" value={order.urgency} />
                    <StatusTag type="status" value={order.status} />
                  </View>
                  <Text className={styles.time}>{order.reportTime}</Text>
                </View>
              </View>
            )
          })
        ) : (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>✅</Text>
            <Text className={styles.emptyText}>暂无超理工单</Text>
            <Text className={styles.emptySubText}>继续保持，及时处理工单哦~</Text>
          </View>
        )}
      </ScrollView>
    </View>
  )
}

export default OverdueOrdersPage
