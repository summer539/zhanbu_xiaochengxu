// pages/login/login.ts
const app = getApp<IAppOption>()

Page({
  data: {

  },
  onLoad() {
    
  },
  onGetUserInfo(e: any) {
    if (e.detail.userInfo) {
      // 保存用户信息
      app.globalData.userInfo = e.detail.userInfo
      // 跳转到信息输入页面
      wx.redirectTo({
        url: '/pages/info/info'
      })
    } else {
      wx.showToast({
        title: '需要授权才能继续',
        icon: 'none'
      })
    }
  }
})