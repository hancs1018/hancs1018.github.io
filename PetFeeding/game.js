'use strict';

/* ---------- 配置 ---------- */
const HOUSE_ID = PetAuth.getCurrentHouse();
const HOUSE = HOUSE_ID ? PetAuth.getHouse(HOUSE_ID) : null;
if (!HOUSE) {
    location.replace('login.html');
}
const OFFLINE_CAP_MIN = 12 * 60;
const STAT_KEYS = ['satiety', 'mood', 'clean', 'energy'];

const FOODS = [
    { id: 'kibble', emoji: '🍚', name: '香香猫粮', cost: 10, satiety: 22, mood: 0, clean: 0, exp: 3, species: 'cat', desc: '小猫专属 · 饱食 +22' },
    { id: 'fish', emoji: '🐟', name: '鱼粮', cost: 16, satiety: 32, mood: 8, clean: 0, exp: 5, species: 'fish', desc: '小鱼专属 · 饱食 +32 · 心情 +8' },
    { id: 'bone', emoji: '🍖', name: '肉香骨头', cost: 22, satiety: 30, mood: 4, clean: -2, exp: 5, species: 'dog', desc: '小狗专属 · 饱食 +30 · 心情 +4' },
    { id: 'carrot', emoji: '🥕', name: '脆脆胡萝卜', cost: 12, satiety: 26, mood: 6, clean: 0, exp: 4, species: 'rabbit', desc: '兔子专属 · 饱食 +26 · 心情 +6' },
    { id: 'pudding', emoji: '🍮', name: '奶油布丁', cost: 20, satiety: 18, mood: 16, clean: -6, exp: 6, desc: '通用点心 · 饱食 +18 · 心情 +16' }
];

const SPECIES = {
    cat: { emoji: '🐱', label: '小猫', desc: '优雅独立：清洁度下降更慢，洗澡时心情少掉一点。' },
    dog: { emoji: '🐶', label: '小狗', desc: '精力充沛：每次散步可以多赚 5 枚金币。' },
    fish: { emoji: '🐟', label: '小鱼', desc: '安静省心：饱食度下降得更慢。' },
    rabbit: { emoji: '🐰', label: '兔子', desc: '活泼好动：陪玩时心情恢复得更多。' }
};

const SHOP = [
    ...FOODS.map(food => ({ ...food, tab: 'food', price: food.cost })),
    { id: 'yarn', tab: 'toy', emoji: '🧶', name: '毛线球', species: 'cat', desc: '小猫专属 · 陪玩额外 +10 心情 · 可用 7 天', price: 40 },
    { id: 'frisbee', tab: 'toy', emoji: '🥏', name: '飞盘', species: 'dog', desc: '小狗专属 · 散步额外 +5 金币 · 可用 7 天', price: 55 },
    { id: 'bubbles', tab: 'toy', emoji: '🫧', name: '泡泡机', species: 'fish', desc: '小鱼专属 · 洗澡额外 +10 清洁 · 可用 7 天', price: 50 },
    { id: 'carrotplush', tab: 'toy', emoji: '🥕', name: '胡萝卜抱枕', species: 'rabbit', desc: '兔子专属 · 陪玩额外 +12 心情 · 可用 7 天', price: 45 },
    { id: 'cookie', tab: 'care', emoji: '🍪', name: '小饼干', desc: '收进背包 · 使用后 饱食 +12', price: 6, use: { satiety: 12 } },
    { id: 'shampoo', tab: 'care', emoji: '🧴', name: '香波', desc: '收进背包 · 使用后 清洁 +25', price: 10, use: { clean: 25 } },
    { id: 'drink', tab: 'care', emoji: '🥤', name: '能量饮料', desc: '收进背包 · 使用后 精力 +20', price: 14, use: { energy: 20 } },
    { id: 'plain', tab: 'theme', emoji: '🏠', name: '原木小屋', desc: '小屋原本的配色 · 创建即拥有 · 永久', price: 0 },
    { id: 'rose', tab: 'theme', emoji: '🌸', name: '樱花粉', desc: '樱花粉小屋 · 窗外樱花飘落 · 14 天', price: 100 },
    { id: 'mint', tab: 'theme', emoji: '🌿', name: '薄荷绿', desc: '薄荷绿小屋 · 窗外青青草地 · 14 天', price: 100 },
    { id: 'night', tab: 'theme', emoji: '🌙', name: '星空蓝', desc: '星空蓝小屋 · 窗外夜空繁星 · 14 天', price: 100 },
    { id: 'cream', tab: 'theme', emoji: '🌤️', name: '奶油暖阳', desc: '奶油色墙壁 · 午后暖光斜照 · 14 天', price: 100 },
    { id: 'snow', tab: 'theme', emoji: '❄️', name: '初雪冬夜', desc: '雪夜小屋 · 窗外雪花静静落下 · 14 天', price: 100 },
    { id: 'forest', tab: 'theme', emoji: '🌲', name: '森野木屋', desc: '森林木屋 · 窗外萤火与树影 · 14 天', price: 100 },
    { id: 'seaside', tab: 'theme', emoji: '🌊', name: '海边清晨', desc: '海边小屋 · 窗外海浪与海鸥 · 14 天', price: 100 },
    { id: 'circles', tab: 'theme', emoji: '🔵', name: '彩色圆圈', desc: '多彩圆圈墙面 · 活泼明亮 · 14 天', price: 100 },
    { id: 'rug-cream', tab: 'rug', emoji: '🧵', name: '奶油格纹毯', desc: '奶油暖阳风 · 米色格纹 · 14 天', price: 50 },
    { id: 'rug-snow', tab: 'rug', emoji: '🌨️', name: '雪花绒毯', desc: '初雪冬夜风 · 绒面雪花 · 14 天', price: 50 },
    { id: 'rug-forest', tab: 'rug', emoji: '🍃', name: '藤编地毯', desc: '森野木屋风 · 藤编纹理 · 14 天', price: 50 },
    { id: 'rug-seaside', tab: 'rug', emoji: '🐚', name: '海浪贝壳毯', desc: '海边清晨风 · 波浪贝壳纹 · 14 天', price: 50 },
    { id: 'rug-circles', tab: 'rug', emoji: '🟣', name: '彩点圆圈垫', desc: '多彩圆圈图案 · 活泼柔软 · 14 天', price: 50 }
];

const THEMES = ['plain', 'rose', 'mint', 'night', 'cream', 'snow', 'forest', 'seaside', 'circles'];
const RUGS = ['rug-cream', 'rug-snow', 'rug-forest', 'rug-seaside', 'rug-circles'];
const TOYS = ['yarn', 'frisbee', 'bubbles', 'carrotplush'];
const ADOPT_COST = 500;
const THEME_DAYS = 14;
const RUG_DAYS = 14;
const TOY_DAYS = 7;
const CARE_IDS = ['cookie', 'shampoo', 'drink'];

const DAILY_TASKS = [
    { id: 'checkin', emoji: '📅', name: '每日签到', desc: '回到小屋打个卡', goal: 1, reward: 5 },
    { id: 'feed', emoji: '🍚', name: '喂饱宠物', desc: '把饱食度喂到 95 以上', goal: 1, reward: 10 },
    { id: 'play', emoji: '🎾', name: '陪它玩一次', desc: '完成 1 次陪玩', goal: 1, reward: 8 },
    { id: 'bath', emoji: '🛁', name: '洗香香', desc: '完成 1 次洗澡', goal: 1, reward: 8 },
    { id: 'walk', emoji: '🌿', name: '出门散步', desc: '完成 1 次散步', goal: 1, reward: 8 }
];

const COIN_ICON = '<svg class="coin-icon" aria-hidden="true"><use href="#coin-symbol"></use></svg>';
const BUBBLE_ICON = '<svg class="item-icon" aria-hidden="true"><use href="#bubbles-symbol"></use></svg>';

function itemIcon(id, emoji) {
    return id === 'bubbles' ? BUBBLE_ICON : emoji;
}

const FISH_ICON = '<svg class="fish-icon" viewBox="0 0 34 24" aria-hidden="true">' +
    '<path d="M2 12c1.8-5 6-7.6 10.6-7.6 4.2 0 7.5 2.3 9.9 5.1l4.3-3.9c-.5 3.2-1.6 5.3-3.2 6.4 1.6 1.1 2.7 3.2 3.2 6.4l-4.3-3.9c-2.4 2.8-5.7 5.1-9.9 5.1C8 19.6 3.8 17 2 12z" fill="#f7c948" stroke="#c98a24" stroke-width="1.5" stroke-linejoin="round"/>' +
    '<path d="M8 8.5c2.8-2.6 6-3.1 8.7-1.6" fill="none" stroke="#ffe9a6" stroke-width="1.4" stroke-linecap="round" opacity=".9"/>' +
    '<circle cx="8.2" cy="11.4" r="1.9" fill="#3a2a1e"/>' +
    '<circle cx="7.6" cy="10.8" r=".6" fill="#fff"/>' +
    '<path d="M2 12h3.2" stroke="#b87a1f" stroke-width="1.5" stroke-linecap="round"/>' +
