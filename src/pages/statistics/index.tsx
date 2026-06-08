import React, { useState, useMemo } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import { useAppStore } from '@/store/useAppStore'
import StatusTag from '@/components/StatusTag'
import dayjs from 'dayjs'
import type { WorkOrder, UrgencyLevel, WorkOrderStatus } from '@/types'

const StatisticsPage: React.FC = () => {
  const { workOrders, userInfo, getCompletedOrders, assets } = useAppStore()
  const [filterUrgency, setFilterUrgency] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  const myWorkOrders = useMemo(() => {
    return workOrders.filter(o => o.assignee === userInfo.name)
  }, [workOrders, userInfo.name])

  const thisMonth = dayjs().format('YYYY-MM')

  const getAssetCategory = (assetCode: string): string => {
    const asset = assets.find(a => a.code === assetCode)
    return asset?.category || '其他设备'
  }

  const monthStats = useMemo(() => {
    const monthAssigned = myWorkOrders.filter(o => 
      o.assignedTime && o.assignedTime.startsWith(thisMonth)
    )
    
    const monthCompleted = getCompletedOrders().filter(o => 
      o.assignee === userInfo.name &&
      o.completeTime && o.completeTime.startsWith(thisMonth)
    )
    
    const monthClosed = myWorkOrders.filter(o => 
      o.status === 'closed' &&
      o.confirmTime && o.confirmTime.startsWith(thisMonth)
    )

    let avgRepairTime = 0
    const withTime = monthCompleted.filter(o => o.arriveTime && o.completeTime)
    if (withTime.length > 0) {
      const totalHours = withTime.reduce((sum, o) => {
        const start = dayjs(o.arriveTime)
        const end = dayjs(o.completeTime)
        return sum + end.diff(start, 'hour', true)
      }, 0)
      avgRepairTime = Math.round((totalHours / withTime.length) * 10) / 10
    }

    const totalCost = monthClosed.reduce((sum, o) => sum + (o.cost || 0), 0)

    const repairCount = monthClosed.filter(o => (o.repairCount || 0) > 0).length
    const firstTimeFixCount = monthClosed.filter(o => (o.repairCount || 0) === 0).length
    const repairRate = monthClosed.length > 0 
      ? Math.round((repairCount / monthClosed.length) * 1000) / 10 
      : 0
    const firstFixRate = monthClosed.length > 0 
      ? Math.round((firstTimeFixCount / monthClosed.length) * 1000) / 10 
      : 0

    let avgConfirmTime = 0
    const withConfirmTime = monthClosed.filter(o => o.completeTime && o.confirmTime)
    if (withConfirmTime.length > 0) {
      const totalHours = withConfirmTime.reduce((sum, o) => {
        const start = dayjs(o.completeTime)
        const end = dayjs(o.confirmTime)
        return sum + end.diff(start, 'hour', true)
      }, 0)
      avgConfirmTime = Math.round((totalHours / withConfirmTime.length) * 10) / 10
    }

    return {
      assignedCount: monthAssigned.length,
      completedCount: monthCompleted.length,
      closedCount: monthClosed.length,
      avgRepairTime,
      totalCost: Math.round(totalCost * 100) / 100,
      pendingCount: myWorkOrders.filter(o => o.status === 'pending').length,
      processingCount: myWorkOrders.filter(o => 
        o.status === 'assigned' || o.status === 'processing'
      ).length,
      repairCount,
      firstTimeFixCount,
      repairRate,
      firstFixRate,
      avgConfirmTime
    }
  }, [myWorkOrders, getCompletedOrders, userInfo.name, thisMonth, assets])

  const categoryStats = useMemo(() => {
    const monthClosed = myWorkOrders.filter(o => 
      o.status === 'closed' &&
      o.confirmTime && o.confirmTime.startsWith(thisMonth)
    )

    const categoryMap: Record<string, { count: number; cost: number }> = {}
    
    monthClosed.forEach(order => {
      const category = order.assetCategory || getAssetCategory(order.assetCode)
      if (!categoryMap[category]) {
        categoryMap[category] = { count: 0, cost: 0 }
      }
      categoryMap[category].count += 1
      categoryMap[category].cost += order.cost || 0
    })

    return Object.entries(categoryMap)
      .map(([name, data]) => ({
        name,
        count: data.count,
        cost: Math.round(data.cost * 100) / 100
      }))
      .sort((a, b) => b.count - a.count)
  }, [myWorkOrders, thisMonth, assets])

  const urgencyStats = useMemo(() => {
    const monthCompleted = getCompletedOrders().filter(o => 
      o.assignee === userInfo.name &&
      o.completeTime && o.completeTime.startsWith(thisMonth)
    )

    return {
      high: monthCompleted.filter(o => o.urgency === 'high').length,
      medium: monthCompleted.filter(o => o.urgency === 'medium').length,
      low: monthCompleted.filter(o => o.urgency === 'low').length
    }
  }, [getCompletedOrders, userInfo.name, thisMonth])

  const filteredOrders = useMemo(() => {
    let orders = myWorkOrders
    
    if (filterUrgency !== 'all') {
      orders = orders.filter(o => o.urgency === filterUrgency)
    }
    
    if (filterStatus !== 'all') {
      orders = orders.filter(o => o.status === filterStatus)
    }

    if (selectedCategory) {
      orders = orders.filter(o => 
        (o.assetCategory || getAssetCategory(o.assetCode)) === selectedCategory
      )
    }
    
    return orders.sort((a, b) => 
      dayjs(b.reportTime).valueOf() - dayjs(a.reportTime).valueOf()
    )
  }, [myWorkOrders, filterUrgency, filterStatus, selectedCategory, assets])

  const weekDays = useMemo(() => {
    const days = []
    for (let i = 6; i >= 0; i--) {
      const day = dayjs().subtract(i, 'day')
      const dayStr = day.format('MM-DD')
      const dayOfWeek = ['日', '一', '二', '三', '四', '五', '六'][day.day()]
      
      const dayCompleted = getCompletedOrders().filter(o => 
        o.assignee === userInfo.name &&
        o.completeTime && o.completeTime.startsWith(day.format('YYYY-MM-DD'))
      )
      
      days.push({
        date: dayStr,
        weekday: dayOfWeek,
        count: dayCompleted.length
      })
    }
    return days
  }, [getCompletedOrders, userInfo.name])

  const maxCount = Math.max(...weekDays.map(d => d.count), 1)
  const maxCategoryCount = Math.max(...categoryStats.map(c => c.count), 1)

  const statCards = [
    { label: '本月接单数', value: monthStats.assignedCount, icon: '📥', color: '#165dff' },
    { label: '本月完工数', value: monthStats.completedCount, icon: '✅', color: '#00b42a' },
    { label: '平均处理时长', value: `${monthStats.avgRepairTime || '-'}h`, icon: '⏱️', color: '#ff7d00' },
    { label: '处理中工单', value: monthStats.processingCount, icon: '🔄', color: '#f53f3f' }
  ]

  const qualityCards = [
    { label: '一次修复率', value: `${monthStats.firstFixRate}%`, icon: '🎯', color: '#00b42a' },
    { label: '返修率', value: `${monthStats.repairRate}%`, icon: '🔁', color: '#f53f3f' },
    { label: '平均确认耗时', value: `${monthStats.avgConfirmTime || '-'}h`, icon: '⏳', color: '#722ed1' },
    { label: '总维修费用', value: `¥${monthStats.totalCost}`, icon: '💰', color: '#ff7d00' }
  ]

  const urgencyLabels: Record<string, { label: string; color: string }> = {
    high: { label: '紧急', color: '#f53f3f' },
    medium: { label: '中等', color: '#ff7d00' },
    low: { label: '一般', color: '#00b42a' }
  }

  const urgencyOptions = [
    { key: 'all', label: '全部' },
    { key: 'high', label: '紧急' },
    { key: 'medium', label: '中等' },
    { key: 'low', label: '一般' }
  ]

  const statusOptions = [
    { key: 'all', label: '全部状态' },
    { key: 'pending', label: '待派单' },
    { key: 'assigned', label: '待处理' },
    { key: 'processing', label: '处理中' },
    { key: 'completed', label: '待确认' },
    { key: 'closed', label: '已关闭' }
  ]

  const handleOrderClick = (order: WorkOrder) => {
    Taro.navigateTo({ url: `/pages/workorder-detail/index?id=${order.id}` })
  }

  const handleCategoryClick = (categoryName: string) => {
    if (selectedCategory === categoryName) {
      setSelectedCategory(null)
    } else {
      setSelectedCategory(categoryName)
    }
  }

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
        <Text className={styles.sectionTitle}>质量复盘指标</Text>
        <View className={styles.qualityGrid}>
          {qualityCards.map((card, idx) => (
            <View key={idx} className={styles.qualityCard}>
              <Text className={styles.qualityIcon}>{card.icon}</Text>
              <Text className={styles.qualityValue} style={{ color: card.color }}>{card.value}</Text>
              <Text className={styles.qualityLabel}>{card.label}</Text>
            </View>
          ))}
        </View>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>近7日完工趋势</Text>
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
        <Text className={styles.sectionTitle}>按设备类别统计（本月）</Text>
        {categoryStats.length > 0 ? (
          <View className={styles.categoryList}>
            {categoryStats.map((cat, idx) => (
              <View 
                key={idx} 
                className={classnames(
                  styles.categoryItem,
                  selectedCategory === cat.name && styles.categoryItemActive
                )}
                onClick={() => handleCategoryClick(cat.name)}
              >
                <View className={styles.categoryInfo}>
                  <Text className={styles.categoryName}>{cat.name}</Text>
                  <Text className={styles.categoryCount}>{cat.count} 次维修</Text>
                </View>
                <View className={styles.categoryBar}>
                  <View 
                    className={styles.categoryBarFill}
                    style={{ width: `${(cat.count / maxCategoryCount) * 100}%` }}
                  />
                </View>
                <Text className={styles.categoryCost}>¥{cat.cost}</Text>
              </View>
            ))}
          </View>
        ) : (
          <View className={styles.emptyTip}>
            <Text>暂无数据</Text>
          </View>
        )}
        {selectedCategory && (
          <View className={styles.categoryTip}>
            <Text className={styles.categoryTipText}>
              已筛选「{selectedCategory}」类别的工单，点击类别可取消筛选
            </Text>
          </View>
        )}
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>本月数据概览</Text>
        <View className={styles.dataList}>
          <View className={styles.dataItem}>
            <Text className={styles.dataLabel}>本月接单数</Text>
            <Text className={styles.dataValue}>{monthStats.assignedCount} 单</Text>
          </View>
          <View className={styles.dataItem}>
            <Text className={styles.dataLabel}>本月完工数</Text>
            <Text className={styles.dataValue}>{monthStats.completedCount} 单</Text>
          </View>
          <View className={styles.dataItem}>
            <Text className={styles.dataLabel}>本月已关闭</Text>
            <Text className={styles.dataValue}>{monthStats.closedCount} 单</Text>
          </View>
          <View className={styles.dataItem}>
            <Text className={styles.dataLabel}>一次修复</Text>
            <Text className={styles.dataValue}>{monthStats.firstTimeFixCount} 单</Text>
          </View>
          <View className={styles.dataItem}>
            <Text className={styles.dataLabel}>返修工单</Text>
            <Text className={styles.dataValue}>{monthStats.repairCount} 单</Text>
          </View>
          <View className={styles.dataItem}>
            <Text className={styles.dataLabel}>平均处理时长</Text>
            <Text className={styles.dataValue}>{monthStats.avgRepairTime || '-'} 小时</Text>
          </View>
          <View className={styles.dataItem}>
            <Text className={styles.dataLabel}>平均确认耗时</Text>
            <Text className={styles.dataValue}>{monthStats.avgConfirmTime || '-'} 小时</Text>
          </View>
          <View className={styles.dataItem}>
            <Text className={styles.dataLabel}>待派单</Text>
            <Text className={styles.dataValue}>{monthStats.pendingCount} 单</Text>
          </View>
          <View className={styles.dataItem}>
            <Text className={styles.dataLabel}>处理中</Text>
            <Text className={styles.dataValue}>{monthStats.processingCount} 单</Text>
          </View>
        </View>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>按紧急程度统计（本月完工）</Text>
        <View className={styles.urgencyStats}>
          {(['high', 'medium', 'low'] as const).map(level => (
            <View key={level} className={styles.urgencyItem}>
              <View 
                className={styles.urgencyDot}
                style={{ background: urgencyLabels[level].color }}
              ></View>
              <Text className={styles.urgencyLabel}>{urgencyLabels[level].label}</Text>
              <Text className={styles.urgencyValue}>{urgencyStats[level]} 单</Text>
            </View>
          ))}
        </View>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>我的工单筛选</Text>
        
        <View className={styles.filterSection}>
          <Text className={styles.filterLabel}>紧急程度</Text>
          <View className={styles.filterTags}>
            {urgencyOptions.map(opt => (
              <View
                key={opt.key}
                className={classnames(
                  styles.filterTag,
                  filterUrgency === opt.key && styles.filterTagActive
                )}
                onClick={() => setFilterUrgency(opt.key)}
              >
                <Text>{opt.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <View className={styles.filterSection}>
          <Text className={styles.filterLabel}>工单状态</Text>
          <View className={styles.filterTags}>
            {statusOptions.map(opt => (
              <View
                key={opt.key}
                className={classnames(
                  styles.filterTag,
                  filterStatus === opt.key && styles.filterTagActive
                )}
                onClick={() => setFilterStatus(opt.key)}
              >
                <Text>{opt.label}</Text>
              </View>
            ))}
          </View>
        </View>

        <View className={styles.filterResult}>
          <Text className={styles.filterResultText}>
            共 {filteredOrders.length} 条工单
            {selectedCategory && ` · ${selectedCategory}`}
          </Text>
        </View>

        {filteredOrders.length > 0 ? (
          <View className={styles.orderList}>
            {filteredOrders.map(order => (
              <View
                key={order.id}
                className={styles.orderItem}
                onClick={() => handleOrderClick(order)}
              >
                <View className={styles.orderItemHeader}>
                  <Text className={styles.orderItemNo}>{order.orderNo}</Text>
                  <StatusTag type="status" value={order.status} />
                </View>
                <Text className={styles.orderItemAsset}>{order.assetName}</Text>
                <Text className={styles.orderItemFault}>{order.faultDescription}</Text>
                <View className={styles.orderItemFooter}>
                  <StatusTag type="urgency" value={order.urgency} />
                  <Text className={styles.orderItemTime}>{order.reportTime}</Text>
                </View>
              </View>
            ))}
          </View>
        ) : (
          <View className={styles.emptyTip}>
            <Text>暂无符合条件的工单</Text>
          </View>
        )}
      </View>
    </ScrollView>
  )
}

export default StatisticsPage
