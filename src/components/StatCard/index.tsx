import React from 'react'
import { View, Text } from '@tarojs/components'
import styles from './index.module.scss'

interface StatCardProps {
  title: string
  value: number | string
  unit?: string
  color?: string
  onClick?: () => void
}

const StatCard: React.FC<StatCardProps> = ({ title, value, unit, color = '#165DFF', onClick }) => {
  return (
    <View className={styles.card} onClick={onClick}>
      <View className={styles.title}>
        <Text>{title}</Text>
      </View>
      <View className={styles.valueWrap}>
        <Text className={styles.value} style={{ color }}>{value}</Text>
        {unit && <Text className={styles.unit}>{unit}</Text>}
      </View>
    </View>
  )
}

export default StatCard
