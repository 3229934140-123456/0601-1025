import React, { useState, useEffect, useMemo } from 'react'
import { View, Text, Image, Button, Input, Textarea, ScrollView } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import StatusTag from '@/components/StatusTag'
import { useAppStore } from '@/store/useAppStore'
import type { WorkOrder, SparePartItem } from '@/types'

const WorkOrderDetailPage: React.FC = () => {
  const router = useRouter()
  const {
    workOrders,
    userInfo,
    spareParts,
    assignWorkOrder,
    transferWorkOrder,
    arriveWorkOrder,
    completeWorkOrder,
    confirmWorkOrder,
    rejectWorkOrder,
    generateKnowledgeFromOrder,
    setCurrentWorkOrder,
    getWorkOrderById
  } = useAppStore()

  const [order, setOrder] = useState<WorkOrder | null>(null)
  const [showCompleteModal, setShowCompleteModal] = useState(false)
  const [showTransferModal, setShowTransferModal] = useState(false)
  const [showRatingModal, setShowRatingModal] = useState(false)
  const [showRejectModal, setShowRejectModal] = useState(false)
  const [showKnowledgeModal, setShowKnowledgeModal] = useState(false)
  const [showRepairHistory, setShowRepairHistory] = useState(false)
  const [stepInput, setStepInput] = useState('')
  const [steps, setSteps] = useState<string[]>([])
  const [transferPerson, setTransferPerson] = useState('')
  const [modalSpareParts, setModalSpareParts] = useState<SparePartItem[]>([])
  const [laborCost, setLaborCost] = useState('')
  const [materialCost, setMaterialCost] = useState('')
  const [otherCost, setOtherCost] = useState('')
  const [otherCostRemark, setOtherCostRemark] = useState('')
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [rejectReason, setRejectReason] = useState('')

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

  const handleCompleteClick = () => {
    if (!order) return
    setModalSpareParts(order.spareParts?.map(p => ({ ...p })) || [])
    setLaborCost(order.laborCost?.toString() || '')
    setMaterialCost(order.materialCost?.toString() || '')
    setOtherCost(order.otherCost?.toString() || '')
    setOtherCostRemark(order.otherCostRemark || '')
    setSteps(order.maintenanceSteps || [])
    setStepInput('')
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

  const updatePartQuantity = (partId: string, quantity: number) => {
    if (quantity < 0) quantity = 0
    setModalSpareParts(prev =>
      prev.map(p => (p.id === partId ? { ...p, quantity } : p)).filter(p => p.quantity > 0)
    )
  }

  const getPartPrice = (partId: string): number => {
    const part = spareParts.find(p => p.id === partId)
    return part?.price || 0
  }

  const totalCost = useMemo(() => {
    const labor = parseFloat(laborCost) || 0
    const material = parseFloat(materialCost) || 0
    const other = parseFloat(otherCost) || 0
    const parts = modalSpareParts.reduce((sum, p) => sum + getPartPrice(p.id) * p.quantity, 0)
    return Math.round((labor + material + other + parts) * 100) / 100
  }, [laborCost, materialCost, otherCost, modalSpareParts])

  const confirmComplete = () => {
    if (!order) return

    if (steps.length === 0) {
      Taro.showToast({ title: '请至少添加一项维修步骤', icon: 'none' })
      return
    }

    Taro.showModal({
      title: '确认完工',
      content: '确认后工单将进入待确认状态，等待使用部门确认评价',
      success: (res) => {
        if (res.confirm) {
          completeWorkOrder(order.id, {
            steps,
            spareParts: modalSpareParts,
            laborCost: parseFloat(laborCost) || 0,
            materialCost: parseFloat(materialCost) || 0,
            otherCost: parseFloat(otherCost) || 0,
            otherCostRemark: otherCostRemark.trim() || undefined
          })
          setShowCompleteModal(false)
          Taro.showToast({ title: '完工登记成功', icon: 'success' })
        }
      }
    })
  }

  const handleRating = () => {
    setRating(5)
    setComment('')
    setShowRatingModal(true)
  }

  const confirmRating = () => {
    if (!order) return

    if (rating === 0) {
      Taro.showToast({ title: '请选择评分', icon: 'none' })
      return
    }

    confirmWorkOrder(order.id, {
      rating,
      comment: comment.trim()
    })
    setShowRatingModal(false)
    Taro.showToast({ title: '评价成功', icon: 'success' })
  }

  const handleRejectClick = () => {
    setRejectReason('')
    setShowRejectModal(true)
  }

  const confirmReject = () => {
    if (!order) return

    if (!rejectReason.trim()) {
      Taro.showToast({ title: '请填写不通过原因', icon: 'none' })
      return
    }

    Taro.showModal({
      title: '确认不通过',
      content: '确认后工单将退回处理中，维修人员需要重新处理',
      success: (res) => {
        if (res.confirm) {
          rejectWorkOrder(order.id, rejectReason.trim())
          setShowRejectModal(false)
          Taro.showToast({ title: '已退回处理', icon: 'none' })
        }
      }
    })
  }

  const handleGenerateKnowledge = () => {
    if (!order) return
    
    Taro.showModal({
      title: '生成维修方案',
      content: '将根据工单内容生成知识库草稿，确定要生成吗？',
      success: (res) => {
        if (res.confirm) {
          const result = generateKnowledgeFromOrder(order.id)
          if (result) {
            Taro.showToast({ title: '生成成功', icon: 'success' })
            setTimeout(() => {
              Taro.navigateTo({ url: `/pages/knowledge-detail/index?id=${result.id}` })
            }, 1500)
          } else {
            Taro.showToast({ title: '生成失败', icon: 'none' })
          }
        }
      }
    })
  }

  const handleAssign = () => {
    if (!order) return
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
    if (!order) return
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
    if (!order) return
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
    if (!order) return
    setCurrentWorkOrder(order.id)
    Taro.navigateTo({ url: '/pages/spareparts/index' })
  }

  const renderActionButtons = () => {
    if (!order) return null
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
          <Button className={classnames(styles.btn, styles.btnPrimary)} onClick={handleCompleteClick}>
            完工登记
          </Button>
        </View>
      )
    }

    if (status === 'completed') {
      return (
        <View className={styles.bottomBar}>
          <Button className={classnames(styles.btn, styles.btnWarn)} onClick={handleRejectClick}>
            不通过
          </Button>
          <Button className={classnames(styles.btn, styles.btnPrimary)} onClick={handleRating}>
            确认评价
          </Button>
        </View>
      )
    }

    if (status === 'closed') {
      return (
        <View className={styles.bottomBar}>
          <Button className={classnames(styles.btn, styles.btnSecondary)} onClick={handleGenerateKnowledge}>
            生成维修方案
          </Button>
        </View>
      )
    }

    return null
  }

  if (!order) {
    return (
      <View className={styles.page}>
        <View style={{ textAlign: 'center', padding: '100rpx 0' }}>
          <Text style={{ color: '#86909C' }}>加载中...</Text>
        </View>
      </View>
    )
  }

  return (
    <View className={styles.page}>
      <ScrollView scrollY className={styles.scrollPage} showScrollbar={false}>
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
            {order.repairCount && order.repairCount > 0 && (
              <View className={styles.tag}>
                <View className={styles.repairBadge}>
                  <Text className={styles.repairBadgeText}>返修 {order.repairCount} 次</Text>
                </View>
              </View>
            )}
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

        {order.rejectReason && order.status === 'processing' && (
          <View className={styles.section}>
            <View className={styles.sectionTitle}>
              <Text className={styles.titleIcon}>⚠️</Text>
              <Text>不通过原因</Text>
            </View>
            <View className={styles.rejectBox}>
              <Text className={styles.rejectText}>{order.rejectReason}</Text>
            </View>
          </View>
        )}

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
                    <Text className={styles.partPrice}>¥{getPartPrice(part.id).toFixed(2)}/{part.unit}</Text>
                  </View>
                  <View className={styles.partRight}>
                    <Text className={styles.partQty}>× {part.quantity} {part.unit}</Text>
                    <Text className={styles.partSubtotal}>¥{(getPartPrice(part.id) * part.quantity).toFixed(2)}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        )}

        {(order.cost !== undefined && order.cost > 0) && (
          <View className={styles.section}>
            <View className={styles.sectionTitle}>
              <Text className={styles.titleIcon}>💰</Text>
              <Text>费用明细</Text>
            </View>
            <View className={styles.costDetail}>
              <View className={styles.costRow}>
                <Text className={styles.costLabel}>备件费用</Text>
                <Text className={styles.costValue}>
                  ¥ {order.spareParts?.reduce((sum, p) => sum + getPartPrice(p.id) * p.quantity, 0).toFixed(2) || '0.00'}
                </Text>
              </View>
              {order.laborCost !== undefined && order.laborCost > 0 && (
                <View className={styles.costRow}>
                  <Text className={styles.costLabel}>人工费</Text>
                  <Text className={styles.costValue}>¥ {order.laborCost.toFixed(2)}</Text>
                </View>
              )}
              {order.materialCost !== undefined && order.materialCost > 0 && (
                <View className={styles.costRow}>
                  <Text className={styles.costLabel}>材料费</Text>
                  <Text className={styles.costValue}>¥ {order.materialCost.toFixed(2)}</Text>
                </View>
              )}
              {order.otherCost !== undefined && order.otherCost > 0 && (
                <View className={styles.costRow}>
                  <Text className={styles.costLabel}>
                    其他费用{order.otherCostRemark ? `（${order.otherCostRemark}）` : ''}
                  </Text>
                  <Text className={styles.costValue}>¥ {order.otherCost.toFixed(2)}</Text>
                </View>
              )}
              <View className={classnames(styles.costRow, styles.costTotal)}>
                <Text className={styles.costLabel}>合计</Text>
                <Text className={styles.costValue}>¥ {order.cost.toFixed(2)}</Text>
              </View>
            </View>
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
            {order.confirmTime && (
              <View className={styles.timelineItem}>
                <View className={classnames(styles.timelineDot, styles.active)}></View>
                <View className={styles.timelineContent}>
                  <Text className={styles.timelineTitle}>用户已确认 · {order.rating}星</Text>
                  <Text className={styles.timelineTime}>{order.confirmTime}</Text>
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

        {order.repairRecords && order.repairRecords.length > 0 && (
          <View className={styles.section}>
            <View className={styles.sectionTitle}>
              <Text className={styles.titleIcon}>🔄</Text>
              <Text>维修历史记录</Text>
            </View>
            <View className={styles.repairHistorySection}>
              {order.repairRecords.map((record, idx) => (
                <View key={record.id} className={styles.repairHistoryItem}>
                  <View className={styles.repairHistoryHeader}>
                    <Text className={styles.repairHistoryTitle}>
                      第 {idx + 1} 次维修
                    </Text>
                    <Text className={styles.repairHistoryTime}>{record.completeTime}</Text>
                  </View>
                  <View className={styles.repairHistorySteps}>
                    {record.steps.map((step, stepIdx) => (
                      <Text key={stepIdx}>· {step}{'\n'}</Text>
                    ))}
                  </View>
                  <View className={styles.repairHistoryCost}>
                    费用：¥{record.cost.toFixed(2)}
                  </View>
                  {record.rejectReason && (
                    <View className={styles.repairHistoryReject}>
                      <Text className={styles.repairHistoryRejectText}>
                        不通过原因：{record.rejectReason}
                      </Text>
                    </View>
                  )}
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={{ height: '160rpx' }}></View>
      </ScrollView>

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
          <View className={classnames(styles.modalContent, styles.largeModal)} onClick={(e) => e.stopPropagation()}>
            <ScrollView scrollY className={styles.modalScroll} showScrollbar={false}>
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

              {modalSpareParts.length > 0 && (
                <>
                  <Text className={styles.modalSubTitle}>备件使用（可调整数量）</Text>
                  <View className={styles.modalPartList}>
                    {modalSpareParts.map(part => (
                      <View key={part.id} className={styles.modalPartItem}>
                        <View className={styles.modalPartInfo}>
                          <Text className={styles.modalPartName}>{part.name}</Text>
                          <Text className={styles.modalPartSpec}>{part.specification}</Text>
                          <Text className={styles.modalPartPrice}>¥{getPartPrice(part.id).toFixed(2)}/{part.unit}</Text>
                        </View>
                        <View className={styles.modalPartQty}>
                          <View
                            className={styles.qtyBtn}
                            onClick={() => updatePartQuantity(part.id, part.quantity - 1)}
                          >
                            <Text>－</Text>
                          </View>
                          <Input
                            className={styles.qtyInput}
                            type="number"
                            value={part.quantity.toString()}
                            onInput={(e) => updatePartQuantity(part.id, parseInt(e.detail.value) || 0)}
                          />
                          <View
                            className={styles.qtyBtn}
                            onClick={() => updatePartQuantity(part.id, part.quantity + 1)}
                          >
                            <Text>＋</Text>
                          </View>
                        </View>
                      </View>
                    ))}
                  </View>
                </>
              )}

              <Text className={styles.modalSubTitle}>费用明细</Text>
              <View className={styles.costForm}>
                <View className={styles.costFormRow}>
                  <Text className={styles.costFormLabel}>备件费用</Text>
                  <Text className={styles.costFormValue}>
                    ¥ {modalSpareParts.reduce((sum, p) => sum + getPartPrice(p.id) * p.quantity, 0).toFixed(2)}
                  </Text>
                </View>
                <View className={styles.costFormRow}>
                  <Text className={styles.costFormLabel}>人工费</Text>
                  <View className={styles.costFormInput}>
                    <Text className={styles.currencySymbol}>¥</Text>
                    <Input
                      className={styles.costInput}
                      type="digit"
                      placeholder="0.00"
                      value={laborCost}
                      onInput={(e) => setLaborCost(e.detail.value)}
                    />
                  </View>
                </View>
                <View className={styles.costFormRow}>
                  <Text className={styles.costFormLabel}>材料费</Text>
                  <View className={styles.costFormInput}>
                    <Text className={styles.currencySymbol}>¥</Text>
                    <Input
                      className={styles.costInput}
                      type="digit"
                      placeholder="0.00"
                      value={materialCost}
                      onInput={(e) => setMaterialCost(e.detail.value)}
                    />
                  </View>
                </View>
                <View className={styles.costFormRow}>
                  <Text className={styles.costFormLabel}>其他费用</Text>
                  <View className={styles.costFormInput}>
                    <Text className={styles.currencySymbol}>¥</Text>
                    <Input
                      className={styles.costInput}
                      type="digit"
                      placeholder="0.00"
                      value={otherCost}
                      onInput={(e) => setOtherCost(e.detail.value)}
                    />
                  </View>
                </View>
                <View className={styles.costFormRow}>
                  <Text className={styles.costFormLabel}>费用说明</Text>
                  <Input
                    className={styles.remarkInput}
                    placeholder="选填，说明其他费用的用途"
                    value={otherCostRemark}
                    onInput={(e) => setOtherCostRemark(e.detail.value)}
                  />
                </View>
              </View>

              <View className={styles.modalCostTotal}>
                <Text className={styles.costTotalLabel}>费用合计</Text>
                <Text className={styles.costTotalValue}>¥ {totalCost.toFixed(2)}</Text>
              </View>
            </ScrollView>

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

      {showRatingModal && (
        <View className={styles.modalMask} onClick={() => setShowRatingModal(false)}>
          <View className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <Text className={styles.modalTitle}>用户确认评价</Text>

            <View className={styles.ratingSection}>
              <Text className={styles.ratingLabel}>服务评分</Text>
              <View className={styles.ratingStars}>
                {[1, 2, 3, 4, 5].map(star => (
                  <Text
                    key={star}
                    className={classnames(
                      styles.ratingStar,
                      star <= rating ? styles.ratingFilled : styles.ratingEmpty
                    )}
                    onClick={() => setRating(star)}
                  >
                    ★
                  </Text>
                ))}
              </View>
            </View>

            <View className={styles.commentSection}>
              <Text className={styles.commentLabel}>评价意见</Text>
              <Textarea
                className={styles.commentTextarea}
                placeholder="请输入您的评价意见..."
                value={comment}
                onInput={(e) => setComment(e.detail.value)}
                maxlength={500}
              />
            </View>

            <View className={styles.modalActions}>
              <Button className={classnames(styles.modalBtn, styles.modalBtnCancel)} onClick={() => setShowRatingModal(false)}>
                取消
              </Button>
              <Button className={classnames(styles.modalBtn, styles.modalBtnConfirm)} onClick={confirmRating}>
                确认评价
              </Button>
            </View>
          </View>
        </View>
      )}

      {showRejectModal && (
        <View className={styles.modalMask} onClick={() => setShowRejectModal(false)}>
          <View className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <Text className={styles.modalTitle}>验收不通过</Text>

            <View className={styles.commentSection}>
              <Text className={styles.commentLabel}>不通过原因</Text>
              <Textarea
                className={styles.commentTextarea}
                placeholder="请详细描述未修复的问题..."
                value={rejectReason}
                onInput={(e) => setRejectReason(e.detail.value)}
                maxlength={500}
              />
            </View>

            <View className={styles.modalActions}>
              <Button className={classnames(styles.modalBtn, styles.modalBtnCancel)} onClick={() => setShowRejectModal(false)}>
                取消
              </Button>
              <Button className={classnames(styles.modalBtn, styles.modalBtnWarn)} onClick={confirmReject}>
                确认不通过
              </Button>
            </View>
          </View>
        </View>
      )}
    </View>
  )
}

export default WorkOrderDetailPage
