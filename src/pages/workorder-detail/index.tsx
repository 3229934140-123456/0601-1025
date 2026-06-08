import React, { useState, useEffect } from 'react'
import { View, Text, Image, Button, Input, Textarea } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import StatusTag from '@/components/StatusTag'
import { useAppStore } from '@/store/useAppStore'
import type { WorkOrder, SparePartItem } from '@/types'

const WorkOrderDetailPage: React.FC = () => {
  const router = useRouter()
  const { workOrders, userInfo, assignWorkOrder, transferWorkOrder, arriveWorkOrder, completeWorkOrder, setCurrentWorkOrder, getWorkOrderById } = useAppStore()
  const [order, setOrder] = useState<WorkOrder | null>(null)
  const [showCompleteModal, setShowCompleteModal] = useState(false)
  const [showTransferModal, setShowTransferModal] = useState(false)
  const [stepInput, setStepInput] = useState('')
  const [steps, setSteps] = useState<string[]>([])
  const [transferPerson, setTransferPerson] = useState('')

  const orderId = router.params.id || ''

  useEffect(() => {
    if (orderId) {
      setCurrentWorkOrder(orderId)
    }
    return () => {
      setCurrentWorkOrder(null)
    }
  }, [orderId])

  useEffect(() => {
    if (orderId) {
      const data = getWorkOrderById(orderId)
      if (data) {
        setOrder(data)
        setSteps(data.maintenanceSteps || [])
      }
    }
  }, [orderId, workOrders])

  if (!order) {
    return (
      <View className={styles.page}>
        <View style={{ textAlign: 'center', padding: '100rpx 0' }}>
          <Text style={{ color: '#86909C' }}>加载中...</Text>
        </View>
      </View>
    )
  }

  const handleAssign = () => {
    Taro.showModal({
      title: '确认接单',
      content: '确定要接取此工单吗？',
      success: (res) => {
        if (res.confirm) {
          assignWorkOrder(order.id, userInfo.name)
          Taro.showToast({ title: '接单成功', icon: 'success' })
        }
      }
    })
  }

  const handleTransfer = () => {
    setShowTransferModal(true)
  }

  const confirmTransfer = () => {
    if (!transferPerson.trim()) {
      Taro.showToast({ title: '请输入转派人员', icon: 'none' })
      return
    }
    transferWorkOrder(order.id, transferPerson.trim())
    setShowTransferModal(false)
    setTransferPerson('')
    Taro.showToast({ title: '转派成功', icon: 'success' })
  }

  const handleArrive = () => {
    Taro.showModal({
      title: '确认到场',
      content: '确认已到达维修现场？',
      success: (res) => {
        if (res.confirm) {
          arriveWorkOrder(order.id)
          Taro.showToast({ title: '到场登记成功', icon: 'success' })
        }
      }
    })
  }

  const handleClaimParts = () => {
    setCurrentWorkOrder(order.id)
    Taro.navigateTo({ url: '/pages/spareparts/index' })
  }

  const handleComplete = () => {
    setShowCompleteModal(true)
  }

  const addStep = () => {
    if (!stepInput.trim()) return
    setSteps([...steps, stepInput.trim()])
    setStepInput('')
  }

  const removeStep = (index: number) => {
    setSteps(steps.filter((_, i) => i !== index))
  }

  const calculateCost = (): number => {
    if (!order.spareParts || order.spareParts.length === 0) return 0
    return order.cost || 0
  }

  const confirmComplete = () => {
    if (steps.length === 0) {
      Taro.showToast({ title: '请至少添加一项维修步骤', icon: 'none' })
      return
    }
    
    const cost = calculateCost()
    
    completeWorkOrder(order.id, {
      steps,
      spareParts: order.spareParts || [],
      cost
    })
    
    setShowCompleteModal(false)
    Taro.showToast({ title: '完工登记成功', icon: 'success' })
  }

  const renderActionButtons = () => {
    const status = order.status
    
    if (status === 'pending') {
      return (
        <View className={styles.bottomBar}>
          <Button className={classnames(styles.btn, styles.btnOutline)} onClick={handleTransfer}>
            转派
          </Button>
          <Button className={classnames(styles.btn, styles.btnPrimary)} onClick={handleAssign}>
            接单
          </Button>
        </View>
      )
    }
    
    if (status === 'assigned') {
      return (
        <View className={styles.bottomBar}>
          <Button className={classnames(styles.btn, styles.btnOutline)} onClick={handleTransfer}>
            转派
          </Button>
          <Button className={classnames(styles.btn, styles.btnPrimary)} onClick={handleArrive}>
            登记到场
          </Button>
        </View>
      )
    }
    
    if (status === 'processing') {
      return (
        <View className={styles.bottomBar}>
          <Button className={classnames(styles.btn, styles.btnSecondary)} onClick={handleClaimParts}>
            领取备件
          </Button>
          <Button className={classnames(styles.btn, styles.btnPrimary)} onClick={handleComplete}>
            完工登记
          </Button>
        </View>
      )
    }
    
    if (status === 'completed' && !order.rating) {
      return (
        <View className={styles.bottomBar}>
          <Button className={classnames(styles.btn, styles.btnPrimary)} onClick={() => Taro.showToast({ title: '评价功能开发中', icon: 'none' })}>
            用户评价
          </Button>
        </View>
      )
    }
    
    return null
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

      {showTransferModal && (
        <View className={styles.modalMask} onClick={() => setShowTransferModal(false)}>
          <View className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <Text className={styles.modalTitle}>转派工单</Text>
            <Input
              className={styles.modalInput}
              placeholder="请输入转派人员姓名"
              value={transferPerson}
              onInput={(e) => setTransferPerson(e.detail.value)}
            />
            <View className={styles.modalActions}>
              <Button className={classnames(styles.modalBtn, styles.modalBtnCancel)} onClick={() => setShowTransferModal(false)}>
                取消
              </Button>
              <Button className={classnames(styles.modalBtn, styles.modalBtnConfirm)} onClick={confirmTransfer}>
                确认转派
              </Button>
            </View>
          </View>
        </View>
      )}

      {showCompleteModal && (
        <View className={styles.modalMask} onClick={() => setShowCompleteModal(false)}>
          <View className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <Text className={styles.modalTitle}>完工登记</Text>
            
            <Text className={styles.modalSubTitle}>维修步骤</Text>
            <View className={styles.stepList}>
              {steps.map((step, idx) => (
                <View key={idx} className={styles.stepListItem}>
                  <Text className={styles.stepListIndex}>{idx + 1}.</Text>
                  <Text className={styles.stepListText}>{step}</Text>
                  <Text className={styles.stepListDelete} onClick={() => removeStep(idx)}>删除</Text>
                </View>
              ))}
            </View>
            <View className={styles.stepInputRow}>
              <Input
                className={styles.stepInput}
                placeholder="输入维修步骤，点击添加"
                value={stepInput}
                onInput={(e) => setStepInput(e.detail.value)}
                confirmType="done"
                onConfirm={addStep}
              />
              <Button className={styles.addStepBtn} onClick={addStep}>添加</Button>
            </View>

            {order.spareParts && order.spareParts.length > 0 && (
              <>
                <Text className={styles.modalSubTitle}>已领备件</Text>
                <View className={styles.modalPartList}>
                  {order.spareParts.map(part => (
                    <View key={part.id} className={styles.modalPartItem}>
                      <Text>{part.name} × {part.quantity}</Text>
                    </View>
                  ))}
                </View>
              </>
            )}

            <View className={styles.modalCost}>
              <Text className={styles.costLabel}>预计费用</Text>
              <Text className={styles.costValue}>¥ {calculateCost().toFixed(2)}</Text>
            </View>

            <View className={styles.modalActions}>
              <Button className={classnames(styles.modalBtn, styles.modalBtnCancel)} onClick={() => setShowCompleteModal(false)}>
                取消
              </Button>
              <Button className={classnames(styles.modalBtn, styles.modalBtnConfirm)} onClick={confirmComplete}>
                确认完工
              </Button>
            </View>
          </View>
        </View>
      )}
    </View>
  )
}

export default WorkOrderDetailPage