'</svg>';

function speciesIcon(id) {
    return id === 'fish' ? FISH_ICON : SPECIES[id].emoji;
}

function toyActive(id) {
    const item = SHOP.find(entry => entry.id === id);
    return Boolean(state.upgrades[id] && item && item.species === state.species);
}

const ACTIONS = {
    play: { cooldown: 8000, energy: 15 },
    bath: { cooldown: 25000, energy: 0 },
    walk: { cooldown: 120000, energy: 20 }
};

const STAGES = [
    { min: 1, title: '小毛球' },
    { min: 3, title: '圆毛球' },
    { min: 5, title: '大毛球' },
    { min: 7, title: '毛球团' },
    { min: 9, title: '毛球王' }
];

const LINES = {
    happy: ['今天也要好好照顾我呀。', '我在小屋里打了个滚。', '要不要一起晒太阳？', '我觉得自己今天特别蓬松。'],
    hungry: ['肚子在咕咕叫……', '食盆好像空了。', '有点想吃东西了。'],
    sad: ['我有点没精神……', '可以陪陪我吗？', '是不是哪里不舒服……'],
    dirty: ['身上有点痒痒的……', '想洗个香香的澡。', '毛发打结啦，帮帮我嘛。'],
    tired: ['眼皮好重……', '想蜷起来睡一会儿。', '打个哈欠……'],
    sleeping: ['Zzz……', '梦里有一条很大的鱼。', '呼……呼……']
};

/* ---------- DOM ---------- */
const $ = id => document.getElementById(id);

const el = {
    stage: document.querySelector('.stage-card'),
    pet: $('pet'),
    speech: $('speech'),
    nameInput: $('pet-name'),
    level: $('level'),
    stageTitle: $('stage-title'),
    expFill: $('exp-fill'),
    expText: $('exp-text'),
    coins: $('coins'),
    foodList: $('food-list'),
    petItems: $('pet-items'),
    petTreat: $('pet-treat'),
    dailyList: $('daily-list'),
    dailySub: $('daily-sub'),
    statusTitle: $('status-title'),
    speciesAvatar: $('species-avatar'),
    openShop: $('open-shop'),
    openAdopt: $('open-adopt'),
    openBag: $('open-bag'),
    shopModal: $('shop-modal'),
    adoptModal: $('adopt-modal'),
    bagModal: $('bag-modal'),
    shopCoins: $('shop-coins'),
    shopGrid: $('shop-grid'),
    shopTabs: $('shop-tabs'),
    shopMsg: $('shop-msg'),
    bagTabs: $('bag-tabs'),
    bagList: $('bag-list'),
    speciesGrid: $('species-grid'),
    adoptConfirm: $('adopt-confirm'),
    adoptMsg: $('adopt-msg'),
    openSettings: $('open-settings'),
    settingsModal: $('settings-modal'),
    settingsCode: $('settings-code'),
    settingsName: $('settings-name'),
    settingLogout: $('setting-logout'),
    settingDelete: $('setting-delete'),
    settingAdmin: $('setting-admin'),
    settingWarn: $('setting-warn'),
    deleteActions: $('delete-actions'),
    deleteCancel: $('delete-cancel'),
    deleteConfirm: $('delete-confirm'),
    adminModal: $('admin-modal'),
    adminAmount: $('admin-amount'),
    adminPassword: $('admin-password'),
    adminMsg: $('admin-msg'),
    adminConfirm: $('admin-confirm'),
    houseCode: $('house-code'),
    log: $('log'),
    meta: $('meta'),
    reset: $('reset'),
    actionBtns: Array.from(document.querySelectorAll('.action')),
    bars: {},
    values: {}
};

STAT_KEYS.forEach(key => {
    el.bars[key] = $(key + '-bar');
    el.values[key] = $(key + '-value');
});

/* ---------- 运行时变量 ---------- */
let state;
const cooldowns = { play: 0, bath: 0, walk: 0 };
let cheerTimer = null;
let speechStickyUntil = 0;
let nextIdleAt = 0;
let lastSpeech = '';
let lastSave = 0;
let shopTab = 'food';
let bagTab = 'food';
let pendingSpecies = null;
let deleteArmed = false;
let reactionTimer = null;
let treatTimer = null;

/* ---------- 小工具 ---------- */
function clamp(value) {
    return Math.max(0, Math.min(100, value));
}

function numOr(value, fallback) {
    const n = Number(value);
    return Number.isFinite(n) ? n : fallback;
}

function entry(text) {
    return { t: Date.now(), text };
}

function timeText(timestamp) {
    const d = new Date(timestamp);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const now = new Date();
    if (d.toDateString() === now.toDateString()) return hh + ':' + mm;
    return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + hh + ':' + mm;
}

function formatSpan(minutes) {
    const total = Math.max(1, Math.round(minutes));
    if (total < 60) return total + ' 分钟';
    const hours = Math.floor(total / 60);
    const mins = total % 60;
    return mins ? hours + ' 小时 ' + mins + ' 分' : hours + ' 小时';
}

function expNeed(level) {
    return 45 + level * 25;
}

function stageTitle(level) {
    let title = STAGES[0].title;
    STAGES.forEach(stage => {
        if (level >= stage.min) title = stage.title;
    });
    return title;
}

/* ---------- 每日任务 ---------- */
function todayKey() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function freshDaily() {
    return { date: todayKey(), progress: { feed: 0, play: 0, walk: 0, bath: 0 }, claimed: [] };
}

function normalizeDaily(saved) {
    const fresh = freshDaily();
    if (!saved || typeof saved !== 'object' || saved.date !== fresh.date) return fresh;

    DAILY_TASKS.forEach(task => {
        if (task.id === 'checkin') return;
        const raw = saved.progress && typeof saved.progress === 'object' ? saved.progress[task.id] : 0;
        fresh.progress[task.id] = Math.max(0, Math.min(task.goal, Math.floor(numOr(raw, 0))));
    });
    if (Array.isArray(saved.claimed)) {
        fresh.claimed = saved.claimed.filter(id => DAILY_TASKS.some(task => task.id === id));
    }
    return fresh;
}

function ensureDaily() {
    if (!state.daily || state.daily.date !== todayKey()) {
        state.daily = freshDaily();
        return true;
    }
    return false;
}

function completeTask(id) {
    const task = DAILY_TASKS.find(item => item.id === id);
    if (!task) return;
    ensureDaily();
    if (state.daily.claimed.includes(id)) return;
    state.daily.progress[id] = task.goal;
}

function claimTask(id) {
    const task = DAILY_TASKS.find(item => item.id === id);
    if (!task) return;
    ensureDaily();
    if (state.daily.claimed.includes(id)) return;

    if (id === 'checkin') state.daily.progress.checkin = task.goal;
    if ((state.daily.progress[id] || 0) < task.goal) {
        say('先完成「' + task.name + '」再来领奖励吧。', 3200);
        return;
    }

    state.daily.claimed.push(id);
    state.coins += task.reward;
    addLog(id === 'checkin'
        ? '📅 今日签到成功，领到 ' + task.reward + ' 枚金币。'
        : '🎁 完成每日任务「' + task.name + '」，领取 ' + task.reward + ' 枚金币。');
    say('任务奖励到账啦！', 3000);
    floatEmoji('✨');
    refreshUI();
    save();
}

/* ---------- 状态与存档 ---------- */
function defaultState() {
    return {
        version: 1,
        name: '毛球',
        species: 'cat',
        names: { cat: '毛球', dog: '豆豆', fish: '泡泡', rabbit: '团子' },
        theme: 'plain',
        themeUntil: 0,
        rug: '',
        rugUntil: 0,
        foodStock: { kibble: 3, fish: 1, bone: 2, carrot: 2, pudding: 1 },
        upgrades: {},
        toyUntil: {},
        careStock: { cookie: 0, shampoo: 0, drink: 0 },
        themes: ['plain'],
        rugs: [],
        ownedSpecies: ['cat'],
        chosen: false,
        daily: freshDaily(),
        satiety: 72,
        mood: 78,
        clean: 70,
        energy: 68,
        coins: 60,
        level: 1,
        exp: 0,
        sleeping: false,
        sleepSeconds: 0,
        pets: {},
        firstSeen: Date.now(),
        lastUpdate: Date.now(),
        feeds: 0,
        plays: 0,
        baths: 0,
        walks: 0,
        log: []
    };
}

/* 每只宠物各自保存的状态字段 */
const PET_FIELDS = ['satiety', 'mood', 'clean', 'energy', 'level', 'exp', 'sleeping', 'sleepSeconds'];

function defaultPet() {
    return { satiety: 72, mood: 78, clean: 70, energy: 68, level: 1, exp: 0, sleeping: false, sleepSeconds: 0 };
}

