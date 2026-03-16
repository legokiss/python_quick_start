const { idiomList, idiomIndex, idiomSet } = require('./idioms')

/**
 * 游戏核心逻辑
 */
class IdiomChainGame {
  constructor() {
    this.reset()
  }

  /** 重置游戏 */
  reset() {
    this.history = []       // 已用过的成语
    this.usedSet = new Set() // 快速判断是否用过
    this.score = 0
    this.isOver = false
  }

  /** 电脑先手，随机出第一个成语 */
  computerFirst() {
    const item = idiomList[Math.floor(Math.random() * idiomList.length)]
    this.history.push({ word: item.word, explanation: item.explanation, from: 'computer' })
    this.usedSet.add(item.word)
    return item
  }

  /**
   * 玩家输入成语
   * @returns {{ success: boolean, message: string, item?: object }}
   */
  playerInput(word) {
    if (this.isOver) {
      return { success: false, message: '游戏已结束，请重新开始' }
    }

    word = word.trim()

    if (word.length < 2) {
      return { success: false, message: '请输入完整的成语（至少两个字）' }
    }

    // 检查是否是有效成语
    if (!idiomSet.has(word)) {
      return { success: false, message: `"${word}" 不在成语词典中，请换一个试试` }
    }

    // 检查是否已用过
    if (this.usedSet.has(word)) {
      return { success: false, message: `"${word}" 已经用过了，请换一个` }
    }

    // 检查是否接龙正确（首字 = 上一个成语的末字）
    if (this.history.length > 0) {
      const lastWord = this.history[this.history.length - 1].word
      const lastChar = lastWord[lastWord.length - 1]
      if (word[0] !== lastChar) {
        return { success: false, message: `需要以"${lastChar}"字开头的成语` }
      }
    }

    // 玩家出招成功
    const playerItem = idiomList.find(i => i.word === word)
    this.history.push({ word, explanation: playerItem.explanation, from: 'player' })
    this.usedSet.add(word)
    this.score++

    // 电脑接龙
    const computerResult = this._computerRespond(word)
    if (!computerResult) {
      this.isOver = true
      return {
        success: true,
        message: '你赢了！电脑接不上来了！',
        playerItem,
        computerItem: null,
        gameOver: true,
        playerWin: true
      }
    }

    return {
      success: true,
      message: '',
      playerItem,
      computerItem: computerResult
    }
  }

  /**
   * 电脑根据末字自动接龙
   * @returns {object|null}
   */
  _computerRespond(playerWord) {
    const lastChar = playerWord[playerWord.length - 1]
    const candidates = idiomIndex[lastChar]

    if (!candidates) return null

    // 过滤已用过的
    const available = candidates.filter(item => !this.usedSet.has(item.word))
    if (available.length === 0) return null

    // 随机选一个
    const pick = available[Math.floor(Math.random() * available.length)]
    this.history.push({ word: pick.word, explanation: pick.explanation, from: 'computer' })
    this.usedSet.add(pick.word)
    return pick
  }

  /** 获取提示：告诉玩家需要以什么字开头 */
  getHint() {
    if (this.history.length === 0) return null
    const lastWord = this.history[this.history.length - 1].word
    const lastChar = lastWord[lastWord.length - 1]
    const candidates = idiomIndex[lastChar]
    const available = candidates
      ? candidates.filter(item => !this.usedSet.has(item.word))
      : []
    return {
      lastChar,
      availableCount: available.length,
      hint: available.length > 0 ? available[0].word[0] + available[0].word[1] + '...' : null
    }
  }
}

module.exports = { IdiomChainGame }
