const App = {
  state: {
    user: null,
    page: 'login',
    coins: 0,
    level: 1,
    exp: 0,
    plots: [],
    livestock: [],
    inventory: [],
    crops: [],
    chat: [],
    merchants: [],
    products: [],
    animals: [],
    currentPlot: 0,
    notifications: []
  },

  init() {
    this.load()
    if (this.state.user) {
      this.state.page = 'farm'
      this.render()
    } else {
      this.render()
    }
    this.startGameLoop()
  },

  save() {
    try {
      localStorage.setItem('farm2_data', JSON.stringify(this.state))
    } catch(e) {}
  },

  load() {
    try {
      const d = localStorage.getItem('farm2_data')
      if (d) {
        const parsed = JSON.parse(d)
        Object.assign(this.state, parsed)
      }
    } catch(e) {}
  },

  startGameLoop() {
    setInterval(() => {
      this.updateCrops()
      this.updateLivestock()
      this.renderFarm()
    }, 1000)
  },

  updateCrops() {
    const now = Date.now()
    this.state.plots.forEach(plot => {
      if (plot.planted && plot.crop) {
        const elapsed = (now - plot.plantedAt) / 1000
        const totalTime = plot.crop.time
        plot.growth = Math.min(100, (elapsed / totalTime) * 100)
        if (plot.growth >= 100 && !plot.ready) {
          plot.ready = true
          this.notify(`${plot.crop.name} 已成熟！`)
        }
      }
    })
  },

  updateLivestock() {
    const now = Date.now()
    this.state.livestock.forEach(animal => {
      if (animal.alive) {
        const elapsed = (now - animal.lastFed) / 1000
        animal.hunger = Math.max(0, 100 - elapsed * 0.5)
        if (animal.hunger <= 0) animal.alive = false
        
        if (animal.hunger > 50) {
          const prodElapsed = (now - animal.lastProduced) / 1000
          if (prodElapsed >= animal.produceInterval) {
            this.state.inventory.push({ name: animal.product, icon: animal.productIcon })
            animal.lastProduced = now
            this.notify(`${animal.name} 產出了 ${animal.product}！`)
          }
        }
      }
    })
  },

  notify(msg) {
    this.state.notifications.push({ msg, time: Date.now(), id: Math.random() })
    setTimeout(() => {
      this.state.notifications = this.state.notifications.filter(n => n.msg !== msg)
      this.renderNotifications()
    }, 3000)
    this.renderNotifications()
  },

  navigate(page) {
    this.state.page = page
    this.render()
  },

  render() {
    const app = document.getElementById('app')
    switch(this.state.page) {
      case 'login': this.renderLogin(app); break
      case 'register': this.renderRegister(app); break
      case 'farm': this.renderFarmPage(app); break
      case 'market': this.renderMarketPage(app); break
      case 'chat': this.renderChatPage(app); break
      case 'shop': this.renderShopPage(app); break
      case 'merchant': this.renderMerchantPage(app); break
      case 'merchant-register': this.renderMerchantRegister(app); break
      default: this.renderFarmPage(app)
    }
  },

  renderLogin(container) {
    container.innerHTML = `
      <div class="page login-page">
        <div class="login-bg"></div>
        <div class="login-card animate-in">
          <div class="login-logo">
            <svg viewBox="0 0 100 100" width="80" height="80">
              <circle cx="50" cy="50" r="45" fill="#4CAF50"/>
              <path d="M30 55 Q50 25 70 55" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
              <path d="M35 60 Q50 35 65 60" fill="none" stroke="#81C784" stroke-width="3" stroke-linecap="round"/>
              <rect x="42" y="62" width="16" height="12" rx="3" fill="#8B4513"/>
              <rect x="40" y="74" width="20" height="4" rx="2" fill="#6D4C41"/>
              <circle cx="50" cy="44" r="6" fill="#FFC107"/>
              <circle cx="50" cy="41" r="3" fill="#FFF9C4"/>
              <rect x="46" y="32" width="8" height="16" rx="4" fill="#5D4037"/>
            </svg>
          </div>
          <h1 class="login-title">Farm2 農場物語</h1>
          <p class="login-subtitle">一起來經營你的夢想農場！</p>
          <div class="form-group">
            <input type="text" id="loginUser" placeholder="使用者名稱" class="input-field">
          </div>
          <div class="form-group">
            <input type="password" id="loginPass" placeholder="密碼" class="input-field">
          </div>
          <button class="btn btn-primary" onclick="App.handleLogin()">登入</button>
          <p class="form-link">還沒有帳號？<a href="#" onclick="App.navigate('register')">註冊</a></p>
          <div id="loginError" class="error-msg"></div>
        </div>
      </div>
    `
    setTimeout(() => document.querySelector('.login-card')?.classList.add('show'), 50)
  },

  renderRegister(container) {
    container.innerHTML = `
      <div class="page login-page">
        <div class="login-bg"></div>
        <div class="login-card animate-in">
          <div class="login-logo">
            <svg viewBox="0 0 100 100" width="70" height="70">
              <rect x="20" y="30" width="60" height="50" rx="8" fill="#66BB6A"/>
              <rect x="28" y="38" width="44" height="34" rx="4" fill="#fff"/>
              <path d="M35 55 L45 65 L65 45" fill="none" stroke="#4CAF50" stroke-width="4" stroke-linecap="round"/>
            </svg>
          </div>
          <h2>註冊帳號</h2>
          <div class="form-group">
            <input type="text" id="regUser" placeholder="使用者名稱" class="input-field">
          </div>
          <div class="form-group">
            <input type="password" id="regPass" placeholder="密碼" class="input-field">
          </div>
          <div class="form-group">
            <input type="password" id="regPass2" placeholder="確認密碼" class="input-field">
          </div>
          <button class="btn btn-primary" onclick="App.handleRegister()">註冊</button>
          <p class="form-link">已有帳號？<a href="#" onclick="App.navigate('login')">登入</a></p>
          <div id="regError" class="error-msg"></div>
        </div>
      </div>
    `
    setTimeout(() => document.querySelector('.login-card')?.classList.add('show'), 50)
  },

  handleLogin() {
    const user = document.getElementById('loginUser').value.trim()
    const pass = document.getElementById('loginPass').value.trim()
    const err = document.getElementById('loginError')
    if (!user || !pass) { err.textContent = '請填寫所有欄位'; return }
    const accounts = JSON.parse(localStorage.getItem('farm2_accounts') || '{}')
    if (!accounts[user]) { err.textContent = '帳號不存在'; return }
    if (accounts[user].password !== pass) { err.textContent = '密碼錯誤'; return }
    this.state.user = user
    this.state.coins = accounts[user].coins || 500
    this.state.level = accounts[user].level || 1
    this.state.exp = accounts[user].exp || 0
    this.state.plots = accounts[user].plots || this.defaultPlots()
    this.state.livestock = accounts[user].livestock || []
    this.state.inventory = accounts[user].inventory || []
    this.state.merchants = accounts[user].merchants || []
    this.state.products = accounts[user].products || []
    this.save()
    this.navigate('farm')
  },

  handleRegister() {
    const user = document.getElementById('regUser').value.trim()
    const pass = document.getElementById('regPass').value.trim()
    const pass2 = document.getElementById('regPass2').value.trim()
    const err = document.getElementById('regError')
    if (!user || !pass) { err.textContent = '請填寫所有欄位'; return }
    if (pass !== pass2) { err.textContent = '密碼不一致'; return }
    if (user.length < 2) { err.textContent = '使用者名稱至少2個字元'; return }
    const accounts = JSON.parse(localStorage.getItem('farm2_accounts') || '{}')
    if (accounts[user]) { err.textContent = '帳號已存在'; return }
    accounts[user] = {
      password: pass,
      coins: 500,
      level: 1,
      exp: 0,
      plots: this.defaultPlots(),
      livestock: [],
      inventory: [],
      merchants: [],
      products: []
    }
    localStorage.setItem('farm2_accounts', JSON.stringify(accounts))
    err.style.color = '#4CAF50'
    err.textContent = '註冊成功！請登入'
    setTimeout(() => this.navigate('login'), 1000)
  },

  defaultPlots() {
    const plots = []
    for (let i = 0; i < 16; i++) {
      plots.push({
        id: i,
        plowed: false,
        planted: false,
        crop: null,
        growth: 0,
        ready: false,
        plantedAt: 0,
        dry: true,
        watered: false
      })
    }
    return plots
  },

  renderFarmPage(container) {
    container.innerHTML = `
      <div class="farm-page">
        <header class="farm-header">
          <div class="header-left">
            <span class="header-title">🌾 Farm2</span>
          </div>
          <div class="header-center">
            <div class="stat-badge">
              <svg viewBox="0 0 24 24" width="16" height="16"><circle cx="12" cy="12" r="10" fill="#FFD700"/><text x="12" y="16" text-anchor="middle" font-size="10" fill="#333">$</text></svg>
              <span id="coinDisplay">${this.state.coins}</span>
            </div>
            <div class="stat-badge">
              <svg viewBox="0 0 24 24" width="16" height="16"><path d="M12 2L15 9H22L16 14L18 21L12 17L6 21L8 14L2 9H9L12 2Z" fill="#FFC107"/></svg>
              <span>Lv.${this.state.level}</span>
            </div>
          </div>
          <div class="header-right">
            <div class="avatar-circle" onclick="App.toggleMenu()">${this.state.user?.[0]?.toUpperCase() || '?'}</div>
          </div>
        </header>

        <div id="userMenu" class="user-menu hidden">
          <div class="menu-item" onclick="App.navigate('shop')">🛒 商店</div>
          <div class="menu-item" onclick="App.navigate('market')">📊 市場</div>
          <div class="menu-item" onclick="App.navigate('chat')">💬 聊天</div>
          <div class="menu-item" onclick="App.navigate('merchant')">🏪 我的商家</div>
          <div class="menu-item" onclick="App.handleLogout()">🚪 登出</div>
        </div>

        <div class="exp-bar-container">
          <div class="exp-bar">
            <div class="exp-fill" style="width:${(this.state.exp % 100)}%"></div>
          </div>
          <span class="exp-text">${this.state.exp % 100}/100</span>
        </div>

        <div class="farm-tools">
          <button class="tool-btn ${this.selectedTool === 'plow' ? 'active' : ''}" onclick="App.selectTool('plow')">
            <svg viewBox="0 0 24 24" width="24" height="24"><path d="M20 8V5L15 2H9L4 5V8L9 11V14L4 17V20L9 23H15L20 20V17L15 14V11L20 8Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 2V5L4 8" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M15 2V5L20 8" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>
            <span>犁田</span>
          </button>
          <button class="tool-btn ${this.selectedTool === 'plant' ? 'active' : ''}" onclick="App.selectTool('plant')">
            <svg viewBox="0 0 24 24" width="24" height="24"><path d="M12 2C8 2 4 6 4 10C4 14 8 18 12 22C16 18 20 14 20 10C20 6 16 2 12 2Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 8V14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M9 11H15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
            <span>種植</span>
          </button>
          <button class="tool-btn ${this.selectedTool === 'water' ? 'active' : ''}" onclick="App.selectTool('water')">
            <svg viewBox="0 0 24 24" width="24" height="24"><path d="M12 2C12 2 7 8 7 13C7 16 9 18 12 18C15 18 17 16 17 13C17 8 12 2 12 2Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 13H14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
            <span>澆水</span>
          </button>
          <button class="tool-btn ${this.selectedTool === 'harvest' ? 'active' : ''}" onclick="App.selectTool('harvest')">
            <svg viewBox="0 0 24 24" width="24" height="24"><path d="M6 18L18 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M12 6V12L18 12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
            <span>收成</span>
          </button>
          <button class="tool-btn ${this.selectedTool === 'animal' ? 'active' : ''}" onclick="App.selectTool('animal')">
            <svg viewBox="0 0 24 24" width="24" height="24"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="9" cy="11" r="1.5" fill="currentColor"/><circle cx="15" cy="11" r="1.5" fill="currentColor"/><path d="M9 15C10 16 14 16 15 15" stroke="currentColor" stroke-width="1.5" fill="none"/></svg>
            <span>牲畜</span>
          </button>
        </div>

        <div id="farmGrid" class="farm-grid"></div>

        <div class="livestock-area">
          <h3 class="section-title">🐄 牲畜區</h3>
          <div id="livestockList" class="livestock-list"></div>
        </div>

        <div id="notificationArea" class="notification-area"></div>

        <nav class="bottom-nav">
          <button class="nav-btn ${this.state.page === 'farm' ? 'active' : ''}" onclick="App.navigate('farm')">
            <svg viewBox="0 0 24 24" width="22" height="22"><path d="M3 9L12 2L21 9V20C21 20.6 20.6 21 20 21H4C3.4 21 3 20.6 3 20V9Z" fill="none" stroke="currentColor" stroke-width="2"/></svg>
            <span>農場</span>
          </button>
          <button class="nav-btn" onclick="App.navigate('shop')">
            <svg viewBox="0 0 24 24" width="22" height="22"><circle cx="10" cy="20" r="1.5" fill="currentColor"/><circle cx="18" cy="20" r="1.5" fill="currentColor"/><path d="M2 2H5L7 16H20L23 6H6" fill="none" stroke="currentColor" stroke-width="2"/></svg>
            <span>商店</span>
          </button>
          <button class="nav-btn" onclick="App.navigate('market')">
            <svg viewBox="0 0 24 24" width="22" height="22"><path d="M7 7H21L19 13H9L7 7Z" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7 7L5 3H2" fill="none" stroke="currentColor" stroke-width="2"/></svg>
            <span>市場</span>
          </button>
          <button class="nav-btn" onclick="App.navigate('chat')">
            <svg viewBox="0 0 24 24" width="22" height="22"><path d="M21 12C21 16.97 17 21 12 21C10.3 21 8.7 20.5 7.3 19.5L3 21L4.5 16.7C3.5 15.3 3 13.7 3 12C3 7.03 7 3 12 3C17 3 21 7.03 21 12Z" fill="none" stroke="currentColor" stroke-width="2"/></svg>
            <span>聊天</span>
          </button>
          <button class="nav-btn" onclick="App.navigate('merchant')">
            <svg viewBox="0 0 24 24" width="22" height="22"><rect x="3" y="3" width="18" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="2"/><text x="12" y="16" text-anchor="middle" font-size="12" fill="currentColor">M</text></svg>
            <span>商家</span>
          </button>
        </nav>
      </div>
    `
    this.renderFarm()
    this.renderLivestock()
    this.renderNotifications()
    this.setupClickOutside()
  },

  selectedTool: null,

  selectTool(tool) {
    this.selectedTool = this.selectedTool === tool ? null : tool
    document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'))
    if (this.selectedTool) {
      document.querySelector(`.tool-btn[onclick*="${tool}"]`)?.classList.add('active')
    }
  },

  renderFarm() {
    const grid = document.getElementById('farmGrid')
    if (!grid) return
    grid.innerHTML = this.state.plots.map((plot, i) => `
      <div class="plot ${plot.plowed ? 'plowed' : ''} ${plot.ready ? 'ready' : ''} ${plot.watered ? 'watered' : ''}" onclick="App.clickPlot(${i})">
        ${this.renderPlotContent(plot)}
      </div>
    `).join('')
  },

  renderPlotContent(plot) {
    if (!plot.plowed) {
      return '<div class="plot-grass"><svg viewBox="0 0 40 40"><path d="M20 35 Q15 20 20 10" stroke="#4CAF50" stroke-width="2" fill="none"/><path d="M20 35 Q25 20 20 10" stroke="#66BB6A" stroke-width="2" fill="none"/><path d="M20 35 Q10 25 18 15" stroke="#81C784" stroke-width="1.5" fill="none"/></svg></div>'
    }
    if (plot.ready) {
      return `<div class="plot-ready-icon">${plot.crop?.icon || '🌾'}</div>`
    }
    if (plot.planted && plot.crop) {
      const size = 30 + (plot.growth / 100) * 20
      return `
        <div class="crop-growing" style="transform:scale(${size/40})">
          ${plot.crop.icon}
        </div>
        <div class="growth-bar">
          <div class="growth-fill" style="width:${plot.growth}%"></div>
        </div>
      `
    }
    return '<div class="plot-dirt"><svg viewBox="0 0 40 40"><rect x="5" y="25" width="30" height="10" rx="3" fill="#8B6914"/><rect x="8" y="22" width="24" height="6" rx="2" fill="#A0782C"/></svg></div>'
  },

  clickPlot(index) {
    const plot = this.state.plots[index]
    if (!this.selectedTool) {
      if (plot.ready) this.harvest(index)
      return
    }

    switch(this.selectedTool) {
      case 'plow':
        if (!plot.plowed) {
          plot.plowed = true
          plot.dry = true
          this.notify('犁田完成！')
          this.addExp(5)
        }
        break
      case 'plant':
        if (plot.plowed && !plot.planted) {
          this.showCropSelection(index)
          return
        }
        break
      case 'water':
        if (plot.planted && !plot.watered) {
          plot.watered = true
          this.notify('澆水完成！')
          this.addExp(3)
        }
        break
      case 'harvest':
        if (plot.ready) this.harvest(index)
        break
      case 'animal':
        this.showAnimalSelection()
        return
    }
    this.save()
    this.renderFarm()
  },

  crops: [
    { name: '小麥', icon: '🌾', price: 20, sellPrice: 35, time: 30, exp: 10 },
    { name: '紅蘿蔔', icon: '🥕', price: 15, sellPrice: 25, time: 20, exp: 8 },
    { name: '番茄', icon: '🍅', price: 25, sellPrice: 45, time: 40, exp: 15 },
    { name: '玉米', icon: '🌽', price: 20, sellPrice: 38, time: 35, exp: 12 },
    { name: '稻米', icon: '🌾', price: 18, sellPrice: 30, time: 25, exp: 10 },
    { name: '草莓', icon: '🍓', price: 35, sellPrice: 60, time: 45, exp: 18 }
  ],

  animalTypes: [
    { name: '雞', icon: '🐔', cost: 100, product: '雞蛋', productIcon: '🥚', produceInterval: 15, feedCost: 5 },
    { name: '牛', icon: '🐄', cost: 300, product: '牛奶', productIcon: '🥛', produceInterval: 30, feedCost: 10 },
    { name: '羊', icon: '🐑', cost: 250, product: '羊毛', productIcon: '🧶', produceInterval: 45, feedCost: 8 },
    { name: '豬', icon: '🐷', cost: 200, product: '豬肉', productIcon: '🥩', produceInterval: 60, feedCost: 7 }
  ],

  showCropSelection(index) {
    const overlay = document.createElement('div')
    overlay.className = 'overlay'
    overlay.innerHTML = `
      <div class="modal animate-in show">
        <h3>選擇種子</h3>
        <div class="crop-list">
          ${this.crops.map(c => `
            <div class="crop-option" onclick="App.plantCrop(${index}, '${c.name}')">
              <span class="crop-icon">${c.icon}</span>
              <span class="crop-name">${c.name}</span>
              <span class="crop-price">🪙 ${c.price}</span>
            </div>
          `).join('')}
        </div>
        <button class="btn btn-secondary" onclick="this.closest('.overlay').remove()">取消</button>
      </div>
    `
    document.body.appendChild(overlay)
  },

  plantCrop(index, cropName) {
    const crop = this.crops.find(c => c.name === cropName)
    if (!crop) return
    if (this.state.coins < crop.price) {
      this.notify('金幣不足！')
      return
    }
    this.state.coins -= crop.price
    this.state.plots[index].planted = true
    this.state.plots[index].crop = crop
    this.state.plots[index].plantedAt = Date.now()
    this.state.plots[index].growth = 0
    this.state.plots[index].ready = false
    this.state.plots[index].watered = false
    this.save()
    document.querySelector('.overlay')?.remove()
    this.selectedTool = null
    this.render()
    this.notify(`種下了 ${crop.name}！`)
  },

  harvest(index) {
    const plot = this.state.plots[index]
    if (!plot.ready || !plot.crop) return
    const crop = plot.crop
    const count = plot.watered ? 3 : 2
    for (let i = 0; i < count; i++) {
      this.state.inventory.push({ name: crop.name, icon: crop.icon })
    }
    this.state.coins += crop.sellPrice * count
    this.addExp(crop.exp * count)
    this.notify(`收成了 ${count} 個 ${crop.name}！獲得 ${crop.sellPrice * count} 金幣`)
    plot.planted = false
    plot.crop = null
    plot.growth = 0
    plot.ready = false
    plot.watered = false
    plot.plantedAt = 0
    this.save()
    this.renderFarm()
    this.updateHeader()
  },

  showAnimalSelection() {
    const overlay = document.createElement('div')
    overlay.className = 'overlay'
    overlay.innerHTML = `
      <div class="modal animate-in show">
        <h3>購買牲畜</h3>
        <div class="crop-list">
          ${this.animalTypes.map(a => `
            <div class="crop-option" onclick="App.buyAnimal('${a.name}')">
              <span class="crop-icon">${a.icon}</span>
              <span class="crop-name">${a.name}</span>
              <span class="crop-price">🪙 ${a.cost}</span>
            </div>
          `).join('')}
        </div>
        <button class="btn btn-secondary" onclick="this.closest('.overlay').remove()">取消</button>
      </div>
    `
    document.body.appendChild(overlay)
  },

  buyAnimal(name) {
    const type = this.animalTypes.find(a => a.name === name)
    if (!type) return
    if (this.state.coins < type.cost) {
      this.notify('金幣不足！')
      return
    }
    this.state.coins -= type.cost
    this.state.livestock.push({
      id: Date.now(),
      name: type.name,
      icon: type.icon,
      product: type.product,
      productIcon: type.productIcon,
      produceInterval: type.produceInterval,
      hunger: 100,
      alive: true,
      lastFed: Date.now(),
      lastProduced: Date.now(),
      feedCost: type.feedCost
    })
    this.save()
    document.querySelector('.overlay')?.remove()
    this.selectedTool = null
    this.render()
    this.notify(`購買了 ${name}！`)
  },

  feedAnimal(id) {
    const animal = this.state.livestock.find(a => a.id === id)
    if (!animal || !animal.alive) return
    if (this.state.coins < animal.feedCost) {
      this.notify('金幣不足，無法餵食！')
      return
    }
    this.state.coins -= animal.feedCost
    animal.hunger = 100
    animal.lastFed = Date.now()
    this.save()
    this.renderLivestock()
    this.updateHeader()
    this.notify(`餵食了 ${animal.name}！`)
  },

  renderLivestock() {
    const list = document.getElementById('livestockList')
    if (!list) return
    if (this.state.livestock.length === 0) {
      list.innerHTML = '<div class="empty-state">還沒有牲畜，去商店購買吧！</div>'
      return
    }
    list.innerHTML = this.state.livestock.map(a => `
      <div class="animal-card ${a.alive ? '' : 'dead'}">
        <span class="animal-icon">${a.icon}</span>
        <div class="animal-info">
          <span class="animal-name">${a.name}</span>
          <div class="hunger-bar">
            <div class="hunger-fill" style="width:${Math.max(0, a.hunger)}%"></div>
          </div>
        </div>
        <button class="btn-feed" onclick="App.feedAnimal(${a.id})" ${!a.alive ? 'disabled' : ''}>
          ${a.alive ? '餵食' : '💀'}
        </button>
      </div>
    `).join('')
  },

  renderNotifications() {
    const area = document.getElementById('notificationArea')
    if (!area) return
    area.innerHTML = this.state.notifications.map(n => `
      <div class="notification show">${n.msg}</div>
    `).join('')
  },

  updateHeader() {
    const d = document.getElementById('coinDisplay')
    if (d) d.textContent = this.state.coins
  },

  addExp(amount) {
    this.state.exp += amount
    if (this.state.exp >= 100 * this.state.level) {
      this.state.level++
      this.state.exp = 0
      this.notify(`🎉 升級了！目前等級 ${this.state.level}`)
    }
    const fill = document.querySelector('.exp-fill')
    if (fill) fill.style.width = `${this.state.exp % 100}%`
    const text = document.querySelector('.exp-text')
    if (text) text.textContent = `${this.state.exp % 100}/100`
  },

  toggleMenu() {
    const menu = document.getElementById('userMenu')
    if (menu) menu.classList.toggle('hidden')
  },

  setupClickOutside() {
    document.addEventListener('click', (e) => {
      const menu = document.getElementById('userMenu')
      if (menu && !e.target.closest('.avatar-circle') && !e.target.closest('.user-menu')) {
        menu.classList.add('hidden')
      }
    })
  },

  handleLogout() {
    this.save()
    this.state.user = null
    this.state.page = 'login'
    this.render()
  },

  renderShopPage(container) {
    container.innerHTML = `
      <div class="page shop-page">
        <header class="page-header">
          <button class="back-btn" onclick="App.navigate('farm')">←</button>
          <h2>🛒 商店</h2>
          <div class="stat-badge">🪙 ${this.state.coins}</div>
        </header>
        <div class="shop-content">
          <h3 class="section-title">🌱 種子</h3>
          <div class="shop-grid">
            ${this.crops.map(c => `
              <div class="shop-item">
                <span class="item-icon">${c.icon}</span>
                <span class="item-name">${c.name}</span>
                <span class="item-price">🪙 ${c.price}</span>
                <button class="btn-buy" onclick="App.buySeed('${c.name}')">購買</button>
              </div>
            `).join('')}
          </div>
          <h3 class="section-title">🐄 牲畜</h3>
          <div class="shop-grid">
            ${this.animalTypes.map(a => `
              <div class="shop-item">
                <span class="item-icon">${a.icon}</span>
                <span class="item-name">${a.name}</span>
                <span class="item-price">🪙 ${a.cost}</span>
                <button class="btn-buy" onclick="App.buyAnimalFromShop('${a.name}')">購買</button>
              </div>
            `).join('')}
          </div>
        </div>
        <nav class="bottom-nav">
          <button class="nav-btn" onclick="App.navigate('farm')">🏠 農場</button>
          <button class="nav-btn active">🛒 商店</button>
          <button class="nav-btn" onclick="App.navigate('market')">📊 市場</button>
          <button class="nav-btn" onclick="App.navigate('chat')">💬 聊天</button>
          <button class="nav-btn" onclick="App.navigate('merchant')">🏪 商家</button>
        </nav>
      </div>
    `
  },

  buySeed(name) {
    const crop = this.crops.find(c => c.name === name)
    if (!crop) return
    if (this.state.coins < crop.price) { this.notify('金幣不足！'); return }
    this.state.coins -= crop.price
    this.state.inventory.push({ name: crop.name, icon: crop.icon })
    this.save()
    this.renderShopPage(document.getElementById('app'))
    this.notify(`購買了 ${crop.name} 種子！`)
  },

  buyAnimalFromShop(name) {
    const type = this.animalTypes.find(a => a.name === name)
    if (!type) return
    if (this.state.coins < type.cost) { this.notify('金幣不足！'); return }
    this.state.coins -= type.cost
    this.state.livestock.push({
      id: Date.now(),
      name: type.name,
      icon: type.icon,
      product: type.product,
      productIcon: type.productIcon,
      produceInterval: type.produceInterval,
      hunger: 100,
      alive: true,
      lastFed: Date.now(),
      lastProduced: Date.now(),
      feedCost: type.feedCost
    })
    this.save()
    this.renderShopPage(document.getElementById('app'))
    this.notify(`購買了 ${name}！`)
  },

  renderMarketPage(container) {
    container.innerHTML = `
      <div class="page market-page">
        <header class="page-header">
          <button class="back-btn" onclick="App.navigate('farm')">←</button>
          <h2>📊 市場</h2>
          <div class="stat-badge">🪙 ${this.state.coins}</div>
        </header>
        <div class="market-content">
          <h3 class="section-title">我的庫存</h3>
          <div class="inventory-list" id="invList">
            ${this.renderInventory()}
          </div>
          <h3 class="section-title">玩家商品</h3>
          <div class="merchant-products" id="merchantProducts">
            ${this.renderMerchantProducts()}
          </div>
        </div>
        <nav class="bottom-nav">
          <button class="nav-btn" onclick="App.navigate('farm')">🏠 農場</button>
          <button class="nav-btn" onclick="App.navigate('shop')">🛒 商店</button>
          <button class="nav-btn active">📊 市場</button>
          <button class="nav-btn" onclick="App.navigate('chat')">💬 聊天</button>
          <button class="nav-btn" onclick="App.navigate('merchant')">🏪 商家</button>
        </nav>
      </div>
    `
    this.setupMarketDrag()
  },

  renderInventory() {
    if (this.state.inventory.length === 0) return '<div class="empty-state">庫存空空如也</div>'
    const grouped = {}
    this.state.inventory.forEach(item => {
      if (!grouped[item.name]) grouped[item.name] = { ...item, count: 0 }
      grouped[item.name].count++
    })
    return Object.values(grouped).map(item => `
      <div class="inventory-item" draggable="true" data-item="${item.name}">
        <span class="item-icon">${item.icon}</span>
        <span class="item-name">${item.name}</span>
        <span class="item-count">x${item.count}</span>
        <button class="btn-sell" onclick="App.sellItem('${item.name}')">賣出</button>
      </div>
    `).join('')
  },

  renderMerchantProducts() {
    const allProducts = []
    const accounts = JSON.parse(localStorage.getItem('farm2_accounts') || '{}')
    Object.entries(accounts).forEach(([username, data]) => {
      if (data.products && username !== this.state.user) {
        data.products.forEach(p => {
          allProducts.push({ ...p, seller: username })
        })
      }
    })
    if (allProducts.length === 0) return '<div class="empty-state">尚無玩家上架商品</div>'
    return allProducts.map(p => `
      <div class="product-card">
        <span class="product-icon">${p.icon}</span>
        <div class="product-info">
          <span class="product-name">${p.name}</span>
          <span class="product-seller">賣家: ${p.seller}</span>
        </div>
        <span class="product-price">🪙 ${p.price}</span>
        <button class="btn-buy" onclick="App.buyProduct('${p.seller}', '${p.name}', ${p.price}, ${p.id})">購買</button>
      </div>
    `).join('')
  },

  sellItem(name) {
    const idx = this.state.inventory.findIndex(i => i.name === name)
    if (idx === -1) return
    const crop = this.crops.find(c => c.name === name)
    const price = crop ? crop.sellPrice : 10
    this.state.inventory.splice(idx, 1)
    this.state.coins += price
    this.save()
    this.renderMarketPage(document.getElementById('app'))
    this.notify(`賣出 ${name}，獲得 ${price} 金幣！`)
  },

  buyProduct(seller, name, price, id) {
    if (this.state.coins < price) { this.notify('金幣不足！'); return }
    const accounts = JSON.parse(localStorage.getItem('farm2_accounts') || '{}')
    if (!accounts[seller]) return
    const prodIdx = accounts[seller].products.findIndex(p => p.id === id)
    if (prodIdx === -1) { this.notify('商品已售出'); return }
    accounts[seller].products.splice(prodIdx, 1)
    accounts[seller].coins = (accounts[seller].coins || 0) + price
    this.state.coins -= price
    this.state.inventory.push({ name, icon: '📦' })
    localStorage.setItem('farm2_accounts', JSON.stringify(accounts))
    this.save()
    this.renderMarketPage(document.getElementById('app'))
    this.notify(`購買了 ${name}！`)
  },

  setupMarketDrag() {
    document.querySelectorAll('.inventory-item').forEach(el => {
      el.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', el.dataset.item)
      })
    })
  },

  renderChatPage(container) {
    container.innerHTML = `
      <div class="page chat-page">
        <header class="page-header">
          <button class="back-btn" onclick="App.navigate('farm')">←</button>
          <h2>💬 玩家聊天</h2>
          <div class="chat-online">🟢 線上: ${this.getOnlineCount()}</div>
        </header>
        <div class="chat-messages" id="chatMessages">
          ${this.renderChatMessages()}
        </div>
        <div class="chat-input-area">
          <input type="text" id="chatInput" class="chat-input" placeholder="輸入訊息..." maxlength="200">
          <button class="btn-send" onclick="App.sendChat()">
            <svg viewBox="0 0 24 24" width="22" height="22"><path d="M2 21L23 12L2 3V10L17 12L2 14V21Z" fill="currentColor"/></svg>
          </button>
        </div>
        <nav class="bottom-nav">
          <button class="nav-btn" onclick="App.navigate('farm')">🏠 農場</button>
          <button class="nav-btn" onclick="App.navigate('shop')">🛒 商店</button>
          <button class="nav-btn" onclick="App.navigate('market')">📊 市場</button>
          <button class="nav-btn active">💬 聊天</button>
          <button class="nav-btn" onclick="App.navigate('merchant')">🏪 商家</button>
        </nav>
      </div>
    `
    document.getElementById('chatInput')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.sendChat()
    })
    this.scrollChat()
  },

  renderChatMessages() {
    const allChats = JSON.parse(localStorage.getItem('farm2_chat') || '[]')
    return allChats.slice(-50).map(msg => `
      <div class="chat-msg ${msg.user === this.state.user ? 'own' : ''}">
        <div class="chat-avatar">${msg.user[0]?.toUpperCase() || '?'}</div>
        <div class="chat-bubble">
          <div class="chat-user">${msg.user}</div>
          <div class="chat-text">${this.escapeHtml(msg.text)}</div>
          <div class="chat-time">${new Date(msg.time).toLocaleTimeString()}</div>
        </div>
      </div>
    `).join('')
  },

  sendChat() {
    const input = document.getElementById('chatInput')
    if (!input || !input.value.trim()) return
    const allChats = JSON.parse(localStorage.getItem('farm2_chat') || '[]')
    allChats.push({
      user: this.state.user,
      text: input.value.trim(),
      time: Date.now()
    })
    localStorage.setItem('farm2_chat', JSON.stringify(allChats))
    input.value = ''
    const messages = document.getElementById('chatMessages')
    if (messages) {
      messages.innerHTML = this.renderChatMessages()
      this.scrollChat()
    }
  },

  scrollChat() {
    setTimeout(() => {
      const el = document.getElementById('chatMessages')
      if (el) el.scrollTop = el.scrollHeight
    }, 50)
  },

  getOnlineCount() {
    return Math.floor(Math.random() * 5) + 1
  },

  escapeHtml(text) {
    const d = document.createElement('div')
    d.textContent = text
    return d.innerHTML
  },

  renderMerchantPage(container) {
    const isMerchant = this.state.merchants.some(m => m.owner === this.state.user)
    container.innerHTML = `
      <div class="page merchant-page">
        <header class="page-header">
          <button class="back-btn" onclick="App.navigate('farm')">←</button>
          <h2>🏪 商家系統</h2>
          <div class="stat-badge">🪙 ${this.state.coins}</div>
        </header>
        <div class="merchant-content">
          ${isMerchant ? `
            <div class="merchant-dashboard">
              <h3 class="section-title">我的商店</h3>
              <div class="merchant-products-list">
                ${this.state.products.length === 0 ? '<div class="empty-state">尚未上架商品</div>' :
                  this.state.products.map(p => `
                    <div class="product-card">
                      <span>${p.icon}</span>
                      <span>${p.name}</span>
                      <span>🪙 ${p.price}</span>
                      <button class="btn-danger" onclick="App.removeProduct(${p.id})">下架</button>
                    </div>
                  `).join('')}
              </div>
              <button class="btn btn-primary" onclick="App.showAddProduct()">+ 上架商品</button>
            </div>
          ` : `
            <div class="merchant-register-card">
              <h3>成為商家</h3>
              <p>開設你的商店，向其他玩家販售物品！</p>
              <button class="btn btn-primary" onclick="App.navigate('merchant-register')">立即註冊商家</button>
            </div>
          `}
        </div>
        <nav class="bottom-nav">
          <button class="nav-btn" onclick="App.navigate('farm')">🏠 農場</button>
          <button class="nav-btn" onclick="App.navigate('shop')">🛒 商店</button>
          <button class="nav-btn" onclick="App.navigate('market')">📊 市場</button>
          <button class="nav-btn" onclick="App.navigate('chat')">💬 聊天</button>
          <button class="nav-btn active">🏪 商家</button>
        </nav>
      </div>
    `
  },

  renderMerchantRegister(container) {
    container.innerHTML = `
      <div class="page merchant-page">
        <header class="page-header">
          <button class="back-btn" onclick="App.navigate('merchant')">←</button>
          <h2>📝 商家註冊</h2>
        </header>
        <div class="merchant-content">
          <div class="merchant-form-card">
            <div class="form-icon">🏪</div>
            <h3>申請成為商家</h3>
            <div class="form-group">
              <input type="text" id="shopName" class="input-field" placeholder="商店名稱">
            </div>
            <div class="form-group">
              <textarea id="shopDesc" class="input-field textarea" placeholder="商店簡介" rows="3"></textarea>
            </div>
            <button class="btn btn-primary" onclick="App.registerMerchant()">提交申請</button>
            <div id="merchantError" class="error-msg"></div>
          </div>
        </div>
      </div>
    `
  },

  registerMerchant() {
    const name = document.getElementById('shopName').value.trim()
    const desc = document.getElementById('shopDesc').value.trim()
    const err = document.getElementById('merchantError')
    if (!name) { err.textContent = '請填寫商店名稱'; return }
    if (this.state.coins < 100) { err.textContent = '需要 100 金幣作為註冊費'; return }
    this.state.coins -= 100
    this.state.merchants.push({
      id: Date.now(),
      owner: this.state.user,
      shopName: name,
      description: desc,
      createdAt: Date.now()
    })
    this.save()
    this.updateAccountsData()
    this.notify('🎉 商家註冊成功！')
    this.navigate('merchant')
  },

  showAddProduct() {
    const overlay = document.createElement('div')
    overlay.className = 'overlay'
    overlay.innerHTML = `
      <div class="modal animate-in show">
        <h3>上架商品</h3>
        <div class="form-group">
          <select id="prodSelect" class="input-field">
            <option value="">選擇庫存物品</option>
            ${[...new Set(this.state.inventory.map(i => i.name))].map(name => {
              const item = this.state.inventory.find(i => i.name === name)
              return `<option value="${name}">${item?.icon || ''} ${name}</option>`
            }).join('')}
          </select>
        </div>
        <div class="form-group">
          <input type="number" id="prodPrice" class="input-field" placeholder="價格" min="1">
        </div>
        <button class="btn btn-primary" onclick="App.addProduct()">上架</button>
        <button class="btn btn-secondary" onclick="this.closest('.overlay').remove()">取消</button>
        <div id="prodError" class="error-msg"></div>
      </div>
    `
    document.body.appendChild(overlay)
  },

  addProduct() {
    const name = document.getElementById('prodSelect').value
    const price = parseInt(document.getElementById('prodPrice').value)
    const err = document.getElementById('prodError')
    if (!name) { err.textContent = '選擇物品'; return }
    if (!price || price < 1) { err.textContent = '輸入有效價格'; return }
    const idx = this.state.inventory.findIndex(i => i.name === name)
    if (idx === -1) { err.textContent = '庫存不足'; return }
    this.state.inventory.splice(idx, 1)
    this.state.products.push({
      id: Date.now(),
      name,
      price,
      icon: '📦',
      listedAt: Date.now()
    })
    this.save()
    this.updateAccountsData()
    document.querySelector('.overlay')?.remove()
    this.navigate('merchant')
    this.notify('商品已上架！')
  },

  removeProduct(id) {
    this.state.products = this.state.products.filter(p => p.id !== id)
    this.save()
    this.updateAccountsData()
    this.navigate('merchant')
    this.notify('商品已下架')
  },

  updateAccountsData() {
    const accounts = JSON.parse(localStorage.getItem('farm2_accounts') || '{}')
    if (accounts[this.state.user]) {
      accounts[this.state.user].coins = this.state.coins
      accounts[this.state.user].merchants = this.state.merchants
      accounts[this.state.user].products = this.state.products
      accounts[this.state.user].plots = this.state.plots
      accounts[this.state.user].livestock = this.state.livestock
      accounts[this.state.user].inventory = this.state.inventory
      accounts[this.state.user].level = this.state.level
      accounts[this.state.user].exp = this.state.exp
      localStorage.setItem('farm2_accounts', JSON.stringify(accounts))
    }
  }
}

App.init()