function snapshotPet(source) {
    const snap = {};
    PET_FIELDS.forEach(key => { snap[key] = source[key]; });
    return snap;
}

function normalizePet(raw) {
    const pet = defaultPet();
    STAT_KEYS.forEach(key => {
        pet[key] = clamp(numOr(raw[key], pet[key]));
    });
    pet.level = Math.max(1, Math.floor(numOr(raw.level, pet.level)));
    pet.exp = Math.max(0, numOr(raw.exp, pet.exp));
    pet.sleeping = Boolean(raw.sleeping);
    pet.sleepSeconds = pet.sleeping ? Math.max(0, numOr(raw.sleepSeconds, 0)) : 0;
    return pet;
}

function restorePet(target, pet) {
    PET_FIELDS.forEach(key => { target[key] = pet[key]; });
}

/* 睡觉回精力：前 10 秒每 5 秒 +1，10 秒后每 3 秒 +1，21 秒后每 1 秒 +1 */
function sleepGain(fromSec, toSec) {
    const total = sec => {
        if (sec <= 0) return 0;
        if (sec <= 10) return sec * 0.2;
        if (sec <= 21) return 2 + (sec - 10) / 3;
        return 2 + 11 / 3 + (sec - 21);
    };
    return Math.max(0, total(toSec) - total(fromSec));
}

function applyDecay(target, minutes, species) {
    if (!(minutes > 0)) return;
    const kind = species || target.species;

    if (target.sleeping) {
        target.satiety = clamp(target.satiety - 0.35 * minutes);
        target.mood = clamp(target.mood + 0.08 * minutes);
        target.clean = clamp(target.clean - 0.12 * minutes);

        const slept = numOr(target.sleepSeconds, 0);
        const nextSlept = slept + minutes * 60;
        target.energy = clamp(target.energy + sleepGain(slept, nextSlept));
        target.sleepSeconds = nextSlept;

        if (target.energy >= 100) {
            target.energy = 100;
            target.sleeping = false;
            target.sleepSeconds = 0;
        }
    } else {
        target.satiety = clamp(target.satiety - 0.7 * minutes * (kind === 'fish' ? 0.75 : 1));
        target.mood = clamp(target.mood - 0.45 * minutes);
        target.clean = clamp(target.clean - 0.3 * minutes * (kind === 'cat' ? 0.75 : 1));
        target.energy = clamp(target.energy - 0.5 * minutes);
    }
}

/* 所有宠物一起结算：当前宠物用顶层字段，其他宠物用各自存档；睡觉中的会持续回精力 */
function applyDecayAll(minutes) {
    if (!(minutes > 0)) return;

    Object.keys(state.pets).forEach(id => {
        if (id === state.species) return;
        const pet = state.pets[id];
        if (!pet) return;
        const wasSleeping = pet.sleeping;
        applyDecay(pet, minutes, id);
        if (wasSleeping && !pet.sleeping) {
            addLog('😴 ' + (state.names[id] || SPECIES[id].label) + '睡饱了，自己醒了过来。');
        }
    });

    applyDecay(state, minutes, state.species);
    state.pets[state.species] = snapshotPet(state);
}

function loadState() {
    const base = defaultState();
    let saved = null;

    try {
        saved = PetAuth.loadHouseState(HOUSE_ID);
    } catch (_) {
        saved = null;
    }

    if (saved && typeof saved === 'object') {
        if (typeof saved.name === 'string' && saved.name.trim()) {
            base.name = saved.name.trim().slice(0, 8);
        }
        STAT_KEYS.forEach(key => {
            base[key] = clamp(numOr(saved[key], base[key]));
        });
        base.coins = Math.max(0, Math.floor(numOr(saved.coins, base.coins)));
        base.level = Math.max(1, Math.floor(numOr(saved.level, 1)));
        base.exp = Math.max(0, numOr(saved.exp, 0));
        base.sleeping = Boolean(saved.sleeping);
        base.sleepSeconds = base.sleeping ? Math.max(0, numOr(saved.sleepSeconds, 0)) : 0;
        base.firstSeen = numOr(saved.firstSeen, Date.now());
        base.lastUpdate = numOr(saved.lastUpdate, Date.now());
        base.feeds = Math.max(0, Math.floor(numOr(saved.feeds, 0)));
        base.plays = Math.max(0, Math.floor(numOr(saved.plays, 0)));
        base.baths = Math.max(0, Math.floor(numOr(saved.baths, 0)));
        base.walks = Math.max(0, Math.floor(numOr(saved.walks, 0)));

        const species = SPECIES[saved.species] ? saved.species : 'cat';
        base.species = species;
        if (saved.names && typeof saved.names === 'object') {
            Object.keys(SPECIES).forEach(id => {
                if (typeof saved.names[id] === 'string' && saved.names[id].trim()) {
                    base.names[id] = saved.names[id].trim().slice(0, 8);
                }
            });
        }
        if (typeof saved.name === 'string' && saved.name.trim()) {
            base.names[species] = saved.name.trim().slice(0, 8);
        }
        base.name = base.names[species] || base.name;

        if (saved.foodStock && typeof saved.foodStock === 'object') {
            FOODS.forEach(food => {
                base.foodStock[food.id] = Math.max(0, Math.min(99, Math.floor(numOr(saved.foodStock[food.id], base.foodStock[food.id]))));
            });
        }
        if (saved.upgrades && typeof saved.upgrades === 'object') {
            TOYS.forEach(id => {
                if (saved.upgrades[id] === true) base.upgrades[id] = true;
            });
        }
        if (saved.toyUntil && typeof saved.toyUntil === 'object') {
            TOYS.forEach(id => {
                base.toyUntil[id] = Math.max(0, Math.floor(numOr(saved.toyUntil[id], 0)));
            });
        }
        TOYS.forEach(id => {
            // 旧存档里已拥有的玩具，补上七天使用期
            if (base.upgrades[id] && !base.toyUntil[id]) {
                base.toyUntil[id] = Date.now() + TOY_DAYS * 86400000;
            }
            if (!base.upgrades[id]) delete base.toyUntil[id];
        });
        if (saved.careStock && typeof saved.careStock === 'object') {
            CARE_IDS.forEach(id => {
                base.careStock[id] = Math.max(0, Math.min(99, Math.floor(numOr(saved.careStock[id], 0))));
            });
        }
        if (Array.isArray(saved.themes)) {
            base.themes = saved.themes.filter(id => THEMES.includes(id));
        }
        // 原始配色永远免费拥有
        if (!base.themes.includes('plain')) base.themes.unshift('plain');
        // 旧存档里的空主题视作原始配色
        if (THEMES.includes(saved.theme) && base.themes.includes(saved.theme)) {
            base.theme = saved.theme;
        } else {
            base.theme = 'plain';
        }
        base.themeUntil = base.theme === 'plain' ? 0 : Math.max(0, Math.floor(numOr(saved.themeUntil, 0)));
        // 旧存档里正在使用的主题，补上两周使用期
        if (base.theme !== 'plain' && !base.themeUntil) {
            base.themeUntil = Date.now() + THEME_DAYS * 86400000;
        }
        if (Array.isArray(saved.rugs)) {
            base.rugs = saved.rugs.filter(id => RUGS.includes(id));
        }
        if (RUGS.includes(saved.rug) && base.rugs.includes(saved.rug)) {
            base.rug = saved.rug;
        }
        base.rugUntil = Math.max(0, Math.floor(numOr(saved.rugUntil, 0)));
        if (base.rug && !base.rugUntil) {
            base.rugUntil = Date.now() + RUG_DAYS * 86400000;
        }

        const owned = [];
        if (Array.isArray(saved.ownedSpecies)) {
            saved.ownedSpecies.forEach(id => {
                if (SPECIES[id] && !owned.includes(id)) owned.push(id);
            });
        }
        if (!owned.includes(species)) owned.push(species);
        base.ownedSpecies = owned;
        // 老存档默认已经选过宠物
        base.chosen = saved.chosen !== false;

        base.daily = normalizeDaily(saved.daily);

        /* 合并其他宠物各自的存档（当前宠物以顶层字段为准） */
        if (saved.pets && typeof saved.pets === 'object') {
            Object.keys(SPECIES).forEach(id => {
                const pet = saved.pets[id];
                if (pet && typeof pet === 'object') base.pets[id] = normalizePet(pet);
            });
        }
        base.pets[base.species] = snapshotPet(base);

        if (Array.isArray(saved.log)) {
            base.log = saved.log
                .filter(item => item && typeof item.text === 'string' && Number.isFinite(item.t))
                .slice(-40)
                .map(item => ({ t: item.t, text: item.text.slice(0, 200) }));
        }

        if (base.theme && base.theme !== 'plain' && base.themeUntil && Date.now() >= base.themeUntil) {
            base.theme = 'plain';
            base.themeUntil = 0;
            base.log.push(entry('🕰️ 小屋主题到期，换回了朴素的布置。'));
        }

        TOYS.forEach(id => {
            if (!base.upgrades[id]) return;
            if (!base.toyUntil[id] || Date.now() < base.toyUntil[id]) return;
            const item = SHOP.find(entry => entry.id === id);
            delete base.upgrades[id];
            delete base.toyUntil[id];
            base.log.push(entry('🧸 「' + (item ? item.name : '玩具') + '」玩旧了，已经不能再用。'));
        });
    }

    const now = Date.now();
    if (base.firstSeen > now || base.firstSeen <= 0) base.firstSeen = now;
    if (base.lastUpdate > now || base.lastUpdate <= 0) base.lastUpdate = now;

    const wasSleeping = base.sleeping;
    let elapsed = (now - base.lastUpdate) / 60000;

    if (elapsed > 0) {
        elapsed = Math.min(elapsed, OFFLINE_CAP_MIN);

        Object.keys(base.pets).forEach(id => {
            if (id === base.species) return;
            const pet = base.pets[id];
            if (!pet) return;
            const petWasSleeping = pet.sleeping;
            applyDecay(pet, elapsed, id);
            if (petWasSleeping && !pet.sleeping) {
                base.log.push(entry('😴 ' + (base.names[id] || SPECIES[id].label) + '睡饱了，自己醒了过来。'));
            }
        });

        applyDecay(base, elapsed, base.species);
        if (wasSleeping && !base.sleeping) {
            base.log.push(entry('😴 ' + base.name + '睡饱了，自己醒了过来。'));
        }
        if (elapsed >= 8) {
            base.offlineNote = Math.round(elapsed);
        }
    }

    base.pets[base.species] = snapshotPet(base);

    if (base.log.length > 40) base.log = base.log.slice(-40);
    base.lastUpdate = now;
    return base;
}

