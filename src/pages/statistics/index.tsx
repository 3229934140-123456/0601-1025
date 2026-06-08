import React, { useMemo } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import styles from './index.module.scss'
import { useAppStore } from '@/store/useAppStore'
import dayjs from 'dayjs'

const StatisticsPage: React.FC = () => {
  const { workOrders, getStatistics, getCompletedOrders, userInfo } = useAppStore()
  const statistics = useMemo(() => getStatistics(), [getStatistics])
  const completedOrders = useMemo(() => getCompletedOrders(), [getCompletedOrders])

  const monthStats = useMemo(() => {
    const thisMonth = dayjs().format('YYYY-MM')
    const monthOrders = workOrders.filter(o => o.reportTime.startsWith(thisMonth))
    
    const myAssigned = monthOrders.filter(o => o.assignee === userInfo.name)
    const myCompleted = completedOrders.filter(o => 
      o.reportTime.startsWith(thisMonth) && o.assignee === userInfo.name
    )
    
    let avgTime = 0
    const withTime = myCompleted.filter(o => o.arriveTime && o.completeTime)
    if (withTime.length > 0) {
      const totalHours = withTime.reduce((sum, o) => {
        const start = dayjs(o.arriveTime)
        const end = dayjs(o.completeTime)
        return sum + end.diff(start, 'hour', true)
      }, 0)
      avgTime = Math.round((totalHours / withTime.length) * 10) / 10
    }

    return {
      total: monthOrders.length,
      myAssigned: myAssigned.length,
      myCompleted: myCompleted.length,
      avgTime,
      pending: monthOrders.filter(o => o.status === 'pending').length,
      processing: monthOrders.filter(o => o.status === 'processing' || o.status === 'assigned').length
    }
  }, [workOrders, completedOrders, userInfo.name])

  const statCards = [
    { label: '本月接单数', value: monthStats.myAssigned, icon: '📥', color: '#165dff' },
    { label: '本月完成数', value: monthStats.myCompleted, icon: '✅', color: '#00b42a' },
    { label: '平均处理时长', value: `${monthStats.avgTime || '-'}h`, icon: '⏱️', color: '#ff7d00' },
    { label: '待处理工单', value: monthStats.processing, icon: '🔄', color: '#f53f3f' }
  ]

  const weekDays = useMemo(() => {
    const days = []
    for (let i = 6; i >= 0; i--) {
      const day = dayjs().subtract(i, 'day')
      const dayStr = day.format('MM-DD')
      const dayOfWeek = ['日', '一', '二', '三', '四', '五', '六'][day.day()]
      
      const dayOrders = workOrders.filter(o => 
        o.reportTime.startsWith(day.format('YYYY-MM-DD')) &&
        o.assignee === userInfo.name
      )
      
      days.push({
        date: dayStr,
        weekday: dayOfWeek,
        count: dayOrders.length
      })
    }
    return days
  }, [workOrders, userInfo.name])

  const maxCount = Math.max(...weekDays.map(d => d.count), 1)

  const recentCompleted = useMemo(() => {
    return [...completedOrders]
      .filter(o => o.assignee === userInfo.name)
      .sort((a, b) => dayjs(b.completeTime || '').valueOf() - dayjs(a.completeTime || '').valueOf())
      .slice(0, 5)
  }, [completedOrders, userInfo.name])

  return (
    <ScrollView scrollY className={styles.page} showScrollbar={false}>
      <View className={styles.header}>
        <Text className={styles.monthTitle}>{dayjs().format('YYYY年MM月')}</Text>
        <Text className={styles.subTitle}>个人工作量统计</Text>
      </View>

      <View className={styles.statsGrid}>
        {statCards.map((card, idx) => (
          <View key={idx} className={styles.statCard}>
            <Text className={styles.statIcon}>{card.icon}</Text>
            <Text className={styles.statValue}>{card.value}</Text>
            <Text className={styles.statLabel}>{card.label}</Text>
          </View>
        ))}
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>近7日工单趋势</Text>
        <View className={styles.chartContainer}>
          <View className={styles.chartBars}>
            {weekDays.map((day, idx) => (
              <View key={idx} className={styles.chartColumn}>
                <View className={styles.barWrapper}>
                  <View
                    className={styles.barFill}
                    style={{ height: `${(day.count / maxCount) * 100}%` }}
                  >
                    <Text className={styles.barValue}>{day.count}</Text>
                  </View>
                </View>
                <Text className={styles.barDate}>{day.date}</Text>
                <Text className={styles.barWeekday}>周{day.weekday}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>本月数据概览</Text>
        <View className={styles.dataList}>
          <View className={styles.dataItem}>
            <Text className={styles.dataLabel}>本月总工单</Text>
            <Text className={styles.dataValue}>{monthStats.total}</Text>
          </View>
          <View className={styles.dataItem}>
            <Text className={styles.dataLabel}>我负责的工单</Text>
            <Text className={styles.dataValue}>{monthStats.myAssigned}</Text>
          </View>
          <View className={styles.dataItem}>
            <Text className={styles.dataLabel}>已完成工单</Text>
            <Text className={styles.dataValue}>{monthStats.myCompleted}</Text>
          </View>
          <View className={styles.dataItem}>
            <Text className={styles.dataLabel}>待派单</Text>
            <Text className={styles.dataValue}>{monthStats.pending}</Text>
          </View>
          <View className={styles.dataItem}>
            <Text className={styles.dataLabel}>处理中</Text>
            <Text className={styles.dataValue}>{monthStats.processing}</Text>
          </View>
          <View className={styles.dataItem}>
            <Text className={styles.dataLabel}>平均处理时长</Text>
            <Text className={styles.dataValue}>{monthStats.avgTime || '-'} 小时</Text>
          </View>
        </View>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>最近完成的工单</Text>
        {recentCompleted.length > 0 ? (
          <View className={styles.recentList}>
            {recentCompleted.map(order => (
              <View key={order.id} className={styles.recentItem}>
                <View className={styles.recentInfo}>
                  <Text className={styles.recentAsset}>{order.assetName}</Text>
                  <Text className={styles.recentFault}>{order.faultDescription}</Text>
                </View>
                <View className={styles.recentRight}>
                  <Text className={styles.recentCost}>
                    {order.cost ? `¥${order.cost.toFixed(2)}` : '-'}
                  </Text>
                  <Text className={styles.recentTime}>{order.completeTime}</Text>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View className={styles.emptyTip}>
            <Text>暂无完成记录</Text>
          </View>
        )}
      </View>
    </ScrollView>
  )
}

export default StatisticsPage
