const app = getApp()

Page({
  data: {
    bestScore: 0
  },

  onShow() {
    const bestScore = wx.getStorageSync('bestScore') || 0
    this.setData({ bestScore })
  },

  startGame() {
    wx.navigateTo({ url: '/pages/game/game' })
  }
})