function save() {
    if (!state.pets) state.pets = {};
    state.pets[state.species] = snapshotPet(state);
    state.lastUpdate = Date.now();
    try {
        PetAuth.saveHouseState(HOUSE_ID, state);
    } catch (_) {
        /* 浏览器禁用存储时，本次游戏仍然可以正常进行 */
    }
}

/* ---------- 渲染 ---------- */
function renderProfile() {
    if (document.activeElement !== el.nameInput) {
        el.nameInput.value = state.name;
    }
    const species = SPECIES[state.species] || SPECIES.cat;
    el.speciesAvatar.innerHTML = speciesIcon(state.species);
    el.level.textContent = state.level;
    el.stageTitle.textContent = species.label + ' · ' + stageTitle(state.level);
    if (el.statusTitle) el.statusTitle.textContent = state.name + '的状态';

    const need = expNeed(state.level);
    el.expFill.style.width = Math.min(100, state.exp / need * 100) + '%';
    el.expText.textContent = Math.floor(state.exp) + ' / ' + need + ' 经验';
}

function renderStats() {
    STAT_KEYS.forEach(key => {
        const value = state[key];
        el.bars[key].style.width = value + '%';
        el.values[key].textContent = Math.round(value);
        el.bars[key].closest('.stat').classList.toggle('low', value < 25);
    });
    el.coins.textContent = state.coins;
}

function renderActions() {
    const now = Date.now();

    el.actionBtns.forEach(btn => {
        const key = btn.dataset.action;
        const label = btn.querySelector('b');
        const note = btn.querySelector('small');

        if (key === 'sleep') {
            const asleep = state.sleeping;
            btn.classList.toggle('active', asleep);
            btn.setAttribute('aria-pressed', String(asleep));
            label.textContent = asleep ? '叫醒它' : '哄它睡';
            note.textContent = asleep ? '正在做梦' : '恢复精力';
            btn.disabled = false;
            return;
        }

        if (state.sleeping) {
            btn.disabled = true;
            const sleepRemain = cooldowns[key] - now;
            note.textContent = sleepRemain > 0 ? '冷却 ' + Math.ceil(sleepRemain / 1000) + 's' : '它睡着了';
            return;
        }

        const remain = cooldowns[key] - now;
        if (remain > 0) {
            btn.disabled = true;
            note.textContent = '冷却 ' + Math.ceil(remain / 1000) + 's';
            return;
        }

        const needEnergy = ACTIONS[key].energy;
        if (needEnergy && state.energy < needEnergy) {
            btn.disabled = true;
            note.textContent = '精力不足';
            return;
        }

        btn.disabled = false;
        note.textContent = key === 'walk' ? '约 +' + walkReward() + ' 金币' : btn.dataset.desc;
    });
}

let foodsKey = '';

function buildFoods() {
    const allowed = FOODS.filter(food => !food.species || food.species === state.species);
    foodsKey = state.species;
    el.foodList.innerHTML = allowed.map(food => (
        '<button class="food" data-food="' + food.id + '">' +
            '<span class="emoji" aria-hidden="true">' + itemIcon(food.id, food.emoji) + '</span>' +
            '<span class="food-info"><b>' + food.name + '</b><small>' + food.desc + '</small></span>' +
            '<span class="owned"></span>' +
            '<span class="price">' + COIN_ICON + food.cost + '</span>' +
        '</button>'
    )).join('');
}

function renderFoods() {
    if (foodsKey !== state.species) buildFoods();

    Array.from(el.foodList.querySelectorAll('.food')).forEach(btn => {
        const food = FOODS.find(item => item.id === btn.dataset.food);
        if (!food) return;

        const stock = state.foodStock[food.id] || 0;
        const owned = btn.querySelector('.owned');
        owned.textContent = '×' + stock;
        owned.classList.toggle('empty', stock === 0);
        btn.classList.toggle('empty', stock === 0);

        if (state.sleeping) {
            btn.title = '它睡着了，轻一点';
        } else if (state.satiety >= 96) {
            btn.title = '它已经吃得圆滚滚了';
        } else if (stock === 0) {
            btn.title = '背包里没有了，去商店买一些吧';
        } else {
            btn.title = '喂它吃' + food.name;
        }
    });
}

function bagRow(options) {
    const row = document.createElement('div');
    row.className = 'bag-item' + (options.muted ? ' muted' : '');

    const emoji = document.createElement('span');
    emoji.className = 'bag-emoji';
    emoji.setAttribute('aria-hidden', 'true');
    emoji.innerHTML = options.emoji;

    const info = document.createElement('span');
    info.className = 'bag-info';
    const title = document.createElement('b');
    title.textContent = options.name;
    const desc = document.createElement('small');
    desc.textContent = options.meta;
    info.append(title, desc);

    const count = document.createElement('span');
    count.className = 'bag-count';
    count.textContent = options.count;

    row.append(emoji, info, count);

    if (options.action) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bag-action';
        btn.textContent = options.action.label;
        btn.addEventListener('click', options.action.run);
        row.appendChild(btn);
    }
    return row;
}

function renderBag() {
    if (!el.bagList) return;

    Array.from(el.bagTabs.querySelectorAll('.shop-tab')).forEach(tab => {
        const active = tab.dataset.bag === bagTab;
        tab.classList.toggle('active', active);
        tab.setAttribute('aria-selected', String(active));
    });

    const nodes = [];

    if (bagTab === 'food') {
        FOODS.filter(food => !food.species || food.species === state.species).forEach(food => {
            const stock = state.foodStock[food.id] || 0;
            nodes.push(bagRow({
                emoji: itemIcon(food.id, food.emoji),
                name: food.name,
                meta: food.desc,
                count: '×' + stock,
                muted: stock === 0,
                action: stock > 0 ? { label: '投喂', run: () => feed(food.id) } : null
            }));
        });
    } else if (bagTab === 'toy') {
        SHOP.filter(item => item.tab === 'toy').forEach(item => {
            const owned = Boolean(state.upgrades[item.id]);
            nodes.push(bagRow({
                emoji: itemIcon(item.id, item.emoji),
                name: item.name,
                meta: item.desc,
                count: owned ? '剩 ' + toyDaysLeft(item.id) + ' 天' : '未拥有',
                muted: !owned
            }));
        });
    } else if (bagTab === 'theme') {
        THEMES.forEach(id => {
            const item = SHOP.find(entry => entry.id === id);
            if (!item) return;
            const owned = state.themes.includes(id);
            nodes.push(bagRow({
                emoji: itemIcon(item.id, item.emoji),
                name: item.name,
                meta: item.desc,
                count: owned
                    ? (state.theme === id
                        ? (id === 'plain' ? '使用中 · 永久' : '使用中 · 剩 ' + themeDaysLeft() + ' 天')
                        : '已拥有')
                    : '未解锁',
                muted: !owned,
                action: owned && state.theme !== id
                    ? { label: '使用', run: () => { applyTheme(id); renderBag(); } }
                    : null
            }));
        });
    } else if (bagTab === 'rug') {
        RUGS.forEach(id => {
            const item = SHOP.find(entry => entry.id === id);
            if (!item) return;
            const owned = state.rugs.includes(id);
            nodes.push(bagRow({
                emoji: itemIcon(item.id, item.emoji),
                name: item.name,
                meta: item.desc,
                count: owned ? (state.rug === id ? '使用中 · 剩 ' + rugDaysLeft() + ' 天' : '已拥有') : '未解锁',
                muted: !owned,
                action: owned && state.rug !== id
                    ? { label: '铺上', run: () => { applyRug(id); renderBag(); } }
                    : null
            }));
        });
    } else {
        SHOP.filter(item => item.tab === 'care').forEach(item => {
            const stock = state.careStock[item.id] || 0;
            nodes.push(bagRow({
                emoji: item.emoji,
                name: item.name,
                meta: item.desc,
                count: '×' + stock,
                muted: stock === 0,
                action: stock > 0 ? { label: '使用', run: () => useCareItem(item.id) } : null
            }));
        });
    }

    el.bagList.replaceChildren(...nodes);
}

