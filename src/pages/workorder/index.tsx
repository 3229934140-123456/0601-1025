import React, { useState, useEffect } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import WorkOrderCard from '@/components/WorkOrderCard'
import { workOrders } from '@/data/workOrders'
import type { WorkOrderStatus } from '@/types'

const WorkOrderPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<WorkOrderStatus | 'all'>('all')
  const [list, setList] = useState(workOrders)
  const [loading, setLoading] = useState(false)

  const tabs = [
    { key: 'all', label: '全部', count: workOrders.length },
    { key: 'pending', label: '待派单', count: workOrders.filter(o => o.status === 'pending').length },
    { key: 'assigned', label: '待处理', count: workOrders.filter(o => o.status === 'assigned').length },
    { key: 'processing', label: '处理中', count: workOrders.filter(o => o.status === 'processing').length },
    { key: 'completed', label: '已完成', count: workOrders.filter(o => o.status === 'completed' || o.status === 'closed').length }
  ]

  useEffect(() => {
    filterOrders(activeTab)
  }, [activeTab])

  const filterOrders = (status: string) => {
    setLoading(true)
    setTimeout(() => {
      if (status === 'all') {
        setList(workOrders)
      } else if (status === 'completed') {
        setList(workOrders.filter(o => o.status === 'completed' || o.status === 'closed'))
      } else {
        setList(workOrders.filter(o => o.status === status))
      }
      setLoading(false)
    }, 300)
  }

  const handleRefresh = () => {
    Taro.showLoading({ title: '刷新中...' })
    setTimeout(() => {
      Taro.hideLoading()
      Taro.stopPullDownRefresh()
      filterOrders(activeTab)
    }, 1000)
  }

  return (
    <View className={styles.page}>
      <ScrollView
        scrollY
        showScrollbar={false}
        className={styles.scrollView}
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

        <View className={styles.listContent}>
          {loading ? (
            <View className={styles.loading}>加载中...</View>
          ) : list.length > 0 ? (
            <View className={styles.orderList}>
              {list.map(order => (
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
