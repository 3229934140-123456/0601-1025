import type { SparePart } from '@/types'

export const spareParts: SparePart[] = [
  {
    id: '1',
    name: '主轴轴承',
    code: 'BEAR-001',
    category: '传动件',
    specification: '6205-2RS',
    unit: '个',
    stock: 25,
    minStock: 10,
    price: 128.00,
    imageUrl: 'https://picsum.photos/id/3/200/200'
  },
  {
    id: '2',
    name: '密封环',
    code: 'SEAL-001',
    category: '密封件',
    specification: 'φ80mm',
    unit: '个',
    stock: 50,
    minStock: 20,
    price: 25.00,
    imageUrl: 'https://picsum.photos/id/1/200/200'
  },
  {
    id: '3',
    name: '保护镜片',
    code: 'LENS-001',
    category: '光学元件',
    specification: 'φ20mm',
    unit: '片',
    stock: 15,
    minStock: 5,
    price: 320.00,
    imageUrl: 'https://picsum.photos/id/8/200/200'
  },
  {
    id: '4',
    name: '动力电池组',
    code: 'BATT-001',
    category: '电气件',
    specification: '48V/500Ah',
    unit: '组',
    stock: 3,
    minStock: 2,
    price: 12800.00,
    imageUrl: 'https://picsum.photos/id/9/200/200'
  },
  {
    id: '5',
    name: '液压油',
    code: 'OIL-001',
    category: '润滑油',
    specification: '46#抗磨液压油 18L',
    unit: '桶',
    stock: 12,
    minStock: 5,
    price: 450.00,
    imageUrl: 'https://picsum.photos/id/2/200/200'
  },
  {
    id: '6',
    name: 'PLC控制器',
    code: 'PLC-001',
    category: '电气件',
    specification: 'S7-1200',
    unit: '台',
    stock: 5,
    minStock: 3,
    price: 2800.00,
    imageUrl: 'https://picsum.photos/id/6/200/200'
  },
  {
    id: '7',
    name: '传感器',
    code: 'SENS-001',
    category: '电气件',
    specification: '接近开关 φ12mm',
    unit: '个',
    stock: 30,
    minStock: 15,
    price: 85.00,
    imageUrl: 'https://picsum.photos/id/119/200/200'
  },
  {
    id: '8',
    name: '三角皮带',
    code: 'BELT-001',
    category: '传动件',
    specification: 'B型 1500mm',
    unit: '条',
    stock: 20,
    minStock: 10,
    price: 45.00,
    imageUrl: 'https://picsum.photos/id/160/200/200'
  },
  {
    id: '9',
    name: '空气滤芯',
    code: 'FILT-001',
    category: '过滤件',
    specification: '空压机专用',
    unit: '个',
    stock: 8,
    minStock: 10,
    price: 180.00,
    imageUrl: 'https://picsum.photos/id/201/200/200'
  },
  {
    id: '10',
    name: '齿轮油',
    code: 'OIL-002',
    category: '润滑油',
    specification: '220#工业齿轮油 18L',
    unit: '桶',
    stock: 6,
    minStock: 4,
    price: 520.00,
    imageUrl: 'https://picsum.photos/id/160/200/200'
  }
]

export const sparePartCategories = [
  { key: 'all', name: '全部' },
  { key: '传动件', name: '传动件' },
  { key: '密封件', name: '密封件' },
  { key: '电气件', name: '电气件' },
  { key: '润滑油', name: '润滑油' },
  { key: '光学元件', name: '光学元件' },
  { key: '过滤件', name: '过滤件' }
]

export function getSparePartsByCategory(category: string): SparePart[] {
  if (!category || category === 'all') return spareParts
  return spareParts.filter(part => part.category === category)
}

export function getLowStockParts(): SparePart[] {
  return spareParts.filter(part => part.stock <= part.minStock)
}
