import React from 'react'
import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import type { FunctionItem } from '@/types'

interface FunctionGridProps {
  items: FunctionItem[]
  columns?: number
}

const iconMap: Record<string, string> = {
  scan: '📷',
  repair: '🔧',
  order: '📋',
  inspection: '🔍',
  spareparts: '⚙️',
  knowledge: '📚',
  stats: '📊',
  notice: '🔔',
  asset: '🏭',
  record: '📝',
  transfer: '↩️',
  evaluate: '⭐'
}

const tabBarPages = [
  '/pages/home/index',
  '/pages/repair/index',
  '/pages/workorder/index',
  '/pages/inspection/index',
  '/pages/mine/index'
]

const FunctionGrid: React.FC<FunctionGridProps> = ({ items, columns = 4 }) => {
  const handleClick = (item: FunctionItem) => {
    if (item.pagePath) {
      if (tabBarPages.includes(item.pagePath)) {
        Taro.switchTab({ url: item.pagePath })
      } else {
        Taro.navigateTo({ url: item.pagePath })
      }
    } else {
      Taro.showToast({ title: item.name, icon: 'none' })
    }
  }

  return (
    <View className={classnames(styles.grid, styles[`cols${columns}`])}>
      {items.map(item => (
        <View
          key={item.key}
          className={styles.item}
          onClick={() => handleClick(item)}
        >
          <View
            className={styles.icon}
            style={{ background: item.color + '15' }}
          >
            <Text className={styles.iconText} style={{ color: item.color }}>
              {iconMap[item.icon] || '⚡'}
            </Text>
          </View>
          <Text className={styles.name}>{item.name}</Text>
        </View>
      ))}
    </View>
  )
}

export default FunctionGrid
