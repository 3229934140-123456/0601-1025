import React, { useState, useMemo } from 'react'
import { View, Text, Input, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import { knowledgeCategories } from '@/data/knowledge'
import { useAppStore } from '@/store/useAppStore'
import type { KnowledgeItem } from '@/types'

const KnowledgePage: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('all')
  const [searchText, setSearchText] = useState('')
  const { knowledgeItems, toggleFavorite, isFavorite } = useAppStore()

  const filteredItems = useMemo(() => {
    let items = [...knowledgeItems]
    
    if (activeCategory !== 'all') {
      items = items.filter(i => i.category === activeCategory)
    }
    
    if (searchText.trim()) {
      const keyword = searchText.trim().toLowerCase()
      items = items.filter(i => 
        i.title.toLowerCase().includes(keyword) ||
        i.content.toLowerCase().includes(keyword) ||
        i.faultType.toLowerCase().includes(keyword)
      )
    }
    
    return items
  }, [knowledgeItems, activeCategory, searchText])

  const handleItemClick = (item: KnowledgeItem) => {
    Taro.navigateTo({
      url: `/pages/knowledge-detail/index?id=${item.id}`
    })
  }

  const handleFavorite = (e: any, item: KnowledgeItem) => {
    e.stopPropagation()
    toggleFavorite(item.id)
    Taro.showToast({
      title: isFavorite(item.id) ? '已取消收藏' : '收藏成功',
      icon: 'none'
    })
  }

  const filteredItems = getFilteredItems()

  return (
    <View className={styles.page}>
      <View className={styles.searchBar}>
        <View className={styles.searchInput}>
          <Text className={styles.searchIcon}>🔍</Text>
          <Input
            className={styles.inputBox}
            placeholder="搜索维修方案、故障类型"
            value={searchText}
            onInput={(e) => setSearchText(e.detail.value)}
            confirmType="search"
          />
        </View>
      </View>

      <ScrollView scrollX className={styles.categoryTabs} showScrollbar={false}>
        {knowledgeCategories.map(cat => (
          <View
            key={cat.key}
            className={classnames(
              styles.categoryTab,
              activeCategory === cat.key && styles.categoryTabActive
            )}
            onClick={() => setActiveCategory(cat.key)}
          >
            <Text>{cat.name}</Text>
          </View>
        ))}
      </ScrollView>

      <ScrollView scrollY className={styles.listContent} showScrollbar={false}>
        {filteredItems.length > 0 ? (
          filteredItems.map(item => {
            const favorited = isFavorite(item.id)
            
            return (
              <View
                key={item.id}
                className={styles.knowledgeCard}
                onClick={() => handleItemClick(item)}
              >
                <View className={styles.cardHeader}>
                  <View className={styles.categoryTag}>
                    <Text>{item.category}</Text>
                  </View>
                  <Text
                    className={styles.favoriteBtn}
                    onClick={(e) => handleFavorite(e, item)}
                  >
                    {favorited ? '⭐' : '☆'}
                  </Text>
                </View>

                <Text className={styles.title}>{item.title}</Text>
                <Text className={styles.desc}>{item.content}</Text>

                <View className={styles.cardFooter}>
                  <View className={styles.author}>
                    <Text className={styles.authorIcon}>👤</Text>
                    <Text>{item.author}</Text>
                  </View>
                  <View className={styles.stats}>
                    <View className={styles.statItem}>
                      <Text>👁️</Text>
                      <Text>{item.viewCount}</Text>
                    </View>
                    <View className={styles.statItem}>
                      <Text>⭐</Text>
                      <Text>{item.favoriteCount}</Text>
                    </View>
                  </View>
                </View>
              </View>
            )
          })
        ) : (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>📚</Text>
            <Text className={styles.emptyText}>暂无相关内容</Text>
          </View>
        )}
      </ScrollView>
    </View>
  )
}

export default KnowledgePage
