import React, { useMemo } from 'react'
import { View, Text, Image, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import styles from './index.module.scss'
import { useAppStore } from '@/store/useAppStore'
import StatCard from '@/components/StatCard'
import FunctionGrid from '@/components/FunctionGrid'
import WorkOrderCard from '@/components/WorkOrderCard'
import type { FunctionItem } from '@/types'

const HomePage: React.FC = () => {
  const { userInfo, workOrders, getStatistics } = useAppStore()
  const statistics = useMemo(() => getStatistics(), [getStatistics])
  
  const functionItems: FunctionItem[] = [
    { key: 'scan', name: '扫码报修', icon: 'scan', color: '#165DFF', pagePath: '/pages/repair/index' },
    { key: 'order', name: '我的工单', icon: 'order', color: '#00B42A', pagePath: '/pages/workorder/index' },
    { key: 'inspection', name: '巡检任务', icon: 'inspection', color: '#FF7D00', pagePath: '/pages/inspection/index' },
    { key: 'spareparts', name: '备件查询', icon: 'spareparts', color: '#722ED1', pagePath: '/pages/spareparts/index' },
    { key: 'knowledge', name: '知识库', icon: 'knowledge', color: '#0FC6C2', pagePath: '/pages/knowledge/index' },
    { key: 'stats', name: '维修统计', icon: 'stats', color: '#F53F3F', pagePath: '/pages/statistics/index' },
    { key: 'asset', name: '资产列表', icon: 'asset', color: '#14C9C9' },
    { key: 'record', name: '维修记录', icon: 'record', color: '#86909C', pagePath: '/pages/history-orders/index' }
  ]

  const pendingOrders = useMemo(() => 
    workOrders.filter(o => 
      o.status === 'pending' || o.status === 'assigned' || o.status === 'processing'
    ).slice(0, 3),
    [workOrders]
  )

  const notices = [
    { id: 1, title: 'WO20240101003 工单即将超时，请及时处理', time: '10分钟前' },
    { id: 2, title: '1号车间空压机保养提醒', time: '1小时前' },
    { id: 3, title: '新发布《数控设备日常维护规范》', time: '昨天' }
  ]

  const handleRefresh = () => {
    Taro.showLoading({ title: '刷新中...' })
    setTimeout(() => {
      Taro.hideLoading()
      Taro.stopPullDownRefresh()
      Taro.showToast({ title: '刷新成功', icon: 'success' })
    }, 1000)
  }

  const goToRepair = () => {
    Taro.switchTab({ url: '/pages/repair/index' })
  }

  return (
    <ScrollView
      scrollY
      className={styles.page}
      enableBackToTop
      showScrollbar={false}
    >
      <View className={styles.header}>
        <View className={styles.userInfo}>
          <View className={styles.avatar}>
            <Image
              className={styles.avatarImg}
              src={userInfo.avatar}
              mode="aspectFill"
            />
          </View>
          <View className={styles.userText}>
            <Text className={styles.userName}>{userInfo.name}</Text>
            <Text className={styles.userDept}>{userInfo.dept} · {userInfo.role}</Text>
          </View>
        </View>
        <View className={styles.greeting}>
          <Text>今天共有 {statistics.todayOrders} 个工单待处理，加油！</Text>
        </View>
      </View>

      <View className={styles.statsGrid}>
        <StatCard title="待处理工单" value={statistics.pendingOrders} color="#FF7D00" />
        <StatCard title="本月完成" value={statistics.completedOrders} color="#00B42A" />
        <StatCard title="超时工单" value={statistics.overdueOrders} color="#F53F3F" />
        <StatCard title="平均维修" value={statistics.avgRepairTime} unit="小时" color="#165DFF" />
      </View>

      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>快捷功能</Text>
        </View>
        <FunctionGrid items={functionItems} columns={4} />
      </View>

      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>待处理工单</Text>
          <Text className={styles.sectionMore} onClick={() => Taro.switchTab({ url: '/pages/workorder/index' })}>查看全部</Text>
        </View>
        <View className={styles.orderList}>
          {pendingOrders.length > 0 ? (
            pendingOrders.map(order => (
              <WorkOrderCard key={order.id} order={order} />
            ))
          ) : (
            <View className={styles.emptyTip}>暂无待处理工单</View>
          )}
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionHeader}>
          <Text className={styles.sectionTitle}>通知提醒</Text>
        </View>
        <View className={styles.noticeCard}>
          {notices.map(notice => (
            <View key={notice.id} className={styles.noticeItem}>
              <View className={styles.noticeDot}></View>
              <View className={styles.noticeContent}>
                <Text className={styles.noticeTitle}>{notice.title}</Text>
                <Text className={styles.noticeTime}>{notice.time}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>
    </ScrollView>
  )
}

export default HomePage