function renderDaily() {
    if (!el.dailyList) return;

    const claimedCount = state.daily.claimed.length;
    if (el.dailySub) {
        el.dailySub.textContent = claimedCount >= DAILY_TASKS.length
            ? '今日全部完成'
            : '今日已领 ' + claimedCount + ' / ' + DAILY_TASKS.length;
    }

    const frag = document.createDocumentFragment();

    DAILY_TASKS.forEach(task => {
        const claimed = state.daily.claimed.includes(task.id);
        const progress = Math.min(task.goal, state.daily.progress[task.id] || 0);
        const ready = !claimed && progress >= task.goal;

        const row = document.createElement('div');
        row.className = 'daily-item' + (claimed ? ' claimed' : ready ? ' ready' : '');
        row.innerHTML =
            '<span class="daily-emoji" aria-hidden="true">' + task.emoji + '</span>' +
            '<span class="daily-info"><b>' + task.name + '</b><small>' + task.desc + '</small></span>' +
            '<span class="daily-reward">' + COIN_ICON + task.reward + '</span>';

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'daily-btn';

        if (claimed) {
            btn.textContent = '已完成';
            btn.disabled = true;
            btn.classList.add('done');
        } else if (ready) {
            btn.textContent = '领取';
        } else if (task.id === 'checkin') {
            btn.textContent = '签到';
        } else {
            btn.textContent = progress + '/' + task.goal;
            btn.disabled = true;
        }

        btn.addEventListener('click', () => claimTask(task.id));
        row.appendChild(btn);
        frag.appendChild(row);
    });

    el.dailyList.replaceChildren(frag);
}

function renderLog() {
    const frag = document.createDocumentFragment();

    if (!state.log.length) {
        const empty = document.createElement('p');
        empty.className = 'log-empty';
        empty.textContent = '还没有记录，去和毛球打个招呼吧。';
        frag.appendChild(empty);
    } else {
        state.log.forEach(item => {
            const row = document.createElement('div');
            row.className = 'log-item';

            const time = document.createElement('time');
            const d = new Date(item.t);
            if (!Number.isNaN(d.getTime())) time.dateTime = d.toISOString();
            time.textContent = timeText(item.t);

            const text = document.createElement('span');
            text.textContent = item.text;

            row.appendChild(time);
            row.appendChild(text);
            frag.appendChild(row);
        });
    }

    el.log.replaceChildren(frag);
    el.log.scrollTop = el.log.scrollHeight;
}

function renderMeta() {
    const days = Math.max(1, Math.floor((Date.now() - state.firstSeen) / 86400000) + 1);
    const left = document.createElement('span');
    left.textContent = '陪伴第 ' + days + ' 天 · 投喂 ' + state.feeds + ' 次 · 散步 ' + state.walks + ' 次';

    const right = document.createElement('span');
    right.textContent = '状态会自动保存';

    el.meta.replaceChildren(left, right);
}

function renderPetState() {
    const s = state;
    el.pet.classList.toggle('is-sleeping', s.sleeping);
    el.pet.classList.toggle('is-sad', !s.sleeping && (s.satiety < 20 || s.mood < 20 || s.clean < 20));
    el.pet.classList.toggle('is-dirty', s.clean < 45);
    el.pet.classList.toggle('lv2', s.level >= 2);
    el.pet.classList.toggle('lv5', s.level >= 5);
    el.pet.classList.toggle('lv9', s.level >= 9);
    Object.keys(SPECIES).forEach(id => {
        el.pet.classList.toggle('sp-' + id, s.species === id);
    });
    el.stage.classList.toggle('fish-mode', s.species === 'fish');
}

function renderPetItems() {
    if (!el.petItems) return;

    const nodes = [];
    TOYS.forEach(id => {
        if (!toyActive(id)) return;
        const item = SHOP.find(entry => entry.id === id);
        if (!item) return;
        const node = document.createElement('span');
        node.className = 'pet-item';
        node.title = item.name + ' · 还能玩 ' + toyDaysLeft(id) + ' 天';
        node.innerHTML = itemIcon(id, item.emoji);
        nodes.push(node);
    });
    el.petItems.replaceChildren(...nodes);
}


function react(kind) {
    ['happy', 'yum', 'clean'].forEach(name => el.pet.classList.remove('react-' + name));
    void el.pet.offsetWidth;
    el.pet.classList.add('react-' + kind);
    clearTimeout(reactionTimer);
    reactionTimer = setTimeout(() => {
        ['happy', 'yum', 'clean'].forEach(name => el.pet.classList.remove('react-' + name));
    }, 1700);
}

function showItemBubble(item) {
    if (!el.petTreat) return;
    el.petTreat.innerHTML = itemIcon(item.id, item.emoji);
    el.petTreat.hidden = false;
    el.petTreat.classList.remove('show');
    void el.petTreat.offsetWidth;
    el.petTreat.classList.add('show');
    clearTimeout(treatTimer);
    treatTimer = setTimeout(() => {
        el.petTreat.classList.remove('show');
        el.petTreat.hidden = true;
    }, 2600);
}

function themeDaysLeft() {
    if (!state.theme || !state.themeUntil) return 0;
    return Math.max(0, Math.ceil((state.themeUntil - Date.now()) / 86400000));
}

function toyDaysLeft(id) {
    const until = state.toyUntil[id] || 0;
    if (!until) return 0;
    return Math.max(0, Math.ceil((until - Date.now()) / 86400000));
}

function checkToyExpiry() {
    const expired = TOYS.filter(id => state.upgrades[id] && state.toyUntil[id] && Date.now() >= state.toyUntil[id]);
    if (!expired.length) return;

    expired.forEach(id => {
        const item = SHOP.find(entry => entry.id === id);
        delete state.upgrades[id];
        delete state.toyUntil[id];
        addLog('🧸 「' + (item ? item.name : '玩具') + '」玩旧了，已经不能再用。');
    });
    say('玩具用旧啦，想再玩得去商店买新的。', 4500);
    refreshUI();
    save();
}

function applyTheme(theme) {
    const next = THEMES.includes(theme) ? theme : 'plain';
    state.theme = next;
    state.themeUntil = next === 'plain' ? 0 : Date.now() + THEME_DAYS * 86400000;
    THEMES.forEach(id => {
        document.body.classList.toggle('theme-' + id, state.theme === id);
    });
    renderBag();
    save();
}

function checkThemeExpiry() {
    if (!state.theme || state.theme === 'plain') return;
    if (!state.themeUntil || Date.now() < state.themeUntil) return;

    const item = SHOP.find(entry => entry.id === state.theme);
    const name = item ? '「' + item.name + '」' : '小屋';
    applyTheme('plain');
    addLog('🕰️ ' + name + '主题到期，换回了朴素的布置。');
    say('主题到期啦，小屋变回了朴素的样子。', 4500);
}

function rugDaysLeft() {
    if (!state.rug || !state.rugUntil) return 0;
    return Math.max(0, Math.ceil((state.rugUntil - Date.now()) / 86400000));
}

function applyRug(rug) {
    const next = RUGS.includes(rug) ? rug : '';
    state.rug = next;
    state.rugUntil = next ? Date.now() + RUG_DAYS * 86400000 : 0;
    RUGS.forEach(id => {
        document.body.classList.toggle(id, state.rug === id);
    });
    renderBag();
    save();
}

function checkRugExpiry() {
    if (!state.rug) return;
    if (!state.rugUntil || Date.now() < state.rugUntil) return;

    const item = SHOP.find(entry => entry.id === state.rug);
    const name = item ? '「' + item.name + '」' : '地毯';
    applyRug('');
    addLog('🕰️ ' + name + '到期，小屋换回了原来的地毯。');
    say('地毯到期啦，先铺回了原来那块。', 4500);
}

function refreshUI() {
    renderProfile();
    renderStats();
    renderActions();
    renderDaily();
    renderFoods();
    renderBag();
    renderPetState();
    renderPetItems();
    renderMeta();
}

function renderAll() {
    refreshUI();
    renderLog();
}

