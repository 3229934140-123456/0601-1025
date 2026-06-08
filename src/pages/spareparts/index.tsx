import React, { useState } from 'react'
import { View, Text, Image, Input, ScrollView } from '@tarojs/components'
import Taro from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import { spareParts, sparePartCategories } from '@/data/spareParts'
import type { SparePart } from '@/types'

const SparePartsPage: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('all')
  const [searchText, setSearchText] = useState('')

  const getFilteredParts = (): SparePart[] => {
    let parts = spareParts
    
    if (activeCategory !== 'all') {
      parts = parts.filter(p => p.category === activeCategory)
    }
    
    if (searchText.trim()) {
      const keyword = searchText.trim().toLowerCase()
      parts = parts.filter(p => 
        p.name.toLowerCase().includes(keyword) ||
        p.code.toLowerCase().includes(keyword) ||
        p.specification.toLowerCase().includes(keyword)
      )
    }
    
    return parts
  }

  const handlePartClick = (part: SparePart) => {
    Taro.showActionSheet({
      itemList: ['申领备件', '查看详情'],
      success: (res) => {
        if (res.tapIndex === 0) {
          Taro.showModal({
            title: '申领备件',
            content: `确定申领 ${part.name}（${part.specification}）？`,
            success: (modalRes) => {
              if (modalRes.confirm) {
                Taro.showToast({ title: '申领成功', icon: 'success' })
              }
            }
          })
        } else {
          Taro.showToast({ title: '查看详情', icon: 'none' })
        }
      }
    })
  }

  const filteredParts = getFilteredParts()

  return (
    <View className={styles.page}>
      <View className={styles.searchBar}>
        <View className={styles.searchInput}>
          <Text className={styles.searchIcon}>🔍</Text>
          <Input
            className={styles.inputBox}
            placeholder="搜索备件名称/编码"
            value={searchText}
            onInput={(e) => setSearchText(e.detail.value)}
            confirmType="search"
          />
        </View>
      </View>

      <ScrollView scrollX className={styles.categoryTabs} showScrollbar={false}>
        {sparePartCategories.map(cat => (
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
        {filteredParts.length > 0 ? (
          filteredParts.map(part => {
            const isLowStock = part.stock <= part.minStock
            
            return (
              <View
                key={part.id}
                className={styles.partCard}
                onClick={() => handlePartClick(part)}
              >
                <View className={styles.partImage}>
                  <Image
                    className={styles.image}
                    src={part.imageUrl}
                    mode="aspectFill"
                  />
                </View>
                <View className={styles.partInfo}>
                  <View>
                    <Text className={styles.partName}>{part.name}</Text>
                    <Text className={styles.partSpec}>{part.specification} · {part.code}</Text>
                  </View>
                  <View className={styles.partBottom}>
                    <Text className={classnames(
                      styles.stockInfo,
                      isLowStock ? styles.stockLow : styles.stockNormal
                    )}>
                      库存 {part.stock} {part.unit}
                    </Text>
                    <Text className={styles.partPrice}>¥{part.price.toFixed(2)}</Text>
                  </View>
                </View>
              </View>
            )
          })
        ) : (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>⚙️</Text>
            <Text className={styles.emptyText}>暂无备件</Text>
          </View>
        )}
      </ScrollView>
    </View>
  )
}

export default SparePartsPage
