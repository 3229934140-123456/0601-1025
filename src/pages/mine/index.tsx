import React, { useMemo } from 'react'
import { View, Text, Image } from '@tarojs/components'
import Taro from '@tarojs/taro'
import styles from './index.module.scss'
import { useAppStore } from '@/store/useAppStore'

const MinePage: React.FC = () => {
  const { userInfo, favoriteKnowledgeIds, getStatistics, getOverdueOrders } = useAppStore()
  
  const statistics = useMemo(() => getStatistics(), [getStatistics])
  const overdueOrders = useMemo(() => getOverdueOrders(), [getOverdueOrders])

  const menuGroups = [
    {
      title: '常用功能',
      items: [
        { key: 'history', icon: '📋', text: '历史维修记录', badge: null, path: '/pages/history-orders/index' },
        { key: 'favorite', icon: '⭐', text: '我的收藏', badge: favoriteKnowledgeIds.length || null },
        { key: 'overtime', icon: '⏰', text: '超时提醒', badge: overdueOrders.length || null, path: '/pages/overdue-orders/index' },
        { key: 'knowledge', icon: '📚', text: '知识库', badge: null, path: '/pages/knowledge/index' }
      ]
    },
    {
      title: '数据统计',
      items: [
        { key: 'stats', icon: '📊', text: '个人工作量统计', badge: null, path: '/pages/statistics/index' },
        { key: 'spareparts', icon: '⚙️', text: '备件申领记录', badge: null, path: '/pages/spareparts/index' }
      ]
    },
    {
      title: '设置',
      items: [
        { key: 'profile', icon: '👤', text: '个人信息', badge: null },
        { key: 'notify', icon: '🔔', text: '消息通知设置', badge: null },
        { key: 'about', icon: 'ℹ️', text: '关于我们', badge: null }
      ]
    }
  ]

  const handleMenuClick = (item: any) => {
    if (item.path) {
      Taro.navigateTo({ url: item.path })
    } else {
      Taro.showToast({ title: item.text, icon: 'none' })
    }
  }

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <View className={styles.avatar}>
          <Image
            className={styles.avatarImg}
            src={userInfo.avatar}
            mode="aspectFill"
          />
        </View>
        <View className={styles.userInfo}>
          <Text className={styles.userName}>{userInfo.name}</Text>
          <Text className={styles.userDept}>{userInfo.dept}</Text>
          <View className={styles.userRole}>
            <Text>{userInfo.role}</Text>
          </View>
        </View>
      </View>

      <View className={styles.statsCard}>
        <View className={styles.statItem}>
          <Text className={styles.statValue}>{statistics.monthOrders}</Text>
          <Text className={styles.statLabel}>本月工单</Text>
        </View>
        <View className={styles.statItem}>
          <Text className={styles.statValue}>{statistics.completedOrders}</Text>
          <Text className={styles.statLabel}>已完成</Text>
        </View>
        <View className={styles.statItem}>
          <Text className={styles.statValue}>{statistics.avgRepairTime}h</Text>
          <Text className={styles.statLabel}>平均时长</Text>
        </View>
        <View className={styles.statItem}>
          <Text className={styles.statValue}>{overdueOrders.length}</Text>
          <Text className={styles.statLabel}>超时</Text>
        </View>
      </View>

      {menuGroups.map((group, gIdx) => (
        <View key={gIdx} className={styles.section}>
          <Text className={styles.sectionTitle}>{group.title}</Text>
          {group.items.map((item, idx) => (
            <View
              key={idx}
              className={styles.menuItem}
              onClick={() => handleMenuClick(item)}
            >
              <Text className={styles.menuIcon}>{item.icon}</Text>
              <Text className={styles.menuText}>{item.text}</Text>
              {item.badge && (
                <View className={styles.menuBadge}>
                  <Text>{item.badge}</Text>
                </View>
              )}
              <Text className={styles.menuArrow}>›</Text>
            </View>
          ))}
        </View>
      ))}
    </View>
  )
}

export default MinePage