/* ---------- 气泡对话 ---------- */
function stateGroup() {
    const s = state;
    if (s.sleeping) return 'sleeping';
    if (s.satiety < 20 || s.mood < 20 || s.clean < 20) return 'sad';
    if (s.satiety < 35) return 'hungry';
    if (s.clean < 42) return 'dirty';
    if (s.energy < 28) return 'tired';
    return 'happy';
}

function pickLine(group) {
    const lines = LINES[group] || LINES.happy;
    let line = lines[Math.floor(Math.random() * lines.length)];
    if (line === lastSpeech && lines.length > 1) {
        line = lines[(lines.indexOf(line) + 1) % lines.length];
    }
    return line;
}

function say(text, duration) {
    lastSpeech = text;
    el.speech.textContent = text;
    el.speech.classList.remove('pop');
    void el.speech.offsetWidth;
    el.speech.classList.add('pop');
    speechStickyUntil = Date.now() + (duration || 4000);
}

function maybeIdleSpeech() {
    const now = Date.now();
    if (now < speechStickyUntil || now < nextIdleAt) return;
    nextIdleAt = now + 14000;
    say(pickLine(stateGroup()), 9000);
}

/* ---------- 特效 ---------- */
function cheer() {
    el.pet.classList.remove('cheer');
    void el.pet.offsetWidth;
    el.pet.classList.add('cheer');
    clearTimeout(cheerTimer);
    cheerTimer = setTimeout(() => el.pet.classList.remove('cheer'), 740);
}

function floatEmoji(char) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = el.stage.getBoundingClientRect();
    const node = document.createElement('span');
    node.className = 'float-emoji';
    node.textContent = char;
    node.style.left = 'calc(50% + ' + Math.round(Math.random() * 80 - 40) + 'px)';
    node.style.top = Math.round(rect.height * 0.52) + 'px';
    el.stage.appendChild(node);

    const animation = node.animate([
        { transform: 'translate(-50%, 0) scale(.8)', opacity: 0 },
        { transform: 'translate(-50%, -28px) scale(1.05)', opacity: 1, offset: 0.25 },
        { transform: 'translate(-50%, -88px) scale(.95)', opacity: 0 }
    ], { duration: 1200, easing: 'ease-out' });

    animation.onfinish = () => node.remove();
}

/* ---------- 日记与成长 ---------- */
function addLog(text) {
    state.log.push(entry(text));
    if (state.log.length > 40) state.log = state.log.slice(-40);
    renderLog();
}

function gainExp(amount) {
    state.exp += amount;

    while (state.exp >= expNeed(state.level)) {
        state.exp -= expNeed(state.level);
        state.level += 1;
        state.coins += 10;
        state.satiety = clamp(state.satiety + 4);
        state.mood = clamp(state.mood + 6);

        addLog('✨ ' + state.name + '升到了 Lv.' + state.level + '「' + stageTitle(state.level) + '」，奖励 10 枚金币！');

        if (state.level === 2) addLog('🧣 ' + state.name + '戴上了你织的小围巾。');
        if (state.level === 5) addLog('🎩 ' + state.name + '得到了一顶小帽子。');
        if (state.level === 9) addLog('👑 ' + state.name + '戴上了毛球王的皇冠。');

        say('我是不是长大了一点？', 4200);
        floatEmoji('✨');
        cheer();
    }
}

function afterAction() {
    refreshUI();
    save();
}

/* ---------- 互动 ---------- */
function requireAwake() {
    if (state.sleeping) {
        say('毛球睡着了，轻一点……', 3000);
        return false;
    }
    return true;
}

function doPlay() {
    if (!requireAwake()) return;
    if (cooldowns.play > Date.now()) return;

    if (state.energy < ACTIONS.play.energy) {
        say('毛球累了，先让它睡一会儿吧。', 3500);
        return;
    }

    const toyBonus = (toyActive('yarn') ? 10 : 0) + (toyActive('carrotplush') ? 12 : 0);
    state.mood = clamp(state.mood + 14 + toyBonus + (state.species === 'rabbit' ? 6 : 0));
    state.energy = clamp(state.energy - 9);
    state.satiety = clamp(state.satiety - 5);
    state.plays += 1;
    completeTask('play');
    cooldowns.play = Date.now() + ACTIONS.play.cooldown;

    gainExp(6);
    addLog('🎾 你陪' + state.name + '追了一会儿毛线球，它开心地转圈。');
    say('再玩一次！再玩一次！', 3500);
    floatEmoji('💛');
    react('happy');
    cheer();
    afterAction();
}

function doBath() {
    if (!requireAwake()) return;
    if (cooldowns.bath > Date.now()) return;

    if (state.clean >= 97) {
        say('毛球已经很干净啦，香香的。', 3500);
        return;
    }

    state.clean = clamp(state.clean + 38 + (toyActive('bubbles') ? 10 : 0));
    state.mood = clamp(state.mood - (state.species === 'cat' ? 3 : 5));
    state.baths += 1;
    completeTask('bath');
    cooldowns.bath = Date.now() + ACTIONS.bath.cooldown;

    gainExp(7);
    addLog('🛁 你给' + state.name + '洗了个热水澡，它甩了甩蓬松的毛。');
    say('香喷喷的，喜欢！', 3500);
    floatEmoji('💧');
    react('clean');
    cheer();
    afterAction();
}

function walkReward() {
    return 5 + Math.round(state.mood / 10) +
        (state.species === 'dog' ? 5 : 0) +
        (toyActive('frisbee') ? 5 : 0);
}

function doWalk() {
    if (!requireAwake()) return;
    if (cooldowns.walk > Date.now()) return;

    if (state.energy < ACTIONS.walk.energy) {
        say('毛球太累了，走不动啦。', 3500);
        return;
    }

    const gain = walkReward();
    state.coins += gain;
    state.satiety = clamp(state.satiety - 7);
    state.energy = clamp(state.energy - 12);
    state.mood = clamp(state.mood + 8);
    state.clean = clamp(state.clean - 8);
    state.walks += 1;
    completeTask('walk');
    cooldowns.walk = Date.now() + ACTIONS.walk.cooldown;

    gainExp(8);
    addLog('🌿 你带' + state.name + '去小花园散步，捡到了 ' + gain + ' 枚金币。');
    say('外面的风好舒服呀。', 3500);
    floatEmoji('✨');
    react('happy');
    cheer();
    afterAction();
}

function feed(foodId) {
    const food = FOODS.find(item => item.id === foodId);
    if (!food) return;
    if (!requireAwake()) return;

    if (food.species && food.species !== state.species) {
        say(food.name + '是' + SPECIES[food.species].label + '专属的，' + state.name + '吃不了。', 3500);
        return;
    }

    if (state.satiety >= 96) {
        say('肚皮圆滚滚的，实在吃不下啦。', 3500);
        return;
    }

    if (!(state.foodStock[food.id] > 0)) {
        say('食盆空空的，去小商店买一些吧。', 3500);
        return;
    }

    state.foodStock[food.id] -= 1;
    state.satiety = clamp(state.satiety + food.satiety);
    state.mood = clamp(state.mood + food.mood);
    state.clean = clamp(state.clean + food.clean);
    state.feeds += 1;
    if (state.satiety >= 95) completeTask('feed');

    gainExp(food.exp);
    addLog(food.emoji + ' 你喂' + state.name + '吃了' + food.name + '，它吃得津津有味。');

    let line = '肚子暖暖的。';
    if (food.id === 'fish') line = '鱼粮最棒了！';
    if (food.id === 'pudding') line = '甜甜的，好幸福～';
    say(line, 3500);

    floatEmoji('💛');
    showItemBubble(food);
    react('yum');
    cheer();
    afterAction();
}

function useCareItem(id) {
    const item = SHOP.find(entry => entry.id === id);
    if (!item || !item.use) return;

    if (!(state.careStock[id] > 0)) {
        say('背包里没有' + item.name + '了，去商店买一些吧。', 3500);
        return;
    }

    state.careStock[id] -= 1;
    STAT_KEYS.forEach(key => {
        if (item.use[key]) state[key] = clamp(state[key] + item.use[key]);
    });

    addLog(item.emoji + ' 你从背包里拿出' + item.name + '给' + state.name + '用。');
    say('舒服多啦，谢谢你。', 3500);
    showItemBubble(item);
    react('happy');
    refreshUI();
    save();
}

function toggleSleep() {
    if (!state.sleeping) {
        if (state.energy >= 98) {
            say('精神满满，现在还不想睡呢。', 3000);
            return;
        }
        state.sleeping = true;
        state.sleepSeconds = 0;
        addLog('😴 ' + state.name + '蜷成一团，慢慢闭上了眼睛。');
        say('晚安……Zzz', 4000);
    } else {
        state.sleeping = false;
        state.sleepSeconds = 0;
        addLog('🌙 ' + state.name + '醒了过来，伸了一个长长的懒腰。');
        say('睡饱啦，精神多了！', 3500);
    }
    refreshUI();
    save();
}

/* ---------- 商店与换宠物 ---------- */
function shopMessage(text) {
    el.shopMsg.textContent = text;
}

