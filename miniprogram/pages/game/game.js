const { IdiomChainGame } = require('../../utils/game')

Page({
  data: {
    history: [],
    score: 0,
    round: 1,
    inputValue: '',
    hintChar: '',
    isOver: false,
    playerWin: false,
    scrollToId: '',
    toastMsg: '',
    inputFocus: false
  },

  game: null,

  onLoad() {
    this.game = new IdiomChainGame()
    this.startRound()
  },

  /** 电脑先手出题 */
  startRound() {
    const item = this.game.computerFirst()
    const history = [{
      word: item.word,
      explanation: item.explanation,
      from: 'computer'
    }]
    const lastChar = item.word[item.word.length - 1]
    this.setData({
      history,
      hintChar: lastChar,
      inputFocus: true
    })
    this.scrollToBottom()
  },

  /** 输入事件 */
  onInput(e) {
    this.setData({ inputValue: e.detail.value })
  },

  /** 提交成语 */
  onSubmit() {
    const word = this.data.inputValue.trim()
    if (!word) {
      this.showToast('请输入一个成语')
      return
    }

    const result = this.game.playerInput(word)

    if (!result.success) {
      this.showToast(result.message)
      return
    }

    // 添加玩家消息
    const history = this.data.history.slice()
    history.push({
      word: result.playerItem.word,
      explanation: result.playerItem.explanation,
      from: 'player'
    })

    if (result.gameOver && result.playerWin) {
      // 玩家赢了
      this.setData({
        history,
        score: this.game.score,
        isOver: true,
        playerWin: true,
        inputValue: '',
        hintChar: ''
      })
      this.saveBestScore()
      this.scrollToBottom()
      return
    }

    // 添加电脑回应
    if (result.computerItem) {
      history.push({
        word: result.computerItem.word,
        explanation: result.computerItem.explanation,
        from: 'computer'
      })
    }

    const lastWord = history[history.length - 1].word
    const lastChar = lastWord[lastWord.length - 1]

    this.setData({
      history,
      score: this.game.score,
      round: this.game.score + 1,
      inputValue: '',
      hintChar: lastChar,
      inputFocus: true
    })

    this.scrollToBottom()
  },

  /** 提示功能 */
  onHint() {
    const hint = this.game.getHint()
    if (!hint) {
      this.showToast('暂无提示')
      return
    }
    if (hint.hint) {
      this.showToast(`试试 "${hint.hint}"（共${hint.availableCount}个可选）`)
    } else {
      this.showToast(`以"${hint.lastChar}"开头的成语已用完，你赢了！`)
    }
  },

  /** 认输 */
  onGiveUp() {
    wx.showModal({
      title: '确认认输？',
      content: `当前得分 ${this.game.score} 轮，确定要认输吗？`,
      success: (res) => {
        if (res.confirm) {
          this.setData({
            isOver: true,
            playerWin: false
          })
          this.saveBestScore()
          this.scrollToBottom()
        }
      }
    })
  },

  /** 再来一局 */
  onRestart() {
    this.game.reset()
    this.setData({
      history: [],
      score: 0,
      round: 1,
      inputValue: '',
      hintChar: '',
      isOver: false,
      playerWin: false
    })
    this.startRound()
  },

  /** 返回首页 */
  onBack() {
    wx.navigateBack()
  },

  /** 保存最佳成绩 */
  saveBestScore() {
    const best = wx.getStorageSync('bestScore') || 0
    if (this.game.score > best) {
      wx.setStorageSync('bestScore', this.game.score)
    }
  },

  /** 滚动到底部 */
  scrollToBottom() {
    setTimeout(() => {
      this.setData({ scrollToId: 'chat-bottom' })
    }, 100)
  },

  /** 显示提示消息 */
  showToast(msg) {
    this.setData({ toastMsg: msg })
    setTimeout(() => {
      this.setData({ toastMsg: '' })
    }, 2000)
  }
})
