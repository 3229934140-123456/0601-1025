import React, { useState, useMemo } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import WorkOrderCard from '@/components/WorkOrderCard'
import { useAppStore } from '@/store/useAppStore'
import type { WorkOrderStatus } from '@/types'

const WorkOrderPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<WorkOrderStatus | 'all'>('all')
  const { workOrders } = useAppStore()

  const tabs = useMemo(() => [
    { key: 'all', label: '全部', count: workOrders.length },
    { key: 'pending', label: '待派单', count: workOrders.filter(o => o.status === 'pending').length },
    { key: 'assigned', label: '待处理', count: workOrders.filter(o => o.status === 'assigned').length },
    { key: 'processing', label: '处理中', count: workOrders.filter(o => o.status === 'processing').length },
    { key: 'completed', label: '待确认', count: workOrders.filter(o => o.status === 'completed').length },
    { key: 'closed', label: '已关闭', count: workOrders.filter(o => o.status === 'closed').length }
  ], [workOrders])

  const filteredOrders = useMemo(() => {
    if (activeTab === 'all') return workOrders
    return workOrders.filter(o => o.status === activeTab)
  }, [workOrders, activeTab])

  const handleRefresh = () => {
    Taro.showToast({ title: '刷新成功', icon: 'success' })
  }

  return (
    <View className={styles.page}>
      <ScrollView
        scrollX
        showScrollbar={false}
        className={styles.tabsScroll}
      >
        <View className={styles.tabs}>
          {tabs.map(tab => (
            <View
              key={tab.key}
              className={classnames(styles.tabItem, activeTab === tab.key && styles.tabActive)}
              onClick={() => setActiveTab(tab.key as WorkOrderStatus | 'all')}
            >
              <Text className={styles.tabText}>{tab.label}</Text>
              <Text className={styles.tabCount}>{tab.count}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <ScrollView
        scrollY
        showScrollbar={false}
        className={styles.scrollView}
        onRefresh={handleRefresh}
        refresherEnabled
      >
        <View className={styles.listContent}>
          {filteredOrders.length > 0 ? (
            <View className={styles.orderList}>
              {filteredOrders.map(order => (
                <WorkOrderCard key={order.id} order={order} />
              ))}
            </View>
          ) : (
            <View className={styles.emptyState}>
              <Text className={styles.emptyIcon}>📋</Text>
              <Text className={styles.emptyText}>暂无工单</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  )
}

export default WorkOrderPage