function buyItem(id) {
    const item = SHOP.find(entry => entry.id === id);
    if (!item || !Number.isFinite(item.price)) return;

    if (item.tab === 'toy' && state.upgrades[id]) {
        shopMessage('已经拥有这个玩具啦。');
        return;
    }
    if (item.tab === 'toy' && item.species && !state.ownedSpecies.includes(item.species)) {
        shopMessage('这是' + SPECIES[item.species].label + '专属玩具，先领养一只' + SPECIES[item.species].label + '吧。');
        return;
    }
    if (item.tab === 'theme' && state.themes.includes(id)) {
        applyTheme(id);
        shopMessage('已经换上「' + item.name + '」主题，有效期 ' + THEME_DAYS + ' 天。');
        renderShop();
        return;
    }
    if (item.tab === 'rug' && state.rugs.includes(id)) {
        applyRug(id);
        shopMessage('已经铺上「' + item.name + '」，有效期 ' + RUG_DAYS + ' 天。');
        renderShop();
        return;
    }
    if (state.coins < item.price) {
        shopMessage('金币不够，带' + state.name + '散散步赚一点吧。');
        return;
    }

    state.coins -= item.price;

    if (item.tab === 'food') {
        state.foodStock[id] = Math.min(99, (state.foodStock[id] || 0) + 1);
        shopMessage('买到了' + item.name + '，已经放进食盆。');
        addLog('🛒 你在商店买了' + item.name + '。');
    } else if (item.tab === 'toy') {
        state.upgrades[id] = true;
        state.toyUntil[id] = Date.now() + TOY_DAYS * 86400000;
        shopMessage('买到了' + item.name + '，效果已解锁，可以用 ' + TOY_DAYS + ' 天。');
        addLog('🛒 你给' + SPECIES[item.species].label + '买了新玩具：' + item.name + '。');
    } else if (item.tab === 'theme') {
        state.themes.push(id);
        applyTheme(id);
        shopMessage('已解锁并换上「' + item.name + '」主题，有效期 ' + THEME_DAYS + ' 天。');
        addLog('🛒 你解锁了小屋主题：' + item.name + '，可使用 ' + THEME_DAYS + ' 天。');
    } else if (item.tab === 'rug') {
        state.rugs.push(id);
        applyRug(id);
        shopMessage('已解锁并铺上「' + item.name + '」，有效期 ' + RUG_DAYS + ' 天。');
        addLog('🛒 你买了新地毯：' + item.name + '，可铺 ' + RUG_DAYS + ' 天。');
    } else if (item.use) {
        state.careStock[id] = Math.min(99, (state.careStock[id] || 0) + 1);
        shopMessage('买到了' + item.name + '，已经放进背包，需要时再拿出来用。');
        addLog('🛒 你在商店买了' + item.name + '，收进了背包。');
    }

    save();
    refreshUI();
    renderShop();
}

function shopCard(item) {
    const card = document.createElement('div');
    card.className = 'shop-item';
    card.innerHTML =
        '<span class="shop-emoji" aria-hidden="true">' + itemIcon(item.id, item.emoji) + '</span>' +
        '<span class="shop-info"><b>' + item.name + '</b><small>' + item.desc + '</small></span>';

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'shop-buy';

    if (item.tab === 'food') {
        btn.innerHTML = COIN_ICON + item.price;
        btn.title = '购买一个' + item.name + '，当前拥有 ' + (state.foodStock[item.id] || 0) + ' 个';
    } else if (item.tab === 'toy' && state.upgrades[item.id]) {
        btn.textContent = '剩 ' + toyDaysLeft(item.id) + ' 天';
        btn.disabled = true;
        btn.classList.add('owned-btn');
    } else if (item.tab === 'theme' && state.themes.includes(item.id)) {
        if (state.theme === item.id) {
            btn.textContent = item.id === 'plain' ? '使用中' : '剩 ' + themeDaysLeft() + ' 天';
        } else {
            btn.textContent = '使用';
        }
        btn.disabled = state.theme === item.id;
        btn.classList.add('owned-btn');
    } else if (item.tab === 'rug' && state.rugs.includes(item.id)) {
        btn.textContent = state.rug === item.id ? '剩 ' + rugDaysLeft() + ' 天' : '使用';
        btn.disabled = state.rug === item.id;
        btn.classList.add('owned-btn');
    } else if (item.tab === 'care') {
        btn.innerHTML = COIN_ICON + item.price;
        btn.title = '购买后放进背包，当前背包 ' + (state.careStock[item.id] || 0) + ' 个';
    } else {
        btn.innerHTML = COIN_ICON + item.price;
    }

    btn.addEventListener('click', () => buyItem(item.id));
    card.appendChild(btn);
    return card;
}

function renderShop() {
    el.shopCoins.textContent = state.coins;
    Array.from(el.shopTabs.querySelectorAll('.shop-tab')).forEach(tab => {
        const active = tab.dataset.tab === shopTab;
        tab.classList.toggle('active', active);
        tab.setAttribute('aria-selected', String(active));
    });
    el.shopGrid.replaceChildren(
        ...SHOP.filter(item => item.tab === shopTab).map(shopCard)
    );
}

function openShop() {
    shopTab = 'food';
    shopMessage('');
    renderShop();
    el.shopModal.hidden = false;
}

function adoptMessage(text) {
    if (el.adoptMsg) el.adoptMsg.textContent = text;
}

function renderSpeciesCards() {
    el.speciesGrid.replaceChildren();

    Object.keys(SPECIES).forEach(id => {
        const species = SPECIES[id];
        const owned = state.ownedSpecies.includes(id);
        const current = id === state.species;
        const card = document.createElement('button');
        card.type = 'button';
        card.className = 'species-card';
        card.dataset.species = id;
        if (id === pendingSpecies) card.classList.add('selected');

        let tag;
        if (!state.chosen) tag = '<span class="current-tag owned-tag">免费领养</span>';
        else if (current) tag = '<span class="current-tag">当前宠物</span>';
        else if (owned) tag = '<span class="current-tag owned-tag">已拥有</span>';
        else tag = '<span class="species-price">' + COIN_ICON + ADOPT_COST + '</span>';

        card.innerHTML =
            '<span class="species-emoji" aria-hidden="true">' + speciesIcon(id) + '</span>' +
            '<b>' + species.label + '</b>' +
            '<small>' + species.desc + '</small>' +
            tag;

        card.addEventListener('click', () => {
            pendingSpecies = id;
            adoptMessage('');
            renderSpeciesCards();
        });
        el.speciesGrid.appendChild(card);
    });

    const firstPick = !state.chosen;
    const isCurrent = pendingSpecies === state.species;
    const owned = pendingSpecies ? state.ownedSpecies.includes(pendingSpecies) : false;
    const enough = state.coins >= ADOPT_COST;

    el.adoptConfirm.disabled = !pendingSpecies || (isCurrent && !firstPick) || (!owned && !firstPick && !enough);

    if (!pendingSpecies) {
        el.adoptConfirm.textContent = '先挑一只宠物';
    } else if (firstPick) {
        el.adoptConfirm.textContent = '就选' + SPECIES[pendingSpecies].label;
    } else if (isCurrent) {
        el.adoptConfirm.textContent = '当前宠物';
    } else if (owned) {
        el.adoptConfirm.textContent = '切换到' + SPECIES[pendingSpecies].label;
    } else if (enough) {
        el.adoptConfirm.textContent = '花 ' + ADOPT_COST + ' 金币领养';
    } else {
        el.adoptConfirm.textContent = '金币不足';
    }
}

function openAdopt() {
    pendingSpecies = state.species;
    adoptMessage(state.chosen ? '' : '先挑一只喜欢的宠物吧，第一只免费领养。');
    renderSpeciesCards();
    el.adoptModal.hidden = false;
}

function adoptPet() {
    if (!pendingSpecies) return;

    const target = SPECIES[pendingSpecies];
    const firstPick = !state.chosen;
    if (pendingSpecies === state.species && !firstPick) return;

    const owned = state.ownedSpecies.includes(pendingSpecies);

    if (!firstPick && !owned && state.coins < ADOPT_COST) {
        adoptMessage('金币不够，带' + state.name + '散散步赚一点吧。');
        return;
    }

    if (!owned) {
        if (!firstPick) state.coins -= ADOPT_COST;
        state.ownedSpecies.push(pendingSpecies);
        addLog(firstPick
            ? '🏡 你领养了' + target.label + '，它成了小屋的第一位住客。'
            : '🏡 你花 ' + ADOPT_COST + ' 枚金币领养了' + target.label + '。');
    }
    state.chosen = true;

    if (pendingSpecies === state.species) {
        save();
        refreshUI();
        el.adoptModal.hidden = true;
        say('你好呀，我是' + state.name + '！', 5000);
        return;
    }

    const oldSpecies = state.species;
    const oldName = state.name;
    state.names[oldSpecies] = oldName;
    state.pets[oldSpecies] = snapshotPet(state);

    if (firstPick) {
        // 第一次选宠物，默认的小猫还没真正入住
        state.ownedSpecies = state.ownedSpecies.filter(id => id !== oldSpecies);
        delete state.pets[oldSpecies];
    }

    state.species = pendingSpecies;
    restorePet(state, state.pets[pendingSpecies] || defaultPet());
    state.pets[pendingSpecies] = snapshotPet(state);
    state.name = state.names[pendingSpecies] || target.label;
    cooldowns.play = cooldowns.bath = cooldowns.walk = 0;

    addLog(firstPick
        ? target.emoji + ' ' + state.name + '来到了小屋，成了你的第一位伙伴。'
        : target.emoji + ' ' + state.name + '来到了小屋，和' + oldName + '成为了朋友。');
    save();
    refreshUI();
    el.adoptModal.hidden = true;

    say('你好呀，我是' + state.name + '！', 5000);
    cheer();
    floatEmoji(target.emoji);
}

