(() => {
    'use strict';
    const $ = (s, p = document) => p.querySelector(s), $$ = (s, p = document) => [...p.querySelectorAll(s)];
    const routes = window.PARSLEY_ROUTES || {}, body = document.body, menu = $('#menu-panel'), trigger = $('#menu-trigger'), footer = $('.footer'), back = $('.back-top');
    const boot = window.PARSLEY_ENTRY || {};
    const reloading = boot.resume;
    const refreshEntry = boot.type === 'reload';
    let restoring = true, stopRestore = () => {}, entryId;
    const scrollKey = url => 'parsley:scroll:' + url.pathname + url.search + url.hash;
    const entryKey = id => 'parsley:entry:' + id;
    const anchorKey = id => entryKey(id) + ':section';
    function sectionAnchor(y) {
        const sections = $$('#main > section, .footer');
        const index = sections.findLastIndex(el => el.getBoundingClientRect().top + scrollY <= y + 1);
        if (index < 0) return null;
        const el = sections[index], rect = el.getBoundingClientRect();
        return { page: current, index, offset: y - (rect.top + scrollY) };
    }
    function anchoredY(y) {
        if (y === 0 || !entryId) return y;
        try {
            const a = JSON.parse(sessionStorage.getItem(anchorKey(entryId)) || 'null');
            if (a?.page !== current || !Number.isFinite(a.offset)) return y;
            const el = $$('#main > section, .footer')[a.index];
            if (el) return Math.max(0, el.getBoundingClientRect().top + scrollY + Math.min(a.offset, Math.max(0, el.getBoundingClientRect().height - 1)));
        } catch {}
        return y;
    }
    function readScroll(url) {
        const state = history.state?.parsley;
        if (state?.url !== url.href) return null;
        try { const v = sessionStorage.getItem(entryKey(state.id)); if (v !== null) return Math.max(0, Number(v) || 0); } catch {}
        return Math.max(0, Number(state.y) || 0);
    }
    function bindEntry(url, y = 0, push = false) {
        const old = history.state?.parsley;
        const id = !push && old?.url === url.href ? old.id : Date.now().toString(36) + Math.random().toString(36).slice(2);
        const state = { ...history.state, parsley: { id, url: url.href, y } };
        try { history[push ? 'pushState' : 'replaceState'](state, '', !push && location.hash.startsWith('#!') && actual().href === url.href ? location.href : url.href); }
        catch { if (push) return false; try { history.replaceState(state, ''); } catch {} }
        entryId = id;
        return true;
    }
    function saveScroll(commit = false) {
        if (restoring || !entryId) return;
        const y = Math.max(0, scrollY);
        positions.set(logical.href, y);
        try { sessionStorage.setItem(entryKey(entryId), String(y)); sessionStorage.setItem(scrollKey(logical), String(y)); const anchor = sectionAnchor(y); if (anchor) sessionStorage.setItem(anchorKey(entryId), JSON.stringify(anchor)); else sessionStorage.removeItem(anchorKey(entryId)); } catch {}
        if (commit && actual().href === logical.href) try { history.replaceState({ ...history.state, parsley: { id: entryId, url: logical.href, y } }, ''); } catch {}
    }
    window.addEventListener('pagehide', () => saveScroll(true));
    document.addEventListener('visibilitychange', () => { if (document.hidden) saveScroll(true); });
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    const file = u => u.pathname.split('/').pop() || 'index.html';
    const actual = () => {
        const u = new URL(location.href);
        if (u.hash.startsWith('#!')) try {
            const target = new URL(u.hash.slice(2), u);
            if (target.origin === u.origin && routes[file(target)] && target.pathname.slice(0, target.pathname.lastIndexOf('/') + 1) === u.pathname.slice(0, u.pathname.lastIndexOf('/') + 1)) return target;
        } catch {}
        return u;
    };
    let current = body.dataset.page + '.html', logical = actual(), controller, observer, pending = new Set(), animations = new Set(), menuFocus, frame = 0;
    const shellAnimations = new Set();
    let headerEntered = false, socialEntered = false;
    const internalNavKey = 'parsley:internal-document-nav';
    const positions = new Map(), opened = () => body.classList.contains('menu-open');
    function updateTop() { const length = document.documentElement.scrollHeight - innerHeight; back.hidden = length < 24 || scrollY < Math.min(300, Math.max(120, innerHeight * .35), Math.max(24, length * .45)) || opened() || body.classList.contains('dialog-open'); }
    function setMenu(open, restore = true, routeChange = false) { if (open === opened())
        return; if (open)
        menuFocus = document.activeElement; menu.classList.toggle('route-close', !open && routeChange); body.classList.toggle('menu-open', open); menu.classList.toggle('is-open', open); menu.inert = !open; menu.setAttribute('aria-hidden', String(!open)); trigger.setAttribute('aria-expanded', String(open)); trigger.setAttribute('aria-label', open ? 'Tutup navigasi' : 'Buka navigasi'); [$('#main'), footer, $('.desktop-nav'), $('.nav-contact'), $('.logo-link')].forEach(el => { if (el)
        el.inert = open; }); if (open)
        ($('.menu-list a[aria-current]', menu) || $('a', menu))?.focus({ preventScroll: true });
    else if (restore)
        (menuFocus?.isConnected ? menuFocus : trigger).focus({ preventScroll: true }); updateTop(); }
    trigger.addEventListener('click', () => setMenu(!opened()));
    document.addEventListener('keydown', e => { if (!opened())
        return; if (e.key === 'Escape') {
        e.preventDefault();
        setMenu(false);
    } if (e.key === 'Tab') {
        const items = [trigger, ...$$('a[href]', menu)], i = items.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) {
            e.preventDefault();
            items.at(-1).focus();
        }
        else if (!e.shiftKey && i === items.length - 1) {
            e.preventDefault();
            trigger.focus();
        }
    } });
    back.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduced.matches ? 'instant' : 'smooth' }));
    const motion = { stagger: 135, maxDelay: 945, lead: 80, photoDelay: 250 };
    let nextRevealAt = 0;
    function animate(el, keys, duration, delay = 0, owner = animations) {
        if (!el || reduced.matches || !el.animate || (el.closest('.site-header,.social-controls') && owner !== shellAnimations)) return;
        const animation = el.animate(keys, { duration, delay, easing: 'cubic-bezier(.22,.72,.24,1)', fill: 'backwards' });
        owner.add(animation);
        animation.onfinish = animation.oncancel = () => owner.delete(animation);
        return animation;
    }
    // Persistent shell enters only once per document, never during a route update.
    function enterHeader() {
        if (headerEntered) return;
        headerEntered = true;
        $$('.site-header [data-refresh-enter]').filter(rendered).forEach((el, i) => {
            animate(el, [{ opacity: 0, translate: '0 -8px' }, { opacity: 1, translate: '0 0' }], 650, 100 + i * 55, shellAnimations);
        });
    }
    function settleHeader() {
        for (const a of shellAnimations) {
            if (a.effect?.target?.closest('.site-header')) { a.finish(); shellAnimations.delete(a); }
        }
    }
    function enterSocialControls() {
        if (socialEntered) return;
        socialEntered = true;
        $$('.social-controls > a[data-refresh-enter]').forEach((el, i) => {
            animate(el, [{ opacity: 0, translate: '0 18px' }, { opacity: 1, translate: '0 0' }], 750, 320 + i * 140, shellAnimations);
        });
    }
    function release(el) {
        pending.delete(el);
        observer?.unobserve(el);
        el.classList.remove('motion-pending');
    }
    function reveal(el, delay = 0) {
        if (!pending.has(el)) return;
        const hero = !!el.closest('.home-hero,.interior-hero');
        const photo = el.matches('.photo,article,.experience-card,.feature-big,.feature-small,.product-card,.story-photos,.atmosphere-images,.location-card') || !!el.querySelector('.photo');
        const y = hero ? 24 : photo ? 34 : 36;
        // Use the same fully hidden delay and entrance for every queued element.
        animate(el, [{ opacity: 0, translate: `0 ${y}px` }, { opacity: 1, translate: '0 0' }], hero ? 850 : photo ? 1000 : 850, delay);
        const img = $('[data-menu-photo]', el);
        if (img) animate(img, [{ opacity: 0 }, { opacity: 1 }], 950, delay + motion.photoDelay);
        release(el);
    }
    const rendered = el => !el.closest('[hidden]') && el.getClientRects().length > 0;
    function register(el) {
        if (reduced.matches || !el.animate || !el.closest('#main,.footer') || !rendered(el) || pending.has(el)) return;
        pending.add(el);
        el.classList.add('motion-pending');
        observer?.observe(el);
    }
    function revealBatch(elements) {
        const now = performance.now();
        elements.sort((a, b) => {
            const difference = a.getBoundingClientRect().top - b.getBoundingClientRect().top;
            return Math.abs(difference) > 12 ? difference : (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
        });
        let start = Math.max(now + motion.lead, nextRevealAt);
        for (const el of elements) {
            if (!pending.has(el)) continue;
            reveal(el, Math.min(start - now, motion.maxDelay));
            start += motion.stagger;
        }
        nextRevealAt = Math.min(start, now + motion.maxDelay);
    }
    function visiblePass() {
        const visible = [];
        for (const el of pending) {
            if (!rendered(el)) continue;
            const r = el.getBoundingClientRect();
            // Keep above- and below-viewport targets armed until they enter.
            if (r.bottom > 0 && r.top < innerHeight) visible.push(el);
        }
        if (visible.length) revealBatch(visible);
    }
    function schedulePass() {
        if (!frame) frame = requestAnimationFrame(() => {
            frame = 0;
            visiblePass();
            updateTop();
            saveScroll();
        });
    }
    function clearMotion() {
        observer?.disconnect();
        observer = null;
        for (const el of pending) el.classList.remove('motion-pending');
        pending.clear();
        for (const a of animations) a.cancel();
        animations.clear();
        nextRevealAt = 0;
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
    }
    function initMotion(stableMedia = false, skipEntry = false, textOnly = false) {
        if (reduced.matches || !Element.prototype.animate) return;
        nextRevealAt = 0;
        if ('IntersectionObserver' in window) observer = new IntersectionObserver(schedulePass, { threshold: 0, rootMargin: '0px' });
        const intersects = el => {
            const r = el.getBoundingClientRect();
            return r.bottom > 0 && r.top < innerHeight;
        };
        const hasMedia = el => el.matches('img,picture,video,.photo') || !!el.querySelector('img,picture,video,.photo');
        if (textOnly) {
            // Visible media stays stable; offscreen cards and photos reveal on entry.
            $$('#main [data-enter],.footer [data-enter]').forEach(el => {
                if (rendered(el) && !intersects(el)) register(el);
            });
            $$('#main [data-refresh-enter],.footer [data-refresh-enter]').forEach(el => {
                if (!rendered(el) || el.closest('.motion-pending') || hasMedia(el)) return;
                if (!intersects(el)) { register(el); return; }
                if (skipEntry) return;
                register(el);
            });
        } else {
            $$('#main [data-enter],.footer [data-enter]').forEach(el => {
                if (!stableMedia) { register(el); return; }
                if (!rendered(el)) return;
                if (!intersects(el)) { register(el); return; }
                if (skipEntry || !el.hasAttribute('data-refresh-enter') || hasMedia(el)) return;
                register(el);
            });
        }
        visiblePass();
    }
    function cleanup() {
        controller?.abort();
        clearMotion();
        const modal = $('#product-modal');
        if (modal?.open) modal.close();
        body.classList.remove('dialog-open');
    }
    // Native select remains the source of truth for form submission.
    function initDropdowns(main, signal) {
        $$('select:not([multiple])', main).filter(s => s.size <= 1).forEach((select, index) => {
            const label = select.closest('label');
            const name = label ? [...label.childNodes].filter(n => n.nodeType === Node.TEXT_NODE).map(n => n.textContent.trim()).filter(Boolean).join(' ') : select.getAttribute('aria-label') || select.name;
            const control = document.createElement('div'), id = `parsley-select-${index}`;
            control.className = 'select-control';
            control.innerHTML = `<button type="button" class="select-trigger" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="${id}"><span class="select-value"></span><svg class="select-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button><div class="select-list" id="${id}" role="listbox" hidden></div>`;
            const button = $('.select-trigger', control), value = $('.select-value', control), list = $('.select-list', control);
            button.setAttribute('aria-label', name); button.setAttribute('aria-required', String(select.required)); list.setAttribute('aria-label', name);
            const options = [...select.options], rows = options.map((option, i) => {
                const row = document.createElement('div'), text = document.createElement('span');
                row.className = 'select-option'; row.id = `${id}-${i}`; row.setAttribute('role', 'option');
                row.setAttribute('aria-disabled', String(option.disabled || !!option.closest('optgroup:disabled')));
                text.textContent = option.label; row.append(text);
                row.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>');
                list.append(row); return row;
            });
            select.after(control); select.hidden = true;
            let active = -1, typed = '', lastType = 0;
            const enabled = i => rows[i]?.getAttribute('aria-disabled') === 'false';
            const isOpen = () => button.getAttribute('aria-expanded') === 'true';
            function sync() {
                value.textContent = options[select.selectedIndex]?.label || 'Choose an option'; button.disabled = select.disabled;
                rows.forEach((row, i) => row.setAttribute('aria-selected', String(i === select.selectedIndex)));
            }
            function highlight(i) {
                if (!enabled(i)) return;
                active = i; rows.forEach((row, j) => row.classList.toggle('is-highlighted', i === j));
                button.setAttribute('aria-activedescendant', rows[i].id);
                const row = rows[i], top = row.offsetTop, bottom = top + row.offsetHeight;
                if (top < list.scrollTop) list.scrollTop = top;
                else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
            }
            function place() {
                const rect = button.getBoundingClientRect();
                const top = $('.site-header')?.getBoundingClientRect().bottom || 0;
                const bottom = window.visualViewport ? window.visualViewport.height + window.visualViewport.offsetTop : innerHeight;
                const below = bottom - rect.bottom - 16, above = rect.top - top - 16;
                const up = below < Math.min(list.scrollHeight + 2, 250) && above > below;
                control.classList.toggle('opens-up', up); list.style.maxHeight = `${Math.max(80, Math.min(300, up ? above : below))}px`;
            }
            function close() {
                if (!isOpen()) return;
                button.setAttribute('aria-expanded', 'false'); button.removeAttribute('aria-activedescendant');
                list.hidden = true; control.classList.remove('is-open'); active = -1; typed = '';
                rows.forEach(row => row.classList.remove('is-highlighted'));
            }
            function open() {
                if (isOpen() || select.disabled) return;
                list.hidden = false; control.classList.add('is-open'); button.setAttribute('aria-expanded', 'true');
                place(); highlight(enabled(select.selectedIndex) ? select.selectedIndex : rows.findIndex((_, i) => enabled(i)));
            }
            function choose(i) {
                if (!enabled(i)) return;
                const changed = select.selectedIndex !== i; select.selectedIndex = i; sync(); close(); button.focus({ preventScroll: true });
                if (changed) { select.dispatchEvent(new Event('input', { bubbles: true })); select.dispatchEvent(new Event('change', { bubbles: true })); }
            }
            function move(step) {
                for (let i = active + step; i >= 0 && i < rows.length; i += step) if (enabled(i)) { highlight(i); break; }
            }
            button.addEventListener('click', () => isOpen() ? close() : open(), { signal });
            button.addEventListener('keydown', e => {
                const key = e.key;
                if (key === 'Tab') { close(); return; }
                if (key === 'Escape' && isOpen()) { e.preventDefault(); e.stopPropagation(); close(); return; }
                if (['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' '].includes(key)) {
                    e.preventDefault(); const wasOpen = isOpen(); if (!wasOpen) open();
                    if (key === 'Home') highlight(rows.findIndex((_, i) => enabled(i)));
                    else if (key === 'End') highlight(rows.map((_, i) => i).reverse().find(enabled));
                    else if (wasOpen && key === 'ArrowDown') move(1);
                    else if (wasOpen && key === 'ArrowUp') move(-1);
                    else if (wasOpen && (key === 'Enter' || key === ' ')) choose(active);
                } else if (key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
                    e.preventDefault(); if (!isOpen()) open();
                    const now = performance.now(); typed = now - lastType > 600 ? key.toLowerCase() : typed + key.toLowerCase(); lastType = now;
                    const found = options.findIndex((option, i) => enabled(i) && option.label.toLowerCase().startsWith(typed));
                    if (found >= 0) highlight(found);
                }
            }, { signal });
            list.addEventListener('mousedown', e => e.preventDefault(), { signal });
            list.addEventListener('click', e => { const row = e.target.closest('.select-option'); if (row) choose(rows.indexOf(row)); }, { signal });
            document.addEventListener('pointerdown', e => { if (!control.contains(e.target)) close(); }, { signal });
            document.addEventListener('focusin', e => { if (!control.contains(e.target)) close(); }, { signal });
            window.addEventListener('resize', () => { if (isOpen()) place(); }, { signal });
            window.addEventListener('scroll', () => { if (isOpen()) place(); }, { passive: true, signal });
            window.addEventListener('pagehide', close, { signal });
            select.addEventListener('change', sync, { signal });
            select.addEventListener('invalid', e => { e.preventDefault(); button.focus(); open(); }, { signal });
            select.form?.addEventListener('reset', () => queueMicrotask(sync), { signal });
            signal.addEventListener('abort', () => { close(); select.hidden = false; control.remove(); }, { once: true });
            sync();
        });
    }
    // Never display a lower-resolution proxy. Keep the matching full-size fallback
    // until the actual image has decoded, then release it without a fade or scale.
    function initPhotoContinuity(main, signal) {
        $$('.photo[data-photo-source]', main).forEach(photo => {
            const img = $('img', photo);
            if (!img) return;
            const ready = () => {
                if (!signal.aborted && img.isConnected && img.complete && img.naturalWidth > 0)
                    photo.classList.add('photo-ready');
            };
            if (typeof img.decode === 'function') img.decode().then(ready, () => {
                if (!signal.aborted && !img.complete) img.addEventListener('load', ready, { once: true, signal });
            });
            else if (img.complete) ready();
            else img.addEventListener('load', ready, { once: true, signal });
        });
    }
    function initRoute(preserveVisible = false, skipMotion = false, textOnly = false) {
        controller = new AbortController();
        const { signal } = controller, main = $('#main'), search = $('#catalog-search'), modal = $('#product-modal'), chips = $$('[data-filter]', main);
        initPhotoContinuity(main, signal);
        initDropdowns(main, signal);
        let filter = 'all', modalFocus;
        function filterProducts() { const q = (search?.value || '').trim().toLowerCase(); let count = 0; $$('.product-card', main).forEach(card => { const was = card.hidden, ok = (filter === 'all' || card.dataset.category === filter) && (!q || (card.dataset.name + ' ' + card.dataset.category).includes(q)); card.hidden = !ok; if (ok) {
            count++;
            if (was && !reduced.matches)
                register(card);
        }
        else {
            release(card);
            card.getAnimations().forEach(a => a.cancel());
            $('[data-menu-photo]', card)?.getAnimations().forEach(a => a.cancel());
        } }); const none = $('#no-results'); if (none) {
            none.hidden = count !== 0;
            none.setAttribute('role', 'status');
        } schedulePass(); }
        function setFilter(value) { filter = value; chips.forEach(b => { const selected = b.dataset.filter === value; b.classList.toggle('active', selected); b.setAttribute('aria-pressed', String(selected)); }); filterProducts(); }
        search?.addEventListener('input', filterProducts, { signal });
        chips.forEach(b => b.addEventListener('click', () => setFilter(b.dataset.filter), { signal }));
        $('[data-reset]', main)?.addEventListener('click', () => { search.value = ''; setFilter('all'); }, { signal });
        $$('[data-product]', main).forEach(b => b.addEventListener('click', () => { if (!modal || modal.open)
            return; const card = b.closest('.product-card'), name = $('h3', card).textContent.trim(), desc = $('.product-caption p', card).textContent.trim(); $('#modal-title').textContent = name; $('#modal-description').textContent = desc + ' Foto ilustrasi untuk preview. Silakan konfirmasi produk dan ketersediaan kepada tim Parsley.'; $('#modal-photo').src = $('img', card).getAttribute('src'); $('#modal-photo').alt = name; $('.modal-details .btn', modal).href = 'https://wa.me/628112662300?text=' + encodeURIComponent('Halo tim Parsley, saya ingin bertanya mengenai ' + name + '.'); modalFocus = b; modal.showModal(); body.classList.add('dialog-open'); updateTop(); }, { signal }));
        if (modal) {
            $('.modal-close', modal).addEventListener('click', () => modal.close(), { signal });
            modal.addEventListener('close', () => { body.classList.remove('dialog-open'); modalFocus?.focus({ preventScroll: true }); updateTop(); }, { signal });
            modal.addEventListener('click', e => { if (e.target === modal) {
                const r = modal.getBoundingClientRect();
                if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
                    modal.close();
            } }, { signal });
        }
        $('#contact-form')?.addEventListener('submit', e => { e.preventDefault(); const form = e.currentTarget; if (!form.reportValidity())
            return; const fd = new FormData(form), topic = fd.get('topic'), num = topic === 'Event / Catering' ? '628112662500' : '628112662300', msg = `Halo tim Parsley, saya ${fd.get('name')}.\nKeperluan: ${topic}\n${fd.get('message')}`; window.open('https://wa.me/' + num + '?text=' + encodeURIComponent(msg), '_blank', 'noopener,noreferrer'); }, { signal });
        $$('.reviews-viewport', main).forEach(v => { const track = $('.reviews-track', v); v.addEventListener('pointerdown', () => track.classList.add('is-paused'), { signal }); ['pointerup', 'pointercancel', 'pointerleave'].forEach(type => v.addEventListener(type, () => track.classList.remove('is-paused'), { signal })); });
        initMotion(preserveVisible, skipMotion, textOnly);
        updateTop();
    }
    function updateNav() { $$('.desktop-nav a,.menu-list a,.nav-contact').forEach(a => { const selected = file(new URL(a.href)) === current; a.classList.toggle(a.closest('.menu-list') ? 'current' : 'active', selected); if (selected)
        a.setAttribute('aria-current', 'page');
    else
        a.removeAttribute('aria-current'); }); }
    function position(url, y = null) { let anchor; try {
        anchor = url.hash && document.getElementById(decodeURIComponent(url.hash.slice(1)));
    }
    catch { } if (anchor && y === null)
        anchor.scrollIntoView({ behavior: 'instant' });
    else
        window.scrollTo({ top: y ?? 0, behavior: 'instant' }); updateTop(); }
    function render(url, restore = null, preserveVisible = false, skipMotion = false, textOnly = false) { const key = file(url), data = routes[key]; if (!data)
        return; setMenu(false, false, true); if (key !== current) {
        settleHeader();
        cleanup();
        $('#product-modal')?.remove();
        const t = document.createElement('template');
        t.innerHTML = data.main;
        $('#main').replaceWith(t.content);
        if (data.dialog) {
            const d = document.createElement('template');
            d.innerHTML = data.dialog;
            body.append(d.content);
        }
        current = key;
        body.dataset.page = data.page;
        document.title = data.title;
        $('meta[name=description]').content = data.description;
        updateNav();
        position(url, restore === null ? null : anchoredY(restore));
        initRoute(preserveVisible, skipMotion, textOnly);
        $('#main').setAttribute('tabindex', '-1');
        if (restore === null) $('#main').focus({ preventScroll: true });
    }
    else
        position(url, restore === null ? null : anchoredY(restore)); logical = url; }
    function navigate(url) {
        if (!routes[file(url)]) return;
        if (file(url) === current && url.search === logical.search && !url.hash) { setMenu(false, true, true); return; }
        stopRestore(); saveScroll(true);
        if (!bindEntry(url, 0, true)) {
            // Some preview/file environments reject pathname changes. Keep the live shell
            // by using a same-document fragment route before falling back to a new document.
            const fallback = new URL(location.href);
            fallback.hash = '!' + url.pathname + url.search + url.hash;
            const id = Date.now().toString(36) + Math.random().toString(36).slice(2);
            try {
                history.pushState({ ...history.state, parsley: { id, url: url.href, y: 0 } }, '', fallback.href);
                entryId = id;
            } catch {
                try { sessionStorage.setItem(internalNavKey, JSON.stringify({ url: url.href, at: Date.now() })); } catch {}
                location.assign(url.href); return;
            }
        }
        render(url); saveScroll(true);
    }
    function restoreRoute() {
        const url = actual();
        if (url.href === logical.href && history.state?.parsley?.id === entryId) return;
        stopRestore(); saveScroll();
        const y = readScroll(url) ?? positions.get(url.href) ?? null;
        bindEntry(url, y ?? 0);
        render(url, y, y !== null, y !== null);
        if (y !== null) stabilize(y); else saveScroll(true);
    }
    // Correct late font layout changes; deliberate input ends restoration.
    function stabilize(y) {
        stopRestore(); restoring = true;
        const root = document.documentElement;
        root.classList.add('scroll-restoring');
        const abort = new AbortController();
        let timer, raf;
        const apply = () => { window.scrollTo({ top: anchoredY(y), behavior: 'instant' }); updateTop(); };
        const finish = () => {
            if (abort.signal.aborted) return;
            abort.abort(); clearTimeout(timer); cancelAnimationFrame(raf);
            root.classList.remove('scroll-restoring'); restoring = false; saveScroll(true);
        };
        stopRestore = finish;
        const ready = () => { if (!abort.signal.aborted) { apply(); finish(); } };
        for (const type of ['wheel','touchstart','pointerdown','keydown']) window.addEventListener(type, finish, { passive: true, signal: abort.signal });
        apply();
        if (document.fonts?.status === 'loading') { raf = requestAnimationFrame(() => { if (!abort.signal.aborted) apply(); }); document.fonts.ready.then(ready, ready); }
        else raf = requestAnimationFrame(ready);
        timer = setTimeout(ready, 900);
    }
    document.addEventListener('click', e => { const a = e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target && a.target !== '_self' || a.hasAttribute('download'))
        return; const raw = a.getAttribute('href'); if (!raw)
        return; const url = new URL(raw, logical); if (url.origin !== location.origin || url.protocol !== location.protocol || !routes[file(url)] || url.pathname.slice(0, url.pathname.lastIndexOf('/') + 1) !== logical.pathname.slice(0, logical.pathname.lastIndexOf('/') + 1))
        return; e.preventDefault(); navigate(url); });
    document.addEventListener('contextmenu', e => { if (e.target.closest('img,.product-picture,.menu-trigger,.back-top'))
        e.preventDefault(); });
    window.addEventListener('popstate', restoreRoute);
    window.addEventListener('hashchange', restoreRoute);
    window.addEventListener('scroll', schedulePass, { passive: true });
    window.addEventListener('resize', schedulePass);
    document.addEventListener('focusin', e => {
        const el = e.target.closest('.motion-pending');
        if (el) release(el);
        for (const target of e.target.closest('#main [data-enter],.footer [data-enter]')?.getAnimations() || []) target.finish();
    });
    window.addEventListener('pageshow', e => { if (e.persisted) {
        setMenu(false, false);
        updateTop();
    } });
    reduced.addEventListener('change', () => {
        if (reduced.matches) {
            clearMotion();
            for (const a of shellAnimations) a.cancel();
            shellAnimations.clear();
        }
    });
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    const initial = actual(), root = document.documentElement;
    // The head's render-blocking deferred scripts commit the route and scroll before first paint.
    const entryReady = root.classList.contains('initial-motion') || (refreshEntry && root.classList.contains('initial-social'));
    const socialReady = root.classList.contains('initial-social');
    const headerReady = root.classList.contains('initial-header');
    const y = reloading ? (readScroll(initial) ?? boot.y ?? 0) : null;
    try {
        bindEntry(initial, y ?? 0);
        if (file(initial) !== current && routes[file(initial)]) render(initial, y, true, !entryReady, refreshEntry);
        else {
            logical = initial; updateNav();
            if (y !== null || initial.hash) position(initial, y === null ? null : anchoredY(y));
            initRoute(true, !entryReady, refreshEntry);
        }
        if (y !== null) stabilize(y); else { restoring = false; saveScroll(true); }
        if (headerReady) enterHeader();
        if (socialReady) enterSocialControls();
    } finally {
        root.classList.remove('initial-motion', 'initial-social', 'initial-header');
        if (!restoring) root.classList.remove('scroll-restoring');
    }
    // Cache only the versioned local photos; navigation HTML and code remain network-managed.
    if ('serviceWorker' in navigator && window.isSecureContext && /^https?:$/.test(location.protocol)) {
        const registerPhotos = () => navigator.serviceWorker.register('./photo-cache.js').catch(() => { /* Normal browser caching remains available. */ });
        if (document.readyState === 'complete') registerPhotos();
        else window.addEventListener('load', registerPhotos, { once: true });
    }
})();
