import React, { useState, useMemo } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import { useAppStore } from '@/store/useAppStore'
import StatusTag from '@/components/StatusTag'
import type { WorkOrder } from '@/types'
import dayjs from 'dayjs'

const OverdueOrdersPage: React.FC = () => {
  const router = useRouter()
  const { workOrders, userInfo, getRemainingTime, getUrgencyLimit } = useAppStore()
  const [activeTab, setActiveTab] = useState<'all' | 'warning' | 'overdue'>('all')
  const [onlyMine, setOnlyMine] = useState(false)

  const initialOnlyMine = router.params.mine === '1'

  const tabs = [
    { key: 'all', label: '全部' },
    { key: 'warning', label: '快超时' },
    { key: 'overdue', label: '已超时' }
  ]

  const filteredOrders = useMemo(() => {
    let orders = workOrders.filter(o => o.status !== 'completed' && o.status !== 'closed')
    
    if (onlyMine || initialOnlyMine) {
      orders = orders.filter(o => o.assignee === userInfo.name)
    }

    if (activeTab === 'warning') {
      orders = orders.filter(o => {
        const { isWarning, isOverdue } = getRemainingTime(o)
        return isWarning && !isOverdue
      })
    } else if (activeTab === 'overdue') {
      orders = orders.filter(o => {
        const { isOverdue } = getRemainingTime(o)
        return isOverdue
      })
    } else {
      orders = orders.filter(o => {
        const { isWarning, isOverdue } = getRemainingTime(o)
        return isWarning || isOverdue
      })
    }

    return orders.sort((a, b) => {
      const aTime = getRemainingTime(a)
      const bTime = getRemainingTime(b)
      if (aTime.isOverdue && !bTime.isOverdue) return -1
      if (!aTime.isOverdue && bTime.isOverdue) return 1
      return aTime.hours - bTime.hours
    })
  }, [workOrders, activeTab, onlyMine, initialOnlyMine, userInfo.name, getRemainingTime])

  const handleOrderClick = (order: WorkOrder) => {
    Taro.navigateTo({ url: `/pages/workorder-detail/index?id=${order.id}` })
  }

  const getTimeDisplay = (order: WorkOrder) => {
    const { hours, isOverdue, isWarning } = getRemainingTime(order)
    const limit = getUrgencyLimit(order.urgency)
    
    if (isOverdue) {
      return { text: `已超时 ${hours}h`, type: 'overdue' }
    }
    if (isWarning) {
      return { text: `剩余 ${hours}h`, type: 'warning' }
    }
    return { text: `时限 ${limit}h`, type: 'normal' }
  }

  const stats = useMemo(() => {
    const myOrders = workOrders.filter(o => 
      o.assignee === userInfo.name && o.status !== 'completed' && o.status !== 'closed'
    )
    let overdue = 0
    let warning = 0
    myOrders.forEach(o => {
      const { isOverdue, isWarning } = getRemainingTime(o)
      if (isOverdue) overdue++
      else if (isWarning) warning++
    })
    return { overdue, warning, total: overdue + warning }
  }, [workOrders, userInfo.name, getRemainingTime])

  return (
    <View className={styles.page}>
      <View className={styles.warningBanner}>
        <View className={styles.bannerContent}>
          <Text className={styles.warningIcon}>⚠️</Text>
          <View className={styles.bannerText}>
            <Text className={styles.bannerTitle}>
              我的超时提醒
            </Text>
            <Text className={styles.bannerSubtitle}>
              已超时 {stats.overdue} 单，快超时 {stats.warning} 单
            </Text>
          </View>
        </View>
      </View>

      <View className={styles.filterBar}>
        <View className={styles.tabs}>
          {tabs.map(tab => (
            <View
              key={tab.key}
              className={classnames(styles.tabItem, activeTab === tab.key && styles.tabActive)}
              onClick={() => setActiveTab(tab.key as typeof activeTab)}
            >
              <Text className={styles.tabText}>{tab.label}</Text>
            </View>
          ))}
        </View>
        <View 
          className={classnames(styles.mineToggle, (onlyMine || initialOnlyMine) && styles.mineToggleActive)}
          onClick={() => setOnlyMine(!onlyMine)}
        >
          <Text className={styles.mineToggleText}>
            {(onlyMine || initialOnlyMine) ? '✓ 只看我的' : '只看我的'}
          </Text>
        </View>
      </View>

      <ScrollView scrollY className={styles.listContent} showScrollbar={false}>
        {filteredOrders.length > 0 ? (
          filteredOrders.map(order => {
            const timeInfo = getTimeDisplay(order)
            
            return (
              <View
                key={order.id}
                className={classnames(
                  styles.orderCard,
                  timeInfo.type === 'overdue' && styles.overdueCard,
                  timeInfo.type === 'warning' && styles.warningCard
                )}
                onClick={() => handleOrderClick(order)}
              >
                <View className={styles.cardHeader}>
                  <Text className={styles.orderNo}>{order.orderNo}</Text>
                  <View className={classnames(
                    styles.timeBadge,
                    timeInfo.type === 'overdue' && styles.badgeOverdue,
                    timeInfo.type === 'warning' && styles.badgeWarning
                  )}>
                    <Text>{timeInfo.text}</Text>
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
                {order.assignee && (
                  <View className={styles.assigneeRow}>
                    <Text className={styles.assigneeLabel}>处理人：</Text>
                    <Text className={styles.assigneeName}>{order.assignee}</Text>
                  </View>
                )}
              </View>
            )
          })
        ) : (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>✅</Text>
            <Text className={styles.emptyText}>暂无相关工单</Text>
            <Text className={styles.emptySubText}>继续保持，及时处理工单哦~</Text>
          </View>
        )}
      </ScrollView>
    </View>
  )
}

export default OverdueOrdersPage