function openBag() {
    renderBag();
    el.bagModal.hidden = false;
}

function resetDeleteConfirm() {
    deleteArmed = false;
    el.settingWarn.hidden = true;
    el.deleteActions.hidden = true;
    el.settingDelete.disabled = false;
    el.settingDelete.textContent = '删除';
}

function openSettings() {
    el.settingsCode.textContent = HOUSE_ID;
    el.settingsName.textContent = HOUSE.name || '未命名小屋';
    resetDeleteConfirm();
    el.settingsModal.hidden = false;
}

/* ---------- 管理员奖励 ---------- */
const ADMIN_PASSWORD = 'hancs';
const ADMIN_MAX_COINS = 99999;

function adminMessage(text) {
    el.adminMsg.textContent = text;
}

function openAdmin() {
    el.settingsModal.hidden = true;
    resetDeleteConfirm();
    el.adminAmount.value = '100';
    el.adminPassword.value = '';
    adminMessage('');
    el.adminModal.hidden = false;
    el.adminAmount.focus();
}

function grantAdminReward() {
    const amount = Math.floor(Number(el.adminAmount.value));
    if (!Number.isFinite(amount) || amount < 1 || amount > ADMIN_MAX_COINS) {
        adminMessage('请输入 1 ~ ' + ADMIN_MAX_COINS + ' 之间的金币数量。');
        return;
    }

    if (el.adminPassword.value.trim() !== ADMIN_PASSWORD) {
        adminMessage('密码不对，无法领取奖励。');
        return;
    }

    state.coins += amount;
    addLog('🎁 管理员奖励：金币 ×' + amount + '。');
    adminMessage('已领取 ' + amount + ' 枚金币。');
    el.adminPassword.value = '';
    refreshUI();
    save();
}

function logoutHouse() {
    PetAuth.clearCurrentHouse();
    location.href = 'login.html';
}

function deleteCurrentHouse() {
    if (!deleteArmed) return;
    PetAuth.deleteHouse(HOUSE_ID);
    PetAuth.clearCurrentHouse();
    location.replace('login.html');
}

function closeModals() {
    el.shopModal.hidden = true;
    el.adoptModal.hidden = true;
    el.bagModal.hidden = true;
    el.settingsModal.hidden = true;
    el.adminModal.hidden = true;
    resetDeleteConfirm();
}

/* ---------- 主循环 ---------- */
function tick() {
    if (ensureDaily()) {
        refreshUI();
        save();
    }
    checkThemeExpiry();
    checkRugExpiry();
    checkToyExpiry();

    const now = Date.now();
    let minutes = (now - state.lastUpdate) / 60000;

    if (minutes > 0) {
        minutes = Math.min(minutes, OFFLINE_CAP_MIN);
        const wasSleeping = state.sleeping;

        applyDecayAll(minutes);
        state.lastUpdate = now;

        if (wasSleeping && !state.sleeping) {
            addLog('😴 ' + state.name + '睡饱了，自己醒了过来。');
            say('睡到自然醒，好舒服。', 4000);
        }

        refreshUI();
        maybeIdleSpeech();

        if (now - lastSave > 15000) {
            save();
            lastSave = now;
        }
    }
}

/* ---------- 事件与启动 ---------- */
function bindEvents() {
    el.actionBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const action = btn.dataset.action;
            if (action === 'play') doPlay();
            else if (action === 'bath') doBath();
            else if (action === 'walk') doWalk();
            else if (action === 'sleep') toggleSleep();
        });
    });

    el.foodList.addEventListener('click', event => {
        const btn = event.target.closest('.food');
        if (btn) feed(btn.dataset.food);
    });

    el.nameInput.addEventListener('input', () => {
        state.name = (el.nameInput.value.trim() || state.names[state.species] || '毛球').slice(0, 8);
        state.names[state.species] = state.name;
        save();
    });

    el.nameInput.addEventListener('blur', () => {
        state.name = (el.nameInput.value.trim() || state.names[state.species] || '毛球').slice(0, 8);
        state.names[state.species] = state.name;
        el.nameInput.value = state.name;
        save();
        refreshUI();
    });

    el.nameInput.addEventListener('keydown', event => {
        if (event.key === 'Enter') el.nameInput.blur();
    });

    el.reset.addEventListener('click', () => {
        if (!window.confirm('确定要重新开始吗？毛球的成长记录会被清空。')) return;

        try {
            localStorage.removeItem(PetAuth.stateKey(HOUSE_ID));
        } catch (_) { /* 忽略 */ }

        state = defaultState();
        state.log.push(entry('🏡 你迎接了一只新的小毛球。'));
        cooldowns.play = cooldowns.bath = cooldowns.walk = 0;
        pendingSpecies = state.species;
        applyTheme('plain');
        el.nameInput.value = state.name;
        lastSave = Date.now();
        closeModals();

        renderAll();
        save();
        say('你好呀，以后请多关照！', 5000);
        openAdopt();
    });

    el.openShop.addEventListener('click', openShop);
    el.openAdopt.addEventListener('click', openAdopt);
    el.openBag.addEventListener('click', openBag);
    el.openSettings.addEventListener('click', openSettings);
    el.adoptConfirm.addEventListener('click', adoptPet);

    el.settingLogout.addEventListener('click', logoutHouse);
    el.settingAdmin.addEventListener('click', openAdmin);
    el.adminConfirm.addEventListener('click', grantAdminReward);
    el.adminPassword.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
            event.preventDefault();
            grantAdminReward();
        }
    });
    el.settingDelete.addEventListener('click', () => {
        deleteArmed = true;
        el.settingWarn.hidden = false;
        el.deleteActions.hidden = false;
        el.settingDelete.disabled = true;
        el.settingDelete.textContent = '待确认';
    });
    el.deleteCancel.addEventListener('click', resetDeleteConfirm);
    el.deleteConfirm.addEventListener('click', deleteCurrentHouse);

    el.shopTabs.addEventListener('click', event => {
        const tab = event.target.closest('.shop-tab');
        if (!tab) return;
        shopTab = tab.dataset.tab;
        shopMessage('');
        renderShop();
    });

    el.bagTabs.addEventListener('click', event => {
        const tab = event.target.closest('.shop-tab');
        if (!tab) return;
        bagTab = tab.dataset.bag;
        renderBag();
    });

    document.querySelectorAll('[data-close]').forEach(btn => {
        btn.addEventListener('click', () => {
            const modal = btn.closest('.modal');
            if (!modal) return;
            modal.hidden = true;
            if (modal === el.settingsModal) resetDeleteConfirm();
        });
    });

    [el.shopModal, el.adoptModal, el.bagModal, el.settingsModal, el.adminModal].forEach(modal => {
        modal.addEventListener('click', event => {
            if (event.target !== modal) return;
            modal.hidden = true;
            if (modal === el.settingsModal) resetDeleteConfirm();
        });
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeModals();
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) save();
        else tick();
    });

    window.addEventListener('pagehide', save);
}

function init() {
    state = loadState();
    el.houseCode.textContent = HOUSE_ID;

    if (!state.log.length) {
        state.log.push(entry('🏡 ' + state.name + '搬进了小屋，好奇地四处张望。'));
    }

    THEMES.forEach(id => {
        document.body.classList.toggle('theme-' + id, state.theme === id);
    });
    RUGS.forEach(id => {
        document.body.classList.toggle(id, state.rug === id);
    });

    el.nameInput.value = state.name;
    buildFoods();
    bindEvents();
    renderAll();

    if (state.offlineNote) {
        say('你回来啦！我等了你 ' + formatSpan(state.offlineNote) + '。', 6000);
        delete state.offlineNote;
    } else {
        say(pickLine(stateGroup()), 7000);
    }

    // 刚创建的小屋：先让玩家挑一只宠物
    if (!state.chosen) openAdopt();

    nextIdleAt = Date.now() + 10000;
    lastSave = Date.now();
    save();

    setInterval(tick, 1000);
}

if (HOUSE) init();
