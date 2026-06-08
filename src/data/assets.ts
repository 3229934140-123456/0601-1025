import type { Asset } from '@/types'

export const assets: Asset[] = [
  {
    id: '1',
    name: '数控车床A-01',
    code: 'NC-LATHE-001',
    category: '数控设备',
    location: '机加工车间A区',
    status: 'fault',
    purchaseDate: '2021-03-15',
    imageUrl: 'https://picsum.photos/id/3/200/200'
  },
  {
    id: '2',
    name: '注塑机B-03',
    code: 'INJ-MOLD-003',
    category: '注塑设备',
    location: '注塑车间B区',
    status: 'maintenance',
    purchaseDate: '2020-08-20',
    imageUrl: 'https://picsum.photos/id/8/200/200'
  },
  {
    id: '3',
    name: '中央空调机组',
    code: 'HVAC-001',
    category: '暖通设备',
    location: '办公楼楼顶',
    status: 'normal',
    purchaseDate: '2019-06-10',
    imageUrl: 'https://picsum.photos/id/9/200/200'
  },
  {
    id: '4',
    name: '激光切割机',
    code: 'LASER-CUT-002',
    category: '切割设备',
    location: '钣金车间',
    status: 'normal',
    purchaseDate: '2022-01-05',
    imageUrl: 'https://picsum.photos/id/1/200/200'
  },
  {
    id: '5',
    name: '流水线输送带',
    code: 'CONVEYOR-001',
    category: '输送设备',
    location: '装配车间',
    status: 'fault',
    purchaseDate: '2020-11-18',
    imageUrl: 'https://picsum.photos/id/6/200/200'
  },
  {
    id: '6',
    name: '空压机',
    code: 'AIR-COMP-001',
    category: '动力设备',
    location: '动力车间',
    status: 'maintenance',
    purchaseDate: '2019-09-25',
    imageUrl: 'https://picsum.photos/id/119/200/200'
  },
  {
    id: '7',
    name: '电梯1号',
    code: 'ELEVATOR-001',
    category: '起重运输',
    location: '办公楼1号',
    status: 'normal',
    purchaseDate: '2018-12-01',
    imageUrl: 'https://picsum.photos/id/160/200/200'
  },
  {
    id: '8',
    name: '数控铣床B-02',
    code: 'NC-MILL-002',
    category: '数控设备',
    location: '机加工车间B区',
    status: 'fault',
    purchaseDate: '2021-05-12',
    imageUrl: 'https://picsum.photos/id/2/200/200'
  },
  {
    id: '9',
    name: '电动叉车',
    code: 'FORKLIFT-003',
    category: '仓储设备',
    location: '仓储中心',
    status: 'normal',
    purchaseDate: '2022-03-08',
    imageUrl: 'https://picsum.photos/id/201/200/200'
  },
  {
    id: '10',
    name: '包装机',
    code: 'PACK-001',
    category: '包装设备',
    location: '包装车间',
    status: 'fault',
    purchaseDate: '2021-07-22',
    imageUrl: 'https://picsum.photos/id/160/200/200'
  }
]

export function getAssetByCode(code: string): Asset | undefined {
  return assets.find(asset => asset.code === code)
}
