// pages/info/info.ts
const app = getApp<IAppOption>()

Page({
  data: {
    birthday: '',
    gender: 0,
    city: '',
    question: '',
    canSubmit: false
  },
  onLoad() {
    
  },
  onBirthdayChange(e: any) {
    this.setData({
      birthday: e.detail.value
    })
    this.checkCanSubmit()
  },
  selectGender(e: any) {
    this.setData({
      gender: parseInt(e.currentTarget.dataset.gender)
    })
    this.checkCanSubmit()
  },
  onCityInput(e: any) {
    this.setData({
      city: e.detail.value.trim()
    })
    this.checkCanSubmit()
  },
  onQuestionInput(e: any) {
    this.setData({
      question: e.detail.value.trim()
    })
    this.checkCanSubmit()
  },
  checkCanSubmit() {
    const { birthday, gender, city, question } = this.data
    const canSubmit = !!birthday && !!gender && !!city && !!question
    this.setData({
      canSubmit
    })
  },
  onSubmit() {
    // 保存用户信息
    const userInfo = {
      birthday: this.data.birthday,
      gender: this.data.gender,
      city: this.data.city,
      question: this.data.question
    }
    app.globalData.userInfo = {
      ...app.globalData.userInfo,
      ...userInfo
    }
    // 跳转到占卜结果页面
    wx.navigateTo({
      url: '/pages/result/result'
    })
  }
})