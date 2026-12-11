/* 本地小屋账号：数据只保存在当前浏览器，不具备服务器级安全性 */
(function (global) {
    const HOUSES_KEY = 'hcs-pet-houses-v1';
    const LEGACY_KEY = 'hcs-pet-house-v1';
    const SESSION_KEY = 'hcs-current-house';

    function readJSON(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch (_) {
            return fallback;
        }
    }

    function loadHouses() {
        const data = readJSON(HOUSES_KEY, {});
        return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
    }

    function saveHouses(houses) {
        localStorage.setItem(HOUSES_KEY, JSON.stringify(houses));
    }

    function hashPassword(id, password) {
        const input = id + '::' + password;
        let hash = 2166136261;
        for (let i = 0; i < input.length; i += 1) {
            hash ^= input.charCodeAt(i);
            hash = Math.imul(hash, 16777619);
        }
        return (hash >>> 0).toString(16);
    }

    function stateKey(id) {
        return 'hcs-pet-house-state-v1:' + id;
    }

    function generateHouseId() {
        const houses = loadHouses();
        let id = '';
        do {
            id = String(Math.floor(100000 + Math.random() * 900000));
        } while (houses[id]);
        return id;
    }

    function createHouse(name, password) {
        const houses = loadHouses();
        const id = generateHouseId();
        houses[id] = {
            name: String(name || '').trim().slice(0, 12),
            password: hashPassword(id, password),
            createdAt: Date.now()
        };
        saveHouses(houses);

        const legacy = readJSON(LEGACY_KEY, null);
        if (legacy && typeof legacy === 'object') {
            localStorage.setItem(stateKey(id), JSON.stringify(legacy));
            localStorage.removeItem(LEGACY_KEY);
        }
        return id;
    }

    function verifyHouse(id, password) {
        const house = loadHouses()[id];
        return Boolean(house) && house.password === hashPassword(id, password);
    }

    function getHouse(id) {
        return loadHouses()[id] || null;
    }

    function findHouseByName(name) {
        const target = String(name || '').trim().toLowerCase();
        if (!target) return null;
        const houses = loadHouses();
        const id = Object.keys(houses).find(key => {
            const house = houses[key];
            return Boolean(house) && typeof house.name === 'string' && house.name.trim().toLowerCase() === target;
        });
        return id ? Object.assign({ id }, houses[id]) : null;
    }

    function isNameTaken(name) {
        return Boolean(findHouseByName(name));
    }

    /* 早期小屋没有名称：按编号自动补一个，保证仍可登录 */
    function migrateLegacyNames() {
        const houses = loadHouses();
        const created = [];
        let changed = false;
        Object.keys(houses).forEach(id => {
            const house = houses[id];
            if (!house) return;
            if (typeof house.name === 'string' && house.name.trim()) return;
            house.name = '小屋' + id;
            created.push(house.name);
            changed = true;
        });
        if (changed) saveHouses(houses);
        return created;
    }

    function loadHouseState(id) {
        return readJSON(stateKey(id), null);
    }

    function saveHouseState(id, state) {
        localStorage.setItem(stateKey(id), JSON.stringify(state));
    }

    function setCurrentHouse(id) {
        sessionStorage.setItem(SESSION_KEY, id);
    }

    function getCurrentHouse() {
        return sessionStorage.getItem(SESSION_KEY) || '';
    }

    function clearCurrentHouse() {
        sessionStorage.removeItem(SESSION_KEY);
    }

    function deleteHouse(id) {
        const houses = loadHouses();
        if (!houses[id]) return false;
        delete houses[id];
        saveHouses(houses);
        try {
            localStorage.removeItem(stateKey(id));
        } catch (_) {
            return false;
        }
        return true;
    }

    function hasLegacySave() {
        return Boolean(readJSON(LEGACY_KEY, null));
    }

    global.PetAuth = {
        loadHouses,
        createHouse,
        verifyHouse,
        getHouse,
        findHouseByName,
        isNameTaken,
        migrateLegacyNames,
        loadHouseState,
        saveHouseState,
        setCurrentHouse,
        getCurrentHouse,
        clearCurrentHouse,
        deleteHouse,
        hasLegacySave,
        generateHouseId,
        hashPassword,
        stateKey
    };
})(window);
