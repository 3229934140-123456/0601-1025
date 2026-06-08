export default defineAppConfig({
  pages: [
    'pages/home/index',
    'pages/repair/index',
    'pages/workorder/index',
    'pages/inspection/index',
    'pages/mine/index',
    'pages/spareparts/index',
    'pages/knowledge/index',
    'pages/workorder-detail/index',
    'pages/knowledge-detail/index',
    'pages/inspection-detail/index',
    'pages/history-orders/index',
    'pages/overdue-orders/index',
    'pages/statistics/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#165DFF',
    navigationBarTitleText: '资产维修',
    navigationBarTextStyle: 'white'
  },
  tabBar: {
    color: '#86909C',
    selectedColor: '#165DFF',
    backgroundColor: '#FFFFFF',
    borderStyle: 'black',
    list: [
      {
        pagePath: 'pages/home/index',
        text: '首页'
      },
      {
        pagePath: 'pages/repair/index',
        text: '报修'
      },
      {
        pagePath: 'pages/workorder/index',
        text: '工单'
      },
      {
        pagePath: 'pages/inspection/index',
        text: '巡检'
      },
      {
        pagePath: 'pages/mine/index',
        text: '我的'
      }
    ]
  }
})
