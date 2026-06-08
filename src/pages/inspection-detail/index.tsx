import React, { useState, useEffect, useMemo } from 'react'
import { View, Text, ScrollView, Button, Input, Textarea } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import { useAppStore } from '@/store/useAppStore'
import type { InspectionTask, InspectionPoint } from '@/types'

const InspectionDetailPage: React.FC = () => {
  const router = useRouter()
  const taskId = router.params.id || ''
  
  const {
    inspectionTasks,
    inspectionPoints,
    updateInspectionPoint,
    completeInspection,
    convertInspectionToOrder,
    getWorkOrderById
  } = useAppStore()

  const [task, setTask] = useState<InspectionTask | null>(null)
  const [points, setPoints] = useState<InspectionPoint[]>([])
  const [showConvertModal, setShowConvertModal] = useState(false)
  const [selectedPoint, setSelectedPoint] = useState<InspectionPoint | null>(null)
  const [abnormalRemark, setAbnormalRemark] = useState('')

  useEffect(() => {
    const foundTask = inspectionTasks.find(t => t.id === taskId)
    if (foundTask) {
      setTask(foundTask)
    }
    
    const taskPoints = inspectionPoints[taskId] || []
    setPoints(taskPoints)
  }, [taskId, inspectionTasks, inspectionPoints])

  const progress = useMemo(() => {
    if (!task || task.totalPoints === 0) return 0
    return Math.round((task.completedPoints / task.totalPoints) * 100)
  }, [task])

  const handleMarkNormal = (point: InspectionPoint) => {
    updateInspectionPoint(taskId, point.id, 'normal', '')
    Taro.showToast({ title: '已标记正常', icon: 'success' })
  }

  const handleMarkAbnormal = (point: InspectionPoint) => {
    setSelectedPoint(point)
    setAbnormalRemark(point.remark || '')
    setShowConvertModal(true)
  }

  const handleConfirmAbnormal = () => {
    if (!selectedPoint) return
    
    if (!abnormalRemark.trim()) {
      Taro.showToast({ title: '请填写异常说明', icon: 'none' })
      return
    }

    updateInspectionPoint(taskId, selectedPoint.id, 'abnormal', abnormalRemark.trim())
    setShowConvertModal(false)
    setSelectedPoint(null)
    setAbnormalRemark('')
    Taro.showToast({ title: '已记录异常', icon: 'success' })
  }

  const handleConvertToOrder = () => {
    if (!selectedPoint) return

    if (!abnormalRemark.trim()) {
      Taro.showToast({ title: '请填写异常说明', icon: 'none' })
      return
    }

    Taro.showModal({
      title: '转维修工单',
      content: `确定将「${selectedPoint.name}」的异常转为维修工单？`,
      success: (res) => {
        if (res.confirm) {
          updateInspectionPoint(taskId, selectedPoint.id, 'abnormal', abnormalRemark.trim())
          const newOrder = convertInspectionToOrder(taskId, selectedPoint.id)
          if (newOrder) {
            Taro.showToast({ title: '已生成工单', icon: 'success' })
            setShowConvertModal(false)
            setSelectedPoint(null)
            setAbnormalRemark('')
            setTimeout(() => {
              Taro.navigateTo({ url: `/pages/workorder-detail/index?id=${newOrder.id}` })
            }, 1000)
          }
        }
      }
    })
  }

  const handleCompleteTask = () => {
    const allChecked = points.every(p => p.status !== 'pending')
    
    if (!allChecked) {
      Taro.showModal({
        title: '提示',
        content: '还有未检查的点位，确定要完成巡检吗？',
        success: (res) => {
          if (res.confirm) {
            completeInspection(taskId)
            Taro.showToast({ title: '巡检完成', icon: 'success' })
          }
        }
      })
    } else {
      completeInspection(taskId)
      Taro.showToast({ title: '巡检完成', icon: 'success' })
    }
  }

  const getPointStatusConfig = (status: string) => {
    const map: Record<string, { label: string; className: string; icon: string }> = {
      pending: { label: '待检查', className: 'pointPending', icon: '○' },
      normal: { label: '正常', className: 'pointNormal', icon: '✓' },
      abnormal: { label: '异常', className: 'pointAbnormal', icon: '!' }
    }
    return map[status] || map.pending
  }

  if (!task) {
    return (
      <View className={styles.page}>
        <View style={{ textAlign: 'center', padding: '100rpx 0' }}>
          <Text style={{ color: '#86909C' }}>加载中...</Text>
        </View>
      </View>
    )
  }

  const isCompleted = task.status === 'completed'

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <View className={styles.headerTop}>
          <Text className={styles.taskNo}>{task.taskNo}</Text>
          <View className={classnames(
            styles.statusTag,
            task.status === 'pending' && styles.statusPending,
            task.status === 'processing' && styles.statusProcessing,
            task.status === 'completed' && styles.statusCompleted
          )}>
            <Text>{task.status === 'pending' ? '待执行' : task.status === 'processing' ? '进行中' : '已完成'}</Text>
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
        <View className={styles.progressSection}>
          <View className={styles.progressBar}>
            <View
              className={styles.progressFill}
              style={{ width: `${progress}%` }}
            ></View>
          </View>
          <Text className={styles.progressText}>
            进度 {task.completedPoints}/{task.totalPoints}（{progress}%）
          </Text>
        </View>
      </View>

      <ScrollView scrollY className={styles.pointsList} showScrollbar={false}>
        {points.length > 0 ? (
          points.map((point, index) => {
            const statusConfig = getPointStatusConfig(point.status)
            
            return (
              <View key={point.id} className={styles.pointCard}>
                <View className={styles.pointHeader}>
                  <View className={styles.pointIndex}>
                    <Text>{index + 1}</Text>
                  </View>
                  <View className={styles.pointInfo}>
                    <Text className={styles.pointName}>{point.name}</Text>
                    <Text className={styles.pointLocation}>{point.location}</Text>
                  </View>
                  <View className={classnames(styles.pointStatus, styles[statusConfig.className])}>
                    <Text className={styles.pointStatusIcon}>{statusConfig.icon}</Text>
                    <Text className={styles.pointStatusText}>{statusConfig.label}</Text>
                  </View>
                </View>

                <View className={styles.pointStandard}>
                  <Text className={styles.standardLabel}>检查标准：</Text>
                  <Text className={styles.standardText}>{point.standard}</Text>
                </View>

                {point.remark && (
                  <View className={styles.pointRemark}>
                    <Text className={styles.remarkLabel}>备注：</Text>
                    <Text className={styles.remarkText}>{point.remark}</Text>
                  </View>
                )}

                {!isCompleted && point.status === 'pending' && (
                  <View className={styles.pointActions}>
                    <Button 
                      className={classnames(styles.actionBtn, styles.actionNormal)} 
                      onClick={() => handleMarkNormal(point)}
                    >
                      正常
                    </Button>
                    <Button 
                      className={classnames(styles.actionBtn, styles.actionAbnormal)} 
                      onClick={() => handleMarkAbnormal(point)}
                    >
                      异常
                    </Button>
                  </View>
                )}

                {!isCompleted && point.status !== 'pending' && (
                  <View className={styles.pointActions}>
                    <Button 
                      className={classnames(styles.actionBtn, styles.actionNormal)} 
                      onClick={() => handleMarkNormal(point)}
                    >
                      标记正常
                    </Button>
                    <Button 
                      className={classnames(styles.actionBtn, styles.actionAbnormal)} 
                      onClick={() => handleMarkAbnormal(point)}
                    >
                      重新记录
                    </Button>
                  </View>
                )}
              </View>
            )
          })
        ) : (
          <View className={styles.emptyState}>
            <Text className={styles.emptyIcon}>🔍</Text>
            <Text className={styles.emptyText}>暂无检查点</Text>
          </View>
        )}
      </ScrollView>

      {!isCompleted && (
        <View className={styles.bottomBar}>
          <Button className={styles.completeBtn} onClick={handleCompleteTask}>
            完成巡检
          </Button>
        </View>
      )}

      {showConvertModal && selectedPoint && (
        <View className={styles.modalMask} onClick={() => setShowConvertModal(false)}>
          <View className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <Text className={styles.modalTitle}>记录异常</Text>
            
            <View className={styles.modalPointInfo}>
              <Text className={styles.modalPointName}>{selectedPoint.name}</Text>
              <Text className={styles.modalPointLocation}>{selectedPoint.location}</Text>
            </View>

            <Text className={styles.modalLabel}>异常说明</Text>
            <Textarea
              className={styles.modalTextarea}
              placeholder="请描述异常情况..."
              value={abnormalRemark}
              onInput={(e) => setAbnormalRemark(e.detail.value)}
              maxlength={500}
            />

            <View className={styles.modalActions}>
              <Button className={classnames(styles.modalBtn, styles.modalBtnCancel)} onClick={() => setShowConvertModal(false)}>
                取消
              </Button>
              <Button className={classnames(styles.modalBtn, styles.modalBtnSecondary)} onClick={handleConfirmAbnormal}>
                仅记录异常
              </Button>
              <Button className={classnames(styles.modalBtn, styles.modalBtnPrimary)} onClick={handleConvertToOrder}>
                转维修工单
              </Button>
            </View>
          </View>
        </View>
      )}
    </View>
  )
}

export default InspectionDetailPage
