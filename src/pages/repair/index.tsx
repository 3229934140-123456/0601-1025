import React, { useState } from 'react'
import { View, Text, Input, Textarea, Image, Button } from '@tarojs/components'
import Taro from '@tarojs/taro'
import classnames from 'classnames'
import styles from './index.module.scss'
import type { UrgencyLevel } from '@/types'
import { useAppStore } from '@/store/useAppStore'

const RepairPage: React.FC = () => {
  const { userInfo, assets, addWorkOrder } = useAppStore()
  const [assetCode, setAssetCode] = useState('')
  const [assetName, setAssetName] = useState('')
  const [faultDescription, setFaultDescription] = useState('')
  const [urgency, setUrgency] = useState<UrgencyLevel>('medium')
  const [images, setImages] = useState<string[]>([])
  const [isRecording, setIsRecording] = useState(false)
  const [recordTime, setRecordTime] = useState(0)

  const urgencyOptions = [
    { key: 'low', label: '低', className: 'activeLow', color: '#00B42A' },
    { key: 'medium', label: '中', className: 'activeMedium', color: '#FF7D00' },
    { key: 'high', label: '紧急', className: 'activeHigh', color: '#F53F3F' }
  ]

  const getAssetByCode = (code: string) => {
    return assets.find(a => a.code === code)
  }

  const handleScan = () => {
    Taro.scanCode({
      success: (res) => {
        const code = res.result
        setAssetCode(code)
        const asset = getAssetByCode(code)
        if (asset) {
          setAssetName(asset.name)
          Taro.showToast({ title: '识别成功', icon: 'success' })
        } else {
          Taro.showToast({ title: '未找到该设备', icon: 'none' })
        }
      },
      fail: () => {
        Taro.showToast({ title: '扫码失败', icon: 'none' })
      }
    })
  }

  const handleCodeInput = (e: any) => {
    const code = e.detail.value
    setAssetCode(code)
    const asset = getAssetByCode(code)
    if (asset) {
      setAssetName(asset.name)
    }
  }

  const handleChooseImage = () => {
    Taro.chooseImage({
      count: 9 - images.length,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        setImages([...images, ...res.tempFilePaths])
      }
    })
  }

  const handleDeleteImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index)
    setImages(newImages)
  }

  const handleRecord = () => {
    if (isRecording) {
      setIsRecording(false)
      Taro.showToast({ title: '录音结束', icon: 'success' })
    } else {
      setIsRecording(true)
      setRecordTime(0)
      const timer = setInterval(() => {
        setRecordTime(prev => {
          if (prev >= 60) {
            clearInterval(timer)
            setIsRecording(false)
            return 60
          }
          return prev + 1
        })
      }, 1000)
    }
  }

  const handleSubmit = () => {
    if (!assetCode.trim()) {
      Taro.showToast({ title: '请扫描或输入设备编码', icon: 'none' })
      return
    }
    if (!faultDescription.trim()) {
      Taro.showToast({ title: '请描述故障现象', icon: 'none' })
      return
    }

    Taro.showLoading({ title: '提交中...' })

    try {
      const newOrder = addWorkOrder({
        assetName: assetName || '未知设备',
        assetCode: assetCode.trim(),
        faultDescription: faultDescription.trim(),
        urgency,
        reporter: userInfo.name,
        reporterDept: userInfo.dept,
        images: [...images]
      })

      Taro.hideLoading()
      Taro.showModal({
        title: '提交成功',
        content: `工单 ${newOrder.orderNo} 已提交，等待派单处理`,
        showCancel: false,
        confirmText: '查看工单',
        success: () => {
          setAssetCode('')
          setAssetName('')
          setFaultDescription('')
          setUrgency('medium')
          setImages([])
          Taro.switchTab({ url: '/pages/workorder/index' })
        }
      })
    } catch (e) {
      Taro.hideLoading()
      Taro.showToast({ title: '提交失败，请重试', icon: 'none' })
      console.error('[Repair] submit error:', e)
    }
  }

  return (
    <View className={styles.page}>
      <View className={styles.formSection}>
        <View className={styles.sectionTitle}>
          <Text className={styles.titleIcon}>🏭</Text>
          <Text>设备信息</Text>
        </View>
        
        <View className={styles.formItem}>
          <Text className={styles.formLabel}>
            <Text className={styles.required}>*</Text>
            设备编码
          </Text>
          <View className={styles.formContent}>
            <View className={styles.scanHint} onClick={handleScan}>
              <Text className={styles.scanIcon}>📷</Text>
              <Text>点击扫码识别设备</Text>
            </View>
            <Input
              className={styles.inputBox}
              placeholder="或手动输入设备编码"
              value={assetCode}
              onInput={handleCodeInput}
            />
          </View>
        </View>
        
        <View className={styles.formItem}>
          <Text className={styles.formLabel}>设备名称</Text>
          <View className={styles.formContent}>
            <Text className={classnames(styles.inputBox, !assetName && styles.placeholder)}>
              {assetName || '扫描后自动填充'}
            </Text>
          </View>
        </View>
      </View>

      <View className={styles.formSection}>
        <View className={styles.sectionTitle}>
          <Text className={styles.titleIcon}>📝</Text>
          <Text>故障信息</Text>
        </View>
        
        <View className={styles.formItem}>
          <Text className={styles.formLabel}>
            <Text className={styles.required}>*</Text>
            故障现象
          </Text>
          <View className={styles.formContent}>
            <Textarea
              className={styles.textareaBox}
              placeholder="请详细描述设备故障现象、发生时间、影响范围等"
              value={faultDescription}
              onInput={(e) => setFaultDescription(e.detail.value)}
              maxlength={500}
              showConfirmBar={false}
              autoHeight
            />
          </View>
        </View>
        
        <View className={styles.formItem}>
          <Text className={styles.formLabel}>
            <Text className={styles.required}>*</Text>
            紧急程度
          </Text>
          <View className={styles.formContent}>
            <View className={styles.urgencySelector}>
              {urgencyOptions.map(opt => (
                <View
                  key={opt.key}
                  className={classnames(
                    styles.urgencyItem,
                    urgency === opt.key && styles[opt.className]
                  )}
                  onClick={() => setUrgency(opt.key as UrgencyLevel)}
                >
                  <View
                    className={styles.urgencyDot}
                    style={{ backgroundColor: opt.color }}
                  ></View>
                  <Text>{opt.label}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </View>

      <View className={styles.formSection}>
        <View className={styles.sectionTitle}>
          <Text className={styles.titleIcon}>📸</Text>
          <Text>证据补充</Text>
        </View>
        
        <View className={styles.uploadSection}>
          <View className={styles.uploadGrid}>
            {images.map((img, index) => (
              <View key={index} className={styles.uploadItem}>
                <Image className={styles.uploadImage} src={img} mode="aspectFill" />
                <View className={styles.deleteBtn} onClick={() => handleDeleteImage(index)}>
                  <Text>×</Text>
                </View>
              </View>
            ))}
            {images.length < 9 && (
              <View className={styles.uploadBtn} onClick={handleChooseImage}>
                <Text className={styles.uploadIcon}>📷</Text>
                <Text className={styles.uploadText}>添加照片</Text>
              </View>
            )}
          </View>
        </View>
        
        <View className={styles.formItem}>
          <Text className={styles.formLabel}>语音描述</Text>
          <View className={styles.formContent}>
            <View className={styles.audioRecorder}>
              <View
                className={classnames(styles.recordBtn, isRecording && styles.recording)}
                onClick={handleRecord}
              >
                <Text>{isRecording ? '⏹' : '🎤'}</Text>
              </View>
              <View className={styles.recordInfo}>
                <Text className={styles.recordStatus}>
                  {isRecording ? '正在录音...' : '点击录制语音描述'}
                </Text>
                <Text className={styles.recordTime}>
                  {isRecording ? `已录制 ${recordTime}s` : '最长60秒'}
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      <View className={styles.submitBar}>
        <Button className={styles.submitBtn} onClick={handleSubmit}>
          提交报修
        </Button>
      </View>
    </View>
  )
}

export default RepairPage
