import React, { useState, useEffect, useMemo } from 'react'
import { View, Text, Button } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import styles from './index.module.scss'
import { useAppStore } from '@/store/useAppStore'
import type { KnowledgeItem } from '@/types'

const KnowledgeDetailPage: React.FC = () => {
  const router = useRouter()
  const { knowledgeItems, toggleFavorite, isFavorite, currentWorkOrderId, workOrders, updateWorkOrder } = useAppStore()

  const item = useMemo(() => {
    const id = router.params.id
    if (!id) return null
    return knowledgeItems.find(i => i.id === id) || null
  }, [router.params.id, knowledgeItems])

  useEffect(() => {
    if (item) {
    }
  }, [item])

  if (!item) {
    return (
      <View className={styles.page}>
        <View style={{ textAlign: 'center', padding: '100rpx 0' }}>
          <Text style={{ color: '#86909C' }}>加载中...</Text>
        </View>
      </View>
    )
  }

  const favorited = isFavorite(item.id)

  const handleFavorite = () => {
    toggleFavorite(item.id)
    Taro.showToast({
      title: isFavorite(item.id) ? '已取消收藏' : '收藏成功',
      icon: 'none'
    })
  }

  const handleUse = () => {
    Taro.showModal({
      title: '应用方案',
      content: '确定将此方案应用到当前工单？',
      success: (res) => {
        if (res.confirm) {
          Taro.showToast({ title: '已应用方案', icon: 'success' })
        }
      }
    })
  }

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <Text className={styles.title}>{item.title}</Text>
        <View className={styles.meta}>
          <View className={styles.categoryTag}>
            <Text>{item.category}</Text>
          </View>
          <View className={styles.metaItem}>
            <Text>🏷️</Text>
            <Text>{item.faultType}</Text>
          </View>
          <View className={styles.metaItem}>
            <Text>👤</Text>
            <Text>{item.author}</Text>
          </View>
          <View className={styles.metaItem}>
            <Text>📅</Text>
            <Text>{item.createTime}</Text>
          </View>
        </View>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>
          <Text className={styles.titleIcon}>📝</Text>
          方案概述
        </Text>
        <Text className={styles.content}>{item.content}</Text>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>
          <Text className={styles.titleIcon}>📋</Text>
          维修步骤
        </Text>
        <View className={styles.steps}>
          {item.steps.map((step, idx) => (
            <View key={idx} className={styles.stepItem}>
              <View className={styles.stepIndex}>
                <Text>{idx + 1}</Text>
              </View>
              <View className={styles.stepContent}>
                <Text className={styles.stepText}>{step}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View className={styles.section}>
        <Text className={styles.sectionTitle}>
          <Text className={styles.titleIcon}>📊</Text>
          相关数据
        </Text>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>浏览次数</Text>
          <Text className={styles.infoValue}>{item.viewCount} 次</Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>收藏次数</Text>
          <Text className={styles.infoValue}>{item.favoriteCount} 次</Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>发布时间</Text>
          <Text className={styles.infoValue}>{item.createTime}</Text>
        </View>
      </View>

      <View className={styles.bottomBar}>
        <View className={styles.favoriteBtn} onClick={handleFavorite}>
          <Text className={styles.favoriteIcon}>{favorited ? '⭐' : '☆'}</Text>
          <Text className={styles.favoriteText}>{favorited ? '已收藏' : '收藏'}</Text>
        </View>
        <Button className={styles.btnPrimary} onClick={handleUse}>
          应用此方案
        </Button>
      </View>
    </View>
  )
}

export default KnowledgeDetailPage
