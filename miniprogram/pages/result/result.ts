// pages/result/result.ts
const app = getApp<IAppOption>()

// 配置信息 - 需要用户填写自己的API信息
const CONFIG = {
  API_URL: 'https://api.coze.cn/v1/workflow/run',
  ACCESS_TOKEN: 'pat_B3dBG8IrMq7TRSP8EEtgc7lZT1X0ZFD9sPEn0tfUKkmg9wyzanNgPuVXn1saUL1Z', // 请替换为你的访问令牌
  WORKFLOW_ID: '7632721579781111846', // 请替换为你的工作流ID
  BOT_ID: '7634472680170897462' // 请替换为你的智能体ID（如果需要）
}

// 22张大阿卡那塔罗牌映射表
const TAROT_CARDS = [
  { id: 0, name: '愚人', keywords: ['愚人', '愚者'] },
  { id: 1, name: '魔术师', keywords: ['魔术师'] },
  { id: 2, name: '女祭司', keywords: ['女祭司', '女教皇'] },
  { id: 3, name: '皇后', keywords: ['皇后'] },
  { id: 4, name: '皇帝', keywords: ['皇帝'] },
  { id: 5, name: '教皇', keywords: ['教皇', '祭司', '大祭司'] },
  { id: 6, name: '恋人', keywords: ['恋人', '爱人'] },
  { id: 7, name: '战车', keywords: ['战车'] },
  { id: 8, name: '力量', keywords: ['力量'] },
  { id: 9, name: '隐士', keywords: ['隐士'] },
  { id: 10, name: '命运之轮', keywords: ['命运之轮', '命运轮'] },
  { id: 11, name: '正义', keywords: ['正义'] },
  { id: 12, name: '倒吊人', keywords: ['倒吊人'] },
  { id: 13, name: '死亡', keywords: ['死亡', '死神'] },
  { id: 14, name: '节制', keywords: ['节制'] },
  { id: 15, name: '恶魔', keywords: ['恶魔'] },
  { id: 16, name: '高塔', keywords: ['高塔'] },
  { id: 17, name: '星星', keywords: ['星星'] },
  { id: 18, name: '月亮', keywords: ['月亮'] },
  { id: 19, name: '太阳', keywords: ['太阳'] },
  { id: 20, name: '审判', keywords: ['审判'] },
  { id: 21, name: '世界', keywords: ['世界'] }
]

// 根据牌名查找塔罗牌信息
function findTarotCard(cardName: string) {
  const normalizedName = cardName.replace(/\s+/g, '').replace(/(正位|逆位)$/, '').trim()
  console.log('查找塔罗牌:', normalizedName)
  
  for (const card of TAROT_CARDS) {
    for (const keyword of card.keywords) {
      if (normalizedName.includes(keyword) || keyword.includes(normalizedName)) {
        console.log('找到匹配:', card)
        return card
      }
    }
  }
  console.log('未找到匹配的塔罗牌')
  return null
}

