/* PackZone MC — converted-pack 3D preview (items / blocks / 360° sky) */
(function () {
    'use strict';

    var L = (document.documentElement.lang || 'fa').toLowerCase().indexOf('en') === 0 ? 'en' : 'fa';

    var ITEMS = [
        ['diamond_sword', 'Diamond Sword', 'شمشیر الماسی'],
        ['netherite_sword', 'Netherite Sword', 'شمشیر ندرایت'],
        ['iron_sword', 'Iron Sword', 'شمشیر آهنی'],
        ['golden_sword', 'Golden Sword', 'شمشیر طلایی'],
        ['bow', 'Bow', 'کمان'],
        ['crossbow', 'Crossbow', 'کمان شلیکی'],
        ['arrow', 'Arrow', 'تیر'],
        ['shield', 'Shield', 'سپر'],
        ['elytra', 'Elytra', 'الایترا'],
        ['totem', 'Totem', 'توتم'],
        ['golden_apple', 'Golden Apple', 'سیب طلایی'],
        ['ender_pearl', 'Ender Pearl', 'اندر پرل'],
        ['potion', 'Potion', 'معجون'],
        ['fishing_rod', 'Fishing Rod', 'قلاب ماهیگیری'],
        ['iron_ingot', 'Iron Ingot', 'شمش آهنی'],
        ['gold_ingot', 'Gold Ingot', 'شمش طلایی'],
        ['diamond', 'Diamond', 'الماس'],
        ['diamond_helmet', 'Diamond Helmet', 'کلاه الماسی'],
        ['diamond_chestplate', 'Diamond Chestplate', 'پیراهن الماسی'],
        ['diamond_leggings', 'Diamond Leggings', 'شلوار الماسی'],
        ['diamond_boots', 'Diamond Boots', 'پوتین الماسی'],
        ['diamond_pickaxe', 'Diamond Pickaxe', 'کلنگ الماسی'],
        ['diamond_axe', 'Diamond Axe', 'تبر الماسی']
    ];

    var BLOCKS = [
        ['grass_block|grass', 'Grass Block', 'بلوک چمن'],
        ['dirt', 'Dirt', 'خاک'],
        ['stone', 'Stone', 'سنگ'],
        ['cobblestone', 'Cobblestone', 'سنگ‌فرش'],
        ['oak_planks|planks_oak|planks', 'Oak Planks', 'چوب بلوط (تخته)'],
        ['oak_log|log_oak|log', 'Oak Log', 'تنه‌ی بلوط'],
        ['oak_leaves|leaves_oak|leaves', 'Oak Leaves', 'برگ بلوط'],
        ['glass', 'Glass', 'شیشه'],
        ['crafting_table', 'Crafting Table', 'میز ساخت'],
        ['bookshelf', 'Bookshelf', 'قفسه‌ی کتاب'],
        ['ladder', 'Ladder', 'نردبون'],
        ['tnt', 'TNT', 'تی‌ان‌تی'],
        ['obsidian', 'Obsidian', 'اُبسیدین'],
        ['sand', 'Sand', 'شن'],
        ['bedrock', 'Bedrock', 'بدراک'],
        ['quartz_block', 'Quartz', 'کوارتز'],
        ['netherrack', 'Netherrack', 'سنگ جهنم'],
        ['end_stone', 'End Stone', 'سنگ اِند'],
        ['ice', 'Ice', 'یخ'],
        ['diamond_block', 'Diamond Block', 'بلوک الماس'],
        ['gold_block', 'Gold Block', 'بلوک طلا'],
        ['iron_block', 'Iron Block', 'بلوک آهن']
    ];

    var WOOLS = [
        ['white_wool|wool_colored_white', 'White Wool', 'پشم سفید'],
        ['orange_wool|wool_colored_orange', 'Orange Wool', 'پشم نارنجی'],
        ['magenta_wool|wool_colored_magenta', 'Magenta Wool', 'پشم ارغوانی'],
        ['light_blue_wool|wool_colored_light_blue', 'Light Blue Wool', 'پشم آبی روشن'],
        ['yellow_wool|wool_colored_yellow', 'Yellow Wool', 'پشم زرد'],
        ['lime_wool|wool_colored_lime', 'Lime Wool', 'پشم لیمویی'],
        ['pink_wool|wool_colored_pink', 'Pink Wool', 'پشم صورتی'],
        ['gray_wool|wool_colored_gray', 'Gray Wool', 'پشم خاکستری'],
        ['cyan_wool|wool_colored_cyan', 'Cyan Wool', 'پشم فیروزه‌ای'],
        ['purple_wool|wool_colored_purple', 'Purple Wool', 'پشم بنفش'],
        ['blue_wool|wool_colored_blue', 'Blue Wool', 'پشم آبی'],
        ['green_wool|wool_colored_green', 'Green Wool', 'پشم سبز'],
        ['red_wool|wool_colored_red', 'Red Wool', 'پشم قرمز'],
        ['black_wool|wool_colored_black', 'Black Wool', 'پشم مشکی']
    ];

    var BAD = ['particle', 'destroy', '_stage', 'piston', 'command', 'anvil_', 'door_', 'banner', 'sign_', 'corridor', 'overlay', '_e', '_n'];

    function stem(path) {
        var f = path.split('/').pop();
        return f.replace(/\.png$/i, '').toLowerCase();
    }
    function matchStem(st, tokens) {
        var parts = tokens.split('|');
        for (var i = 0; i < parts.length; i++) {
            var t = parts[i];
            if (st === t || st === t + '_top' || st === t + '_side' || st === t + '_front' || st === t + '_back') return true;
            if (st.indexOf(t + '_') === 0) return true;
            if (st.length > t.length + 1 && st.slice(-(t.length + 1)) === '_' + t) return true;
        }
        return false;
    }
    function esc(s) {
        var d = document.createElement('div');
        d.textContent = s == null ? '' : String(s);
        return d.innerHTML;
    }

    function cellHTML(url, label) {
        return '<div class="pv-cell"><img src="' + url + '" alt="" loading="lazy"><b>' + esc(label) + '</b></div>';
    }

    function buildGrid(zip, entries, cur, gridEl, emptyEl) {
        var used = {};
        var picked = [];
        cur.forEach(function (row) {
            var tokens = row[0];
            for (var i = 0; i < entries.length; i++) {
                var st = stem(entries[i]);
                if (used[entries[i]]) continue;
                if (BAD.some(function (b) { return st.indexOf(b) > -1; })) continue;
                if (matchStem(st, tokens)) { used[entries[i]] = 1; picked.push([entries[i], L === 'fa' ? row[2] : row[1]]); break; }
            }
        });
        if (!picked.length) { emptyEl.hidden = false; gridEl.innerHTML = ''; return; }
        emptyEl.hidden = true;
        var n = 0;
        (function next() {
            if (n >= picked.length || n >= 22) return;
            var it = picked[n++];
            zip.file(it[0]).async('blob').then(function (blob) {
                var url = URL.createObjectURL(blob);
                gridEl.insertAdjacentHTML('beforeend', cellHTML(url, it[1]));
                setTimeout(next, 0);
            });
        })();
    }

    var state = { viewer: null, sets: [], curSet: 0 };

    function plain(s) { return String(s || '').replace(/§[0-9a-fk-or]/g, '').trim(); }

    function openSky(i) {
        if (!state.viewer || !state.sets[i]) return;
        state.curSet = i;
        var chips = document.querySelectorAll('#pvSkySets .pvx-chip');
        chips.forEach && chips.forEach(function (c, j) { c.classList.toggle('is-on', j === i); });
        state.viewer.open(state.sets[i].faces);
        var nm = document.getElementById('pvSkyName');
        if (nm) nm.textContent = state.sets[i].label;
    }

    window.pzConv3D = {
        show: function (bedrockPack, skyData) {
            var card = document.getElementById('pv3dCard');
            if (!card || typeof pzSky360 !== 'function') return;
            card.style.display = 'block';
            try { card.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { }

            var items = [], blocks = [];
            bedrockPack.forEach(function (rel, entry) {
                if (entry.dir) return;
                var l = rel.toLowerCase();
                if (l.indexOf('textures/items/') > -1 && l.slice(-4) === '.png') items.push(rel);
                else if (l.indexOf('textures/blocks/') > -1 && l.slice(-4) === '.png') blocks.push(rel);
            });

            buildGrid(bedrockPack, items, ITEMS, document.getElementById('pvItemsGrid'), document.getElementById('pvItemsEmpty'));
            var bcur = BLOCKS.concat(WOOLS);
            buildGrid(bedrockPack, blocks, bcur, document.getElementById('pvBlocksGrid'), document.getElementById('pvBlocksEmpty'));

            /* skies */
            var sets = [];
            if (Array.isArray(skyData)) {
                skyData.forEach(function (s) {
                    var d = s.data || {};
                    var faces = [0, 1, 2, 3, 4, 5].map(function (i) {
                        var b64 = d['cubemap_' + i + '.png'];
                        return b64 ? 'data:image/png;base64,' + b64 : null;
                    });
                    if (faces.every(function (f) { return f; })) sets.push({ label: plain(s.name) || ('Sky ' + (sets.length + 1)), faces: faces });
                });
            }
            var regPaths = [];
            for (var i = 0; i < 6; i++) {
                var p = 'textures/environment/overworld_cubemap/cubemap_' + i + '.png';
                if (bedrockPack.file(p)) regPaths.push(p);
            }
            if (regPaths.length === 6) {
                sets.push({
                    label: L === 'fa' ? 'اسکای اصلی پک' : 'Main sky',
                    faces: regPaths.slice(),
                    paths: regPaths
                });
            }

            var skyTabBtn = document.querySelector('.pv-tab[data-pv="sky"]');
            var hasSky = sets.length > 0;
            if (skyTabBtn) skyTabBtn.style.display = hasSky ? '' : 'none';
            var skyPanel = document.getElementById('pvSky');
            if (!hasSky) {
                document.getElementById('pvSkyEmpty').hidden = false;
                if (skyPanel && !skyPanel.hidden) skyPanel.hidden = true;
            }

            if (hasSky) {
                var host = document.getElementById('pvSky3d');
                host.innerHTML = '';
                state.viewer = pzSky360({ container: host, spin: true, spinSpeed: .005 });
                state.sets = sets.map(function (s) { return s; });
                var chipBox = document.getElementById('pvSkySets');
                chipBox.innerHTML = sets.map(function (s, i) {
                    return '<button class="pvx-chip' + (i === 0 ? ' is-on' : '') + '" type="button" data-set="' + i + '">' + esc(s.label) + '</button>';
                }).join('');
                chipBox.querySelectorAll('.pvx-chip').forEach(function (b) {
                    b.addEventListener('click', function () { openSky(parseInt(b.getAttribute('data-set'), 10)); });
                });
                /* load face images (paths need async blob decode) */
                var pending = sets.map(function (s) {
                    if (!s.paths) return Promise.resolve(s.faces);
                    return Promise.all(s.paths.map(function (p) {
                        return bedrockPack.file(p).async('blob').then(function (b) { return URL.createObjectURL(b); });
                    })).then(function (faces) { s.faces = faces; return s.faces; });
                });
                Promise.all(pending).then(function () { openSky(0); });
            }

            /* tabs */
            card.querySelectorAll('.pv-tab').forEach(function (b) {
                b.onclick = function () {
                    card.querySelectorAll('.pv-tab').forEach(function (x) { x.classList.toggle('is-on', x === b); });
                    ['items', 'blocks', 'sky'].forEach(function (t) {
                        var el = document.getElementById('pv' + t.charAt(0).toUpperCase() + t.slice(1));
                        if (el) el.hidden = (t !== b.getAttribute('data-pv'));
                    });
                };
            });
            var first = (document.getElementById('pvItemsGrid').children.length || !document.getElementById('pvItemsEmpty').hidden) ? 'items' : 'blocks';
            var fb = card.querySelector('.pv-tab[data-pv="' + first + '"]');
            if (fb) fb.click();
        },
        reset: function () {
            var card = document.getElementById('pv3dCard');
            if (card) card.style.display = 'none';
            state.viewer = null;
            state.sets = [];
        }
    };
})();
