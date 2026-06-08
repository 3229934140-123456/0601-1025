import React, { useState, useMemo } from 'react'
import { View, Text, Image, Input, ScrollView, Button } from '@tarojs/components'
import Taro from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import { useAppStore } from '@/store/useAppStore'
import { sparePartCategories } from '@/data/spareParts'
import type { SparePart, SparePartItem } from '@/types'

const SparePartsPage: React.FC = () => {
  const {
    spareParts,
    currentWorkOrderId,
    workOrders,
    getWorkOrderById,
    claimSparePart,
    returnSparePart,
    setCurrentWorkOrder
  } = useAppStore()

  const [activeCategory, setActiveCategory] = useState('all')
  const [searchText, setSearchText] = useState('')
  const [showClaimModal, setShowClaimModal] = useState(false)
  const [selectedPart, setSelectedPart] = useState<SparePart | null>(null)
  const [claimQuantity, setClaimQuantity] = useState(1)
  const [showReturnModal, setShowReturnModal] = useState(false)
  const [selectedReturnPart, setSelectedReturnPart] = useState<SparePartItem | null>(null)
  const [returnQuantity, setReturnQuantity] = useState(1)

  const currentOrder = useMemo(() => {
    if (currentWorkOrderId) {
      return getWorkOrderById(currentWorkOrderId)
    }
    return null
  }, [currentWorkOrderId, workOrders])

  const orderParts = useMemo(() => {
    return currentOrder?.spareParts || []
  }, [currentOrder])

  const totalPartsCost = useMemo(() => {
    return orderParts.reduce((sum, p) => {
      const sp = spareParts.find(part => part.id === p.id)
      return sum + (sp ? sp.price * p.quantity : 0)
    }, 0)
  }, [orderParts, spareParts])

  const filteredParts = useMemo(() => {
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
  }, [spareParts, activeCategory, searchText])

  const getPartPrice = (partId: string): number => {
    const part = spareParts.find(p => p.id === partId)
    return part?.price || 0
  }

  const handlePartClick = (part: SparePart) => {
    if (!currentWorkOrderId) {
      Taro.showToast({ title: '请从工单详情进入申领', icon: 'none' })
      return
    }
    
    if (part.stock <= 0) {
      Taro.showToast({ title: '库存不足', icon: 'none' })
      return
    }

    setSelectedPart(part)
    setClaimQuantity(1)
    setShowClaimModal(true)
  }

  const handleClaim = () => {
    if (!selectedPart || !currentWorkOrderId) return

    if (claimQuantity <= 0) {
      Taro.showToast({ title: '请输入有效数量', icon: 'none' })
      return
    }

    if (claimQuantity > selectedPart.stock) {
      Taro.showToast({ title: '库存不足，无法申领', icon: 'none' })
      return
    }

    const success = claimSparePart(currentWorkOrderId, selectedPart.id, claimQuantity)
    
    if (success) {
      Taro.showToast({ title: '申领成功', icon: 'success' })
      setShowClaimModal(false)
      setSelectedPart(null)
    } else {
      Taro.showToast({ title: '申领失败', icon: 'none' })
    }
  }

  const handleReturnClick = (part: SparePartItem) => {
    setSelectedReturnPart(part)
    setReturnQuantity(1)
    setShowReturnModal(true)
  }

  const handleReturn = () => {
    if (!selectedReturnPart || !currentWorkOrderId) return

    if (returnQuantity <= 0) {
      Taro.showToast({ title: '请输入有效数量', icon: 'none' })
      return
    }

    if (returnQuantity > selectedReturnPart.quantity) {
      Taro.showToast({ title: '退回数量不能超过已领数量', icon: 'none' })
      return
    }

    const success = returnSparePart(currentWorkOrderId, selectedReturnPart.id, returnQuantity)
    
    if (success) {
      Taro.showToast({ title: '退库成功', icon: 'success' })
      setShowReturnModal(false)
      setSelectedReturnPart(null)
    } else {
      Taro.showToast({ title: '退库失败', icon: 'none' })
    }
  }

  const handleBackToOrder = () => {
    if (currentWorkOrderId) {
      Taro.navigateBack()
    }
  }

  const getClaimedQuantity = (partId: string): number => {
    const op = orderParts.find(p => p.id === partId)
    return op?.quantity || 0
  }

  return (
    <View className={styles.page}>
      {currentOrder && (
        <View className={styles.orderContextBar}>
          <View className={styles.orderContextInfo}>
            <Text className={styles.orderContextLabel}>当前工单：</Text>
            <Text className={styles.orderContextText}>{currentOrder.orderNo} - {currentOrder.assetName}</Text>
          </View>
          <Button className={styles.backToOrderBtn} onClick={handleBackToOrder}>
            返回工单
          </Button>
        </View>
      )}

      {currentOrder && orderParts.length > 0 && (
        <View className={styles.claimedSection}>
          <View className={styles.claimedHeader}>
            <Text className={styles.claimedTitle}>已领备件（{orderParts.length}种）</Text>
            <Text className={styles.claimedTotal}>合计 ¥{totalPartsCost.toFixed(2)}</Text>
          </View>
          <ScrollView scrollY className={styles.claimedList} showScrollbar={false}>
            {orderParts.map(part => {
              const price = getPartPrice(part.id)
              return (
                <View key={part.id} className={styles.claimedItem}>
                  <View className={styles.claimedInfo}>
                    <Text className={styles.claimedName}>{part.name}</Text>
                    <Text className={styles.claimedSpec}>{part.specification}</Text>
                    <Text className={styles.claimedPrice}>¥{price.toFixed(2)}/{part.unit}</Text>
                  </View>
                  <View className={styles.claimedRight}>
                    <Text className={styles.claimedQty}>× {part.quantity} {part.unit}</Text>
                    <Text className={styles.claimedSubtotal}>¥{(price * part.quantity).toFixed(2)}</Text>
                    <Text className={styles.returnBtn} onClick={() => handleReturnClick(part)}>
                      退库
                    </Text>
                  </View>
                </View>
              )
            })}
          </ScrollView>
        </View>
      )}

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
        <Text className={styles.listTitle}>可申领备件</Text>
        {filteredParts.length > 0 ? (
          filteredParts.map(part => {
            const isLowStock = part.stock <= part.minStock
            const isOutOfStock = part.stock <= 0
            const claimedQty = getClaimedQuantity(part.id)
            
            return (
              <View
                key={part.id}
                className={classnames(styles.partCard, isOutOfStock && styles.partCardDisabled)}
                onClick={() => !isOutOfStock && handlePartClick(part)}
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
                    <View className={styles.stockSection}>
                      <Text className={classnames(
                        styles.stockInfo,
                        isOutOfStock ? styles.stockOut : (isLowStock ? styles.stockLow : styles.stockNormal)
                      )}>
                        库存 {part.stock} {part.unit}
                      </Text>
                      {claimedQty > 0 && (
                        <Text className={styles.claimedBadge}>
                          已领 {claimedQty}
                        </Text>
                      )}
                    </View>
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

      {showClaimModal && selectedPart && (
        <View className={styles.modalMask} onClick={() => setShowClaimModal(false)}>
          <View className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <Text className={styles.modalTitle}>申领备件</Text>
            
            <View className={styles.claimPartInfo}>
              <Image className={styles.claimPartImage} src={selectedPart.imageUrl} mode="aspectFill" />
              <View className={styles.claimPartDetail}>
                <Text className={styles.claimPartName}>{selectedPart.name}</Text>
                <Text className={styles.claimPartSpec}>{selectedPart.specification}</Text>
                <Text className={styles.claimPartPrice}>¥{selectedPart.price.toFixed(2)} / {selectedPart.unit}</Text>
              </View>
            </View>

            <View className={styles.claimStockInfo}>
              <Text className={styles.stockLabel}>当前库存</Text>
              <Text className={classnames(
                styles.stockValue,
                selectedPart.stock <= selectedPart.minStock ? styles.stockLow : styles.stockNormal
              )}>
                {selectedPart.stock} {selectedPart.unit}
              </Text>
            </View>

            <View className={styles.quantitySelector}>
              <Text className={styles.quantityLabel}>申领数量</Text>
              <View className={styles.quantityControls}>
                <View 
                  className={classnames(styles.quantityBtn, claimQuantity <= 1 && styles.quantityBtnDisabled)}
                  onClick={() => claimQuantity > 1 && setClaimQuantity(claimQuantity - 1)}
                >
                  <Text>－</Text>
                </View>
                <Input
                  className={styles.quantityInput}
                  type="number"
                  value={claimQuantity.toString()}
                  onInput={(e) => {
                    const val = parseInt(e.detail.value) || 0
                    if (val >= 0 && val <= selectedPart.stock) {
                      setClaimQuantity(val)
                    }
                  }}
                />
                <View 
                  className={classnames(styles.quantityBtn, claimQuantity >= selectedPart.stock && styles.quantityBtnDisabled)}
                  onClick={() => claimQuantity < selectedPart.stock && setClaimQuantity(claimQuantity + 1)}
                >
                  <Text>＋</Text>
                </View>
              </View>
            </View>

            <View className={styles.claimCost}>
              <Text className={styles.costLabel}>预计费用</Text>
              <Text className={styles.costValue}>¥ {(selectedPart.price * claimQuantity).toFixed(2)}</Text>
            </View>

            <View className={styles.modalActions}>
              <Button className={classnames(styles.modalBtn, styles.modalBtnCancel)} onClick={() => setShowClaimModal(false)}>
                取消
              </Button>
              <Button 
                className={classnames(styles.modalBtn, styles.modalBtnConfirm)} 
                onClick={handleClaim}
                disabled={claimQuantity <= 0 || claimQuantity > selectedPart.stock}
              >
                确认申领
              </Button>
            </View>
          </View>
        </View>
      )}

      {showReturnModal && selectedReturnPart && (
        <View className={styles.modalMask} onClick={() => setShowReturnModal(false)}>
          <View className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <Text className={styles.modalTitle}>退回备件</Text>
            
            <View className={styles.claimPartInfo}>
              <View className={styles.claimPartDetail}>
                <Text className={styles.claimPartName}>{selectedReturnPart.name}</Text>
                <Text className={styles.claimPartSpec}>{selectedReturnPart.specification}</Text>
                <Text className={styles.claimPartPrice}>已领 {selectedReturnPart.quantity} {selectedReturnPart.unit}</Text>
              </View>
            </View>

            <View className={styles.quantitySelector}>
              <Text className={styles.quantityLabel}>退回数量</Text>
              <View className={styles.quantityControls}>
                <View 
                  className={classnames(styles.quantityBtn, returnQuantity <= 1 && styles.quantityBtnDisabled)}
                  onClick={() => returnQuantity > 1 && setReturnQuantity(returnQuantity - 1)}
                >
                  <Text>－</Text>
                </View>
                <Input
                  className={styles.quantityInput}
                  type="number"
                  value={returnQuantity.toString()}
                  onInput={(e) => {
                    const val = parseInt(e.detail.value) || 0
                    if (val >= 0 && val <= selectedReturnPart.quantity) {
                      setReturnQuantity(val)
                    }
                  }}
                />
                <View 
                  className={classnames(styles.quantityBtn, returnQuantity >= selectedReturnPart.quantity && styles.quantityBtnDisabled)}
                  onClick={() => returnQuantity < selectedReturnPart.quantity && setReturnQuantity(returnQuantity + 1)}
                >
                  <Text>＋</Text>
                </View>
              </View>
            </View>

            <View className={styles.claimCost}>
              <Text className={styles.costLabel}>退回金额</Text>
              <Text className={styles.costReturnValue}>¥ {(getPartPrice(selectedReturnPart.id) * returnQuantity).toFixed(2)}</Text>
            </View>

            <View className={styles.modalActions}>
              <Button className={classnames(styles.modalBtn, styles.modalBtnCancel)} onClick={() => setShowReturnModal(false)}>
                取消
              </Button>
              <Button 
                className={classnames(styles.modalBtn, styles.modalBtnWarn)} 
                onClick={handleReturn}
                disabled={returnQuantity <= 0 || returnQuantity > selectedReturnPart.quantity}
              >
                确认退库
              </Button>
            </View>
          </View>
        </View>
      )}
    </View>
  )
}

export default SparePartsPage
