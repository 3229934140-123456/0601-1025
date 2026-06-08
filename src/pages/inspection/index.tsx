import React, { useState } from 'react'
import { View, Text, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import { inspectionTasks } from '@/data/inspections'
import type { InspectionTask } from '@/types'

const InspectionPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('all')

  const tabs = [
    { key: 'all', label: '全部', count: inspectionTasks.length },
    { key: 'pending', label: '待执行', count: inspectionTasks.filter(t => t.status === 'pending').length },
    { key: 'processing', label: '进行中', count: inspectionTasks.filter(t => t.status === 'processing').length },
    { key: 'completed', label: '已完成', count: inspectionTasks.filter(t => t.status === 'completed').length }
  ]

  const getFilteredTasks = (): InspectionTask[] => {
    if (activeTab === 'all') return inspectionTasks
    return inspectionTasks.filter(t => t.status === activeTab)
  }

  const handleTaskClick = (task: InspectionTask) => {
    if (task.status === 'pending') {
      Taro.showModal({
        title: '开始巡检',
        content: `确定开始执行「${task.title}」巡检任务？`,
        success: (res) => {
          if (res.confirm) {
            Taro.showToast({ title: '已开始巡检', icon: 'success' })
          }
        }
      })
    } else if (task.status === 'processing') {
      Taro.showToast({ title: '进入巡检详情', icon: 'none' })
    } else {
      Taro.showToast({ title: '查看巡检记录', icon: 'none' })
    }
  }

  const getStatusConfig = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      pending: { label: '待执行', className: 'statusPending' },
      processing: { label: '进行中', className: 'statusProcessing' },
      completed: { label: '已完成', className: 'statusCompleted' }
    }
    return map[status] || map.pending
  }

  const filteredTasks = getFilteredTasks()

  return (
    <ScrollView
      scrollY
      className={styles.page}
      showScrollbar={false}
      enableBackToTop
    >
      <View className={styles.tabs}>
        {tabs.map(tab => (
          <View
            key={tab.key}
            className={classnames(styles.tabItem, activeTab === tab.key && styles.tabActive)}
            onClick={() => setActiveTab(tab.key)}
          >
            <Text className={styles.tabText}>{tab.label}</Text>
            <Text className={styles.tabCount}>{tab.count}</Text>
          </View>
        ))}
      </View>

      <View className={styles.listContent}>
        {filteredTasks.length > 0 ? (
          filteredTasks.map(task => {
            const statusConfig = getStatusConfig(task.status)
            const progress = task.totalPoints > 0 
              ? (task.completedPoints / task.totalPoints) * 100 
              : 0

            return (
              <View
                key={task.id}
                className={styles.taskCard}
                onClick={() => handleTaskClick(task)}
              >
                <View className={styles.taskHeader}>
                  <Text className={styles.taskNo}>{task.taskNo}</Text>
                  <View className={classnames(styles.statusTag, styles[statusConfig.className])}>
                    <Text>{statusConfig.label}</Text>
                  </View>
                </View>

                <Text className={styles.taskTitle}>{task.title}</Text>

                <View className={styles.taskInfo}>
                  <View className={styles.infoRow}>
                    <Text className={styles.infoIcon}>📍</Text>
                    <Text>{task.route}</Text>
                  </View>
                  <View className={styles.infoRow}>
                    <Text className={styles.infoIcon}>👤</Text>
                    <Text>负责人：{task.inspector}</Text>
                  </View>
                  <View className={styles.infoRow}>
                    <Text className={styles.infoIcon}>📅</Text>
                    <Text>计划时间：{task.planTime}</Text>
                  </View>
                </View>

                <View className={styles.progressBar}>
                  <View
                    className={styles.progressFill}
                    style={{ width: `${progress}%` }}
                  ></View>
                </View>
                <Text className={styles.progressText}>
                  已完成 {task.completedPoints}/{task.totalPoints} 个检查点
                </Text>
              </View>
            )
          })
        ) : (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>🔍</Text>
            <Text className={styles.emptyText}>暂无巡检任务</Text>
          </View>
        )}
      </View>
    </ScrollView>
  )
}

export default InspectionPage