Page({
  data: {
    loading: true,
    loadingText: '正在为您占卜...',
    selectedCards: [],
    result: null
  },
  onLoad() {
    this.divine()
  },
  divine() {
    this.setData({
      loading: true,
      loadingText: '正在为您占卜...',
      selectedCard: null,
      result: null
    })
    
    // 检查配置是否完成
    if (!CONFIG.ACCESS_TOKEN || !CONFIG.WORKFLOW_ID || !CONFIG.BOT_ID) {
      wx.showModal({
        title: '配置提示',
        content: '请先在代码中配置ACCESS_TOKEN、WORKFLOW_ID和BOT_ID',
        showCancel: false,
        success: () => {
          wx.navigateBack()
        }
      })
      return
    }

    // 获取用户输入的信息
    const userInfo = app.globalData.userInfo
    console.log('=== 完整userInfo信息 ===')
    console.log('userInfo:', JSON.stringify(userInfo, null, 2))
    
    if (!userInfo || !userInfo.birthday || !userInfo.gender || !userInfo.city || !userInfo.question) {
      console.error('信息不完整检查失败:')
      console.error('userInfo存在:', !!userInfo)
      console.error('birthday存在:', !!userInfo?.birthday)
      console.error('gender存在:', !!userInfo?.gender)
      console.error('city存在:', !!userInfo?.city)
      console.error('question存在:', !!userInfo?.question)
      wx.showToast({
        title: '信息不完整，请重新填写',
        icon: 'none'
      })
      wx.navigateBack()
      return
    }

    // 构造请求参数
    const parameters = {
      sex: userInfo.gender === 1 ? '男' : '女',
      birthday: userInfo.birthday,
      city: userInfo.city,
      query: userInfo.question
    }

    // 输出详细调试信息
    console.log('=== 占卜请求调试信息 ===')
    console.log('API URL:', CONFIG.API_URL)
    console.log('Workflow ID:', CONFIG.WORKFLOW_ID)
    console.log('Bot ID:', CONFIG.BOT_ID)
    console.log('Access Token 长度:', CONFIG.ACCESS_TOKEN.length)
    console.log('userInfo各字段值:')
    console.log('  - birthday:', userInfo.birthday, typeof userInfo.birthday)
    console.log('  - gender:', userInfo.gender, typeof userInfo.gender)
    console.log('  - city:', userInfo.city, typeof userInfo.city)
    console.log('  - question:', userInfo.question, typeof userInfo.question)
    console.log('最终请求参数:', JSON.stringify(parameters, null, 2))

    // 构造请求数据（同步模式）
    const requestData: any = {
      workflow_id: CONFIG.WORKFLOW_ID,
      bot_id: CONFIG.BOT_ID,
      parameters: parameters
    }

    console.log('完整请求数据:', requestData)

    // 同步执行工作流
    wx.request({
      url: CONFIG.API_URL,
      method: 'POST',
      timeout: 60000,
      header: {
        'Authorization': `Bearer ${CONFIG.ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      },
      data: requestData,
      success: (res) => {
        console.log('=== 工作流执行完成 ===')
        console.log('状态码:', res.statusCode)
        console.log('响应数据:', res.data)
        
        const data = res.data as any
        if (data.code === 0 && data.data) {
          // 处理不同的返回结构：
          // 1. Coze API直接把完整JSON输出放在data.data上（你的新配置）
          // 2. output在data.data内部的情况（旧配置）
          let outputContent: string
          if (typeof data.data === 'string') {
            // 直接返回字符串内容，可能是完整的JSON（你的新配置）
            outputContent = data.data
          } else if (typeof data.data === 'object' && data.data.output) {
            // output在data.data内部的情况
            outputContent = data.data.output
          } else if (typeof data.data === 'object') {
            // data.data本身就是JSON对象，直接序列化后处理
            outputContent = JSON.stringify(data.data)
          } else {
            console.error('API返回结果格式不正确:', data)
            let errorMsg = `API返回结果格式不正确，请检查工作流配置`
            wx.showModal({
              title: '占卜失败',
              content: errorMsg,
              showCancel: false
            })
            this.setData({
              loading: false
            })
            return
          }
          this.handleResult(outputContent)
        } else {
          console.error('API返回错误:', data)
          let errorMsg = `API返回错误: ${data.msg || '未知错误'}\n\n错误码: ${data.code}`
          wx.showModal({
            title: '占卜失败',
            content: errorMsg,
            showCancel: false
          })
          this.setData({
            loading: false
          })
        }
      },
      fail: (err) => {
        console.error('=== 请求失败详细信息 ===')
        console.error('错误对象:', JSON.stringify(err, null, 2))
        console.error('错误码:', err.errno)
        console.error('错误信息:', err.errMsg)
        
        let errorMsg = `网络请求失败: ${err.errMsg || '未知错误'}\n\n请检查：\n1. 在微信开发者工具 → 详情 → 本地设置 → 勾选 "不校验合法域名"\n2. 确认ACCESS_TOKEN和WORKFLOW_ID配置正确\n3. 检查网络连接是否正常`
        
        if (err.errno === -1) {
          errorMsg += '\n\n当前错误提示域名验证失败，请先勾选"不校验合法域名"选项测试'
        }
        
        wx.showModal({
          title: '网络错误',
          content: errorMsg,
          showCancel: false
        })
        this.setData({
          loading: false
        })
      }
    })
  },
  // 处理最终结果
  handleResult(output: string) {
    console.log('=== 获取最终结果 ===')
    console.log('输出内容:', output)
    
    try {
      // 尝试解析JSON
      const result = JSON.parse(output)
      console.log('解析后的JSON结果:', result)
      
      // 检查是否包含三张牌信息
      let selectedCards = []
      if (result.tarolist && Array.isArray(result.tarolist)) {
        // 如果JSON中包含tarolist数组（用户的新格式），直接使用
        console.log('找到tarolist数组，长度:', result.tarolist.length)
        console.log('tarolist原始数据:', JSON.stringify(result.tarolist, null, 2))
        selectedCards = result.tarolist.map((cardInfo: any, index: number) => {
          console.log(`=== 处理tarolist第${index + 1}张卡牌信息 ===`)
          console.log('原始cardInfo:', JSON.stringify(cardInfo, null, 2))
          console.log('cardInfo所有字段:', Object.keys(cardInfo))
          
          const cardName = cardInfo.name_cn || cardInfo.name || ''
          console.log('提取到的牌名:', cardName)
          
          const tarotCard = findTarotCard(cardName)
          console.log('匹配到的塔罗牌:', tarotCard)
          
          // 尝试更多可能的URL字段名
          let imageUrl = ''
          if (cardInfo.url) {
            imageUrl = cardInfo.url
            console.log('从cardInfo.url获取到URL:', imageUrl)
          } else if (cardInfo.image) {
            imageUrl = cardInfo.image
            console.log('从cardInfo.image获取到URL:', imageUrl)
          } else if (cardInfo.img) {
            imageUrl = cardInfo.img
            console.log('从cardInfo.img获取到URL:', imageUrl)
          } else if (cardInfo.pic) {
            imageUrl = cardInfo.pic
            console.log('从cardInfo.pic获取到URL:', imageUrl)
          } else if (cardInfo.photo) {
            imageUrl = cardInfo.photo
            console.log('从cardInfo.photo获取到URL:', imageUrl)
          }
          
          console.log('最终确定的imageUrl:', imageUrl)
          
          const position = cardInfo.type || cardInfo.position || '正位'
          console.log('提取到的位置:', position)
          
          let processedCard = {
            id: tarotCard?.id || 0,
            name: cardName,
            upright: position !== '逆位',
            position: position,
            image: imageUrl
          }
          console.log('处理完成的卡牌:', JSON.stringify(processedCard, null, 2))
          return processedCard
        }).filter(card => card.name)
        console.log('tarolist处理完成，最终selectedCards:', JSON.stringify(selectedCards, null, 2))
      } else if (result.cards && Array.isArray(result.cards)) {
        // 如果JSON中已经包含cards数组，直接使用
        selectedCards = result.cards.map((cardInfo: any) => {
          console.log('处理cards卡牌信息:', cardInfo)
          const tarotCard = findTarotCard(cardInfo.name)
          // 直接使用API返回的url字段，不使用本地图片
          const imageUrl = cardInfo.url || cardInfo.image || ''
          let processedCard = {
            id: tarotCard?.id || 0,
            name: cardInfo.name,
            upright: cardInfo.upright !== false,
            position: cardInfo.position || (cardInfo.upright !== false ? '正位' : '逆位'),
            image: imageUrl
          }
          console.log('处理完成的卡牌:', processedCard)
          return processedCard
        }).filter(card => card.name)
      } else if (result.card1 || result.card2 || result.card3) {
        // 分三个字段存储的情况，检查是否包含完整信息
        const cardInfos = [result.card1, result.card2, result.card3].filter(Boolean)
        selectedCards = cardInfos.map(cardInfo => {
          if (typeof cardInfo === 'object' && cardInfo.name) {
            // 对象格式，包含name和url
            let processedCard = {
              id: findTarotCard(cardInfo.name)?.id || 0,
              name: cardInfo.name,
              upright: cardInfo.upright !== false,
              position: cardInfo.position || (cardInfo.upright !== false ? '正位' : '逆位'),
              image: cardInfo.url || ''
            }
            return processedCard
          } else {
            // 字符串格式，只有牌名
            const cardName = typeof cardInfo === 'string' ? cardInfo : JSON.stringify(cardInfo)
            const tarotCard = findTarotCard(cardName)
            if (!tarotCard) return null
            return {
              ...tarotCard,
              upright: !cardName.includes('逆位'),
              position: cardName.includes('逆位') ? '逆位' : '正位',
              image: ''
            }
          }
        }).filter(Boolean)
      } else {
        // 从文本中提取三张牌
        selectedCards = this.extractCardsFromText(output)
      }
      
      console.log('提取到的选中牌:', selectedCards)
      
      this.setData({
        loading: false,
        selectedCards: selectedCards,
        result: {
          meaning: result.meaning || result.content || output,
          advice: result.advice || ''
        }
      })
    } catch (e) {
      console.log('JSON解析失败，从文本提取牌信息:', e)
      // 从文本中提取三张牌
      const selectedCards = this.extractCardsFromText(output)
      console.log('从文本提取到的牌:', selectedCards)
      
      // 如果解析不到三张牌，直接展示文本
      this.setData({
        loading: false,
        selectedCards: selectedCards,
        result: {
          meaning: output,
          advice: ''
        }
      })
    }
  },
  
  // 从文本中提取三张塔罗牌
  extractCardsFromText(text: string) {
    const cards = []
    
    // 遍历所有塔罗牌，查找出现在文本中的牌名
    for (const tarotCard of TAROT_CARDS) {
      for (const keyword of tarotCard.keywords) {
        if (text.includes(keyword)) {
          // 判断正逆位
          const hasReversed = text.includes(keyword + '逆位') || text.includes('逆位' + keyword)
          // 尝试从文本中提取图片URL
          let imageUrl = ''
          // 检查文本中是否包含url链接
          const urlMatch = text.match(/https?:\/\/[^\s]+\.(jpg|jpeg|png|gif|webp)/i)
          if (urlMatch) {
            imageUrl = urlMatch[0]
          }
          cards.push({
            ...tarotCard,
            name: tarotCard.name,
            upright: !hasReversed,
            position: hasReversed ? '逆位' : '正位',
            image: imageUrl
          })
          break
        }
      }
      // 只取前三张
      if (cards.length >= 3) break
    }
    
    return cards.slice(0, 3)
  },
  onReDivine() {
    wx.navigateBack()
  },
  onShare() {
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    })
  }
})