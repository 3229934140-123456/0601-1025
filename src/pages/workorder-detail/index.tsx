import React, { useState, useEffect } from 'react'
import { View, Text, Image, Button } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import StatusTag from '@/components/StatusTag'
import { getWorkOrderById } from '@/data/workOrders'
import type { WorkOrder } from '@/types'

const WorkOrderDetailPage: React.FC = () => {
  const router = useRouter()
  const [order, setOrder] = useState<WorkOrder | null>(null)

  useEffect(() => {
    const id = router.params.id
    if (id) {
      const data = getWorkOrderById(id)
      if (data) {
        setOrder(data)
      }
    }
  }, [router.params.id])

  if (!order) {
    return (
      <View className={styles.page}>
        <View style={{ textAlign: 'center', padding: '100rpx 0' }}>
          <Text style={{ color: '#86909C' }}>加载中...</Text>
        </View>
      </View>
    )
  }

  const handleAction = (action: string) => {
    let title = ''
    switch (action) {
      case 'arrive':
        title = '确认到场'
        break
      case 'complete':
        title = '确认完工'
        break
      case 'transfer':
        title = '转派工单'
        break
      case 'spareparts':
        Taro.navigateTo({ url: '/pages/spareparts/index' })
        return
      default:
        title = action
    }

    Taro.showModal({
      title,
      content: '确定要执行此操作吗？',
      success: (res) => {
        if (res.confirm) {
          Taro.showToast({ title: '操作成功', icon: 'success' })
        }
      }
    })
  }

  const renderActionButtons = () => {
    const status = order.status
    
    if (status === 'pending') {
      return (
        <View className={styles.bottomBar}>
          <Button className={classnames(styles.btn, styles.btnOutline)} onClick={() => handleAction('transfer')}>
            转派
          </Button>
          <Button className={classnames(styles.btn, styles.btnPrimary)} onClick={() => handleAction('assign')}>
            接单
          </Button>
        </View>
      )
    }
    
    if (status === 'assigned') {
      return (
        <View className={styles.bottomBar}>
          <Button className={classnames(styles.btn, styles.btnOutline)} onClick={() => handleAction('transfer')}>
            转派
          </Button>
          <Button className={classnames(styles.btn, styles.btnPrimary)} onClick={() => handleAction('arrive')}>
            登记到场
          </Button>
        </View>
      )
    }
    
    if (status === 'processing') {
      return (
        <View className={styles.bottomBar}>
          <Button className={classnames(styles.btn, styles.btnSecondary)} onClick={() => handleAction('spareparts')}>
            领取备件
          </Button>
          <Button className={classnames(styles.btn, styles.btnPrimary)} onClick={() => handleAction('complete')}>
            完工登记
          </Button>
        </View>
      )
    }
    
    if (status === 'completed' && !order.rating) {
      return (
        <View className={styles.bottomBar}>
          <Button className={classnames(styles.btn, styles.btnPrimary)} onClick={() => handleAction('evaluate')}>
            用户评价
          </Button>
        </View>
      )
    }
    
    return null
  }

  const statusText = {
    pending: '待派单',
    assigned: '待处理',
    processing: '处理中',
    completed: '已完成',
    closed: '已关闭'
  }

  return (
    <View className={styles.page}>
      <View className={styles.header}>
        <Text className={styles.orderNo}>{order.orderNo}</Text>
        <Text className={styles.orderTitle}>{order.assetName}</Text>
        <View className={styles.tags}>
          <View className={styles.tag}>
            <StatusTag type="urgency" value={order.urgency} />
          </View>
          <View className={styles.tag}>
            <StatusTag type="status" value={order.status} />
          </View>
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionTitle}>
          <Text className={styles.titleIcon}>🏭</Text>
          <Text>设备信息</Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>设备编码</Text>
          <Text className={styles.infoValue}>{order.assetCode}</Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>设备名称</Text>
          <Text className={styles.infoValue}>{order.assetName}</Text>
        </View>
      </View>

      <View className={styles.section}>
        <View className={styles.sectionTitle}>
          <Text className={styles.titleIcon}>📝</Text>
          <Text>故障描述</Text>
        </View>
        <View className={styles.descriptionBox}>
          <Text className={styles.descriptionText}>{order.faultDescription}</Text>
        </View>
        {order.images && order.images.length > 0 && (
          <View className={styles.imageList}>
            {order.images.map((img, idx) => (
              <View key={idx} className={styles.imageItem}>
                <Image className={styles.image} src={img} mode="aspectFill" />
              </View>
            ))}
          </View>
        )}
      </View>

      <View className={styles.section}>
        <View className={styles.sectionTitle}>
          <Text className={styles.titleIcon}>👤</Text>
          <Text>报修信息</Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>报修人</Text>
          <Text className={styles.infoValue}>{order.reporter}</Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>所属部门</Text>
          <Text className={styles.infoValue}>{order.reporterDept}</Text>
        </View>
        <View className={styles.infoRow}>
          <Text className={styles.infoLabel}>报修时间</Text>
          <Text className={styles.infoValue}>{order.reportTime}</Text>
        </View>
        {order.assignee && (
          <View className={styles.infoRow}>
            <Text className={styles.infoLabel}>处理人</Text>
            <Text className={styles.infoValue}>{order.assignee}</Text>
          </View>
        )}
      </View>

      {order.maintenanceSteps && order.maintenanceSteps.length > 0 && (
        <View className={styles.section}>
          <View className={styles.sectionTitle}>
            <Text className={styles.titleIcon}>📋</Text>
            <Text>维修步骤</Text>
          </View>
          <View className={styles.steps}>
            {order.maintenanceSteps.map((step, idx) => (
              <View key={idx} className={styles.stepItem}>
                <View className={styles.stepLeft}>
                  <View className={styles.stepDot}></View>
                  {idx < order.maintenanceSteps!.length - 1 && (
                    <View className={styles.stepLine}></View>
                  )}
                </View>
                <View className={styles.stepContent}>
                  <Text className={styles.stepText}>{step}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>
      )}

      {order.spareParts && order.spareParts.length > 0 && (
        <View className={styles.section}>
          <View className={styles.sectionTitle}>
            <Text className={styles.titleIcon}>⚙️</Text>
            <Text>更换备件</Text>
          </View>
          <View className={styles.sparePartList}>
            {order.spareParts.map(part => (
              <View key={part.id} className={styles.sparePartItem}>
                <View className={styles.partInfo}>
                  <Text className={styles.partName}>{part.name}</Text>
                  <Text className={styles.partSpec}>{part.specification}</Text>
                </View>
                <Text className={styles.partQty}>× {part.quantity} {part.unit}</Text>
              </View>
            ))}
          </View>
          {order.cost !== undefined && (
            <View className={styles.costRow}>
              <Text className={styles.costLabel}>维修费用</Text>
              <Text className={styles.costValue}>¥ {order.cost.toFixed(2)}</Text>
            </View>
          )}
        </View>
      )}

      <View className={styles.section}>
        <View className={styles.sectionTitle}>
          <Text className={styles.titleIcon}>🕐</Text>
          <Text>处理进度</Text>
        </View>
        <View className={styles.timeline}>
          <View className={styles.timelineItem}>
            <View className={classnames(styles.timelineDot, styles.active)}></View>
            <View className={styles.timelineContent}>
              <Text className={styles.timelineTitle}>提交报修</Text>
              <Text className={styles.timelineTime}>{order.reportTime}</Text>
            </View>
          </View>
          {order.assignedTime && (
            <View className={styles.timelineItem}>
              <View className={classnames(styles.timelineDot, styles.active)}></View>
              <View className={styles.timelineContent}>
                <Text className={styles.timelineTitle}>工单已派单 · {order.assignee}</Text>
                <Text className={styles.timelineTime}>{order.assignedTime}</Text>
              </View>
            </View>
          )}
          {order.arriveTime && (
            <View className={styles.timelineItem}>
              <View className={classnames(styles.timelineDot, styles.active)}></View>
              <View className={styles.timelineContent}>
                <Text className={styles.timelineTitle}>维修人员到场</Text>
                <Text className={styles.timelineTime}>{order.arriveTime}</Text>
              </View>
            </View>
          )}
          {order.completeTime && (
            <View className={styles.timelineItem}>
              <View className={classnames(styles.timelineDot, styles.active)}></View>
              <View className={styles.timelineContent}>
                <Text className={styles.timelineTitle}>维修完工</Text>
                <Text className={styles.timelineTime}>{order.completeTime}</Text>
              </View>
            </View>
          )}
          {order.rating && (
            <View className={styles.timelineItem}>
              <View className={classnames(styles.timelineDot, styles.active)}></View>
              <View className={styles.timelineContent}>
                <Text className={styles.timelineTitle}>用户已评价</Text>
                <Text className={styles.timelineTime}>{order.rating} 星评价</Text>
              </View>
            </View>
          )}
        </View>
      </View>

      {order.comment && (
        <View className={styles.section}>
          <View className={styles.sectionTitle}>
            <Text className={styles.titleIcon}>⭐</Text>
            <Text>用户评价</Text>
          </View>
          <View className={styles.rating}>
            <View className={styles.stars}>
              {[1, 2, 3, 4, 5].map(star => (
                <Text
                  key={star}
                  className={classnames(
                    styles.star,
                    star <= (order.rating || 0) ? styles.filled : styles.empty
                  )}
                >
                  ★
                </Text>
              ))}
            </View>
          </View>
          <View className={styles.commentBox}>
            <Text className={styles.commentText}>{order.comment}</Text>
          </View>
        </View>
      )}

      {renderActionButtons()}
    </View>
  )
}

export default WorkOrderDetailPage
