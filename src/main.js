import "./style.css"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import Lenis from "lenis"
import "lenis/dist/lenis.css"
import { SERVICES, PROS } from "./data.js"

gsap.registerPlugin(ScrollTrigger)

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches
if (reduce) document.documentElement.classList.add("reduce")

const nav = document.querySelector("#nav")
const menu = document.querySelector("#menu")
const toggle = document.querySelector("#nav-toggle")
const loader = document.querySelector("#loader")
const input = document.querySelector("#q")
const suggest = document.querySelector("#suggest")
const form = document.querySelector("#search")
const cycle = document.querySelector("#cycle")
const cycleWordEl = document.querySelector("#cycle-word")
const browse = document.querySelector("#browse")
const proGrid = document.querySelector("#pro-grid")
const chipRail = document.querySelector("#chip-rail")
const craftTabs = document.querySelector("#craft-tabs")
const browseCount = document.querySelector("#browse-count")
const browseInput = document.querySelector("#bq")
const auth = document.querySelector("#auth")
const authForm = document.querySelector("#auth-form")
const sheet = document.querySelector("#pro-sheet")

const cycleLabels = [
  { text: "hair.", color: "#d6c7ff" },
  { text: "makeup.", color: "#f3c6d6" },
  { text: "nails.", color: "#f0d2c2" },
  { text: "skin.", color: "#b9d4ff" },
  { text: "mehndi.", color: "#d6ff3f" },
  { text: "styling.", color: "#e6d4ff" },
]
let cycleIndex = 0

const state = {
  craft: "all",
  venue: "all",
  chip: "all",
  sort: "match",
  query: "",
  when: "When",
  near: true,
  saved: new Set(JSON.parse(localStorage.getItem("svaaya-saved") || "[]")),
  authMode: "signin",
  selectedPro: null,
  selectedService: 0,
  user: JSON.parse(localStorage.getItem("svaaya-user") || "null"),
}

const lenis = new Lenis({
  lerp: 0.1,
  smoothWheel: true,
  anchors: false,
})

lenis.on("scroll", ScrollTrigger.update)
gsap.ticker.add((time) => lenis.raf(time * 1000))
gsap.ticker.lagSmoothing(0)
lenis.stop()

function money(n) {
  return `₹${n.toLocaleString("en-IN")}`
}

function stampDate() {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
  const d = new Date()
  const el = document.querySelector("#today")
  if (el) el.textContent = `${days[d.getDay()]} ${String(d.getDate()).padStart(2, "0")} ${months[d.getMonth()]}`
}

function sizeCycle() {
  const current = cycleWordEl.textContent
  let max = 0
  cycleLabels.forEach((label) => {
    cycleWordEl.textContent = label.text
    max = Math.max(max, cycleWordEl.scrollWidth)
  })
  cycleWordEl.textContent = current
  if (max) cycle.style.width = `${max + 8}px`
}

function cycleWord() {
  gsap.killTweensOf(cycleWordEl)
  if (reduce) {
    cycleIndex = (cycleIndex + 1) % cycleLabels.length
    cycleWordEl.textContent = cycleLabels[cycleIndex].text
    cycleWordEl.style.color = cycleLabels[cycleIndex].color
    gsap.set(cycleWordEl, { yPercent: 0 })
    return
  }
  gsap.timeline()
    .to(cycleWordEl, { yPercent: -115, duration: 0.42, ease: "power3.in" })
    .add(() => {
      cycleIndex = (cycleIndex + 1) % cycleLabels.length
      cycleWordEl.textContent = cycleLabels[cycleIndex].text
      cycleWordEl.style.color = cycleLabels[cycleIndex].color
      gsap.set(cycleWordEl, { yPercent: 115 })
    })
    .to(cycleWordEl, { yPercent: 0, duration: 0.48, ease: "power3.out" })
}

function setupCursor() {
  if (!fine || reduce) return
  document.body.classList.add("has-cursor")
  const ring = document.querySelector(".cursor-ring")
  const dot = document.querySelector(".cursor-dot")
  const ringX = gsap.quickTo(ring, "x", { duration: 0.45, ease: "power3" })
  const ringY = gsap.quickTo(ring, "y", { duration: 0.45, ease: "power3" })
  const ringS = gsap.quickTo(ring, "scale", { duration: 0.35, ease: "power3" })
  const dotX = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3" })
  const dotY = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3" })
  window.addEventListener("mousemove", (e) => {
    ringX(e.clientX)
    ringY(e.clientY)
    dotX(e.clientX)
    dotY(e.clientY)
    const hot = e.target.closest("a, button, .trend, .biz-row, .pro-card")
    const field = e.target.closest("input, textarea, select")
    ringS(hot ? 1.7 : 1)
    gsap.to([ring, dot], { opacity: field ? 0 : 1, duration: 0.2, overwrite: "auto" })
  }, { passive: true })
}

function magnet(el, strength = 0.4) {
  if (!fine || reduce) return
  const xTo = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3" })
  const yTo = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3" })
  el.addEventListener("mousemove", (e) => {
    const r = el.getBoundingClientRect()
    xTo((e.clientX - r.left - r.width / 2) * strength)
    yTo((e.clientY - r.top - r.height / 2) * strength)
  })
  el.addEventListener("mouseleave", () => {
    xTo(0)
    yTo(0)
  })
}

function collageParallax() {
  if (!fine || reduce) return
  const root = document.querySelector("#collage")
  const floats = [...root.querySelectorAll(".float")]
  const movers = floats.map((el) => ({
    el,
    depth: Number(el.dataset.depth) || 12,
    x: gsap.quickTo(el, "x", { duration: 0.7, ease: "power3" }),
    y: gsap.quickTo(el, "y", { duration: 0.7, ease: "power3" }),
  }))
  root.addEventListener("mousemove", (e) => {
    const r = root.getBoundingClientRect()
    const rx = (e.clientX - r.left) / r.width - 0.5
    const ry = (e.clientY - r.top) / r.height - 0.5
    movers.forEach((m) => {
      m.x(rx * m.depth * 2.2)
      m.y(ry * m.depth * 2.2)
    })
  })
  root.addEventListener("mouseleave", () => {
    movers.forEach((m) => {
      m.x(0)
      m.y(0)
    })
  })
}

let activeSuggest = -1
let matches = SERVICES.slice()

function renderSuggest(query) {
  const q = query.trim().toLowerCase()
  matches = SERVICES.filter((service) => {
    if (!q) return true
    return service.name.toLowerCase().includes(q) || service.keys.includes(q)
  })
  activeSuggest = matches.length ? 0 : -1
  if (!matches.length) {
    suggest.innerHTML = `<li class="empty">Nothing under that name. Try hair, nails, mehndi.</li>`
  } else {
    suggest.innerHTML = matches.map((service, i) => `
      <li role="option" aria-selected="${i === activeSuggest}">
        <button type="button" data-open-browse="${service.id}" class="${i === activeSuggest ? "is-active" : ""}">
          ${service.name}<span>${service.hint}</span>
        </button>
      </li>
    `).join("")
  }
  suggest.hidden = false
  input.setAttribute("aria-expanded", "true")
}

function closeSuggest() {
  suggest.hidden = true
  input.setAttribute("aria-expanded", "false")
  activeSuggest = -1
}

function goToService(id) {
  closeMenu()
  closeSuggest()
  closeBrowse()
  const panel = document.getElementById(id)
  const st = ScrollTrigger.getById("services-pin")
  if (st && panel) {
    const panels = [...document.querySelectorAll(".panel")]
    const index = panels.indexOf(panel)
    const progress = panels.length > 1 ? index / (panels.length - 1) : 0
    const dest = st.start + (st.end - st.start) * progress
    lenis.scrollTo(dest, { duration: 1.35, force: true })
    return
  }
  if (panel) lenis.scrollTo(panel, { offset: -80, duration: 1.1, force: true })
}

function openMenu() {
  menu.hidden = false
  nav.classList.add("menu-open")
  nav.classList.remove("is-hidden")
  toggle.setAttribute("aria-expanded", "true")
  toggle.setAttribute("aria-label", "Close menu")
  lenis.stop()
  if (!reduce) {
    gsap.fromTo(menu, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35, ease: "power2.out" })
    gsap.fromTo(menu.querySelectorAll("a, .auth-pill"), { y: 28, opacity: 0 }, {
      y: 0,
      opacity: 1,
      duration: 0.55,
      stagger: 0.03,
      ease: "power3.out",
    })
  }
}

function closeMenu() {
  if (menu.hidden) return
  nav.classList.remove("menu-open")
  toggle.setAttribute("aria-expanded", "false")
  toggle.setAttribute("aria-label", "Open menu")
  lenis.start()
  const finish = () => {
    menu.hidden = true
    gsap.set(menu, { autoAlpha: 1 })
  }
  if (reduce) finish()
  else gsap.to(menu, { autoAlpha: 0, duration: 0.28, ease: "power2.in", onComplete: finish })
}

function persistSaved() {
  localStorage.setItem("svaaya-saved", JSON.stringify([...state.saved]))
}

function filteredPros() {
  let list = PROS.slice()
  if (state.craft !== "all") list = list.filter((pro) => pro.craft === state.craft)
  if (state.venue !== "all") list = list.filter((pro) => pro.venue === state.venue)
  if (state.chip !== "all") {
    list = list.filter((pro) => pro.services.some((service) => service.name === state.chip))
  }
  if (state.query) {
    const q = state.query.toLowerCase()
    list = list.filter((pro) => {
      const craft = SERVICES.find((s) => s.id === pro.craft)
      return (
        pro.name.toLowerCase().includes(q)
        || pro.city.toLowerCase().includes(q)
        || craft?.name.toLowerCase().includes(q)
        || pro.services.some((service) => service.name.toLowerCase().includes(q))
      )
    })
  }
  list.sort((a, b) => {
    if (state.sort === "rating") return b.rating - a.rating
    if (state.sort === "price-asc") return a.services[0].price - b.services[0].price
    if (state.sort === "price-desc") return b.services[0].price - a.services[0].price
    return b.match - a.match
  })
  return list
}

function renderTabs() {
  craftTabs.innerHTML = [
    `<button type="button" data-craft="all" class="${state.craft === "all" ? "is-on" : ""}">All</button>`,
    ...SERVICES.map((service) => `
      <button type="button" data-craft="${service.id}" class="${state.craft === service.id ? "is-on" : ""}">${service.name}</button>
    `),
  ].join("")
}

function renderChips() {
  const service = SERVICES.find((item) => item.id === state.craft)
  const chips = service?.chips || []
  if (!chips.length) {
    chipRail.innerHTML = ""
    return
  }
  chipRail.innerHTML = [
    `<button type="button" data-chip="all" class="${state.chip === "all" ? "is-on" : ""}">All</button>`,
    ...chips.map((chip) => `
      <button type="button" data-chip="${chip}" class="${state.chip === chip ? "is-on" : ""}">${chip}</button>
    `),
  ].join("")
}

function renderPros() {
  const list = filteredPros()
  browseCount.textContent = `${list.length} pro${list.length === 1 ? "" : "s"}${state.when !== "When" ? ` · ${state.when}` : ""}${state.near ? " · near you" : ""}`
  if (!list.length) {
    proGrid.innerHTML = `<p class="pro-empty">No pros for that mix. Loosen a filter.</p>`
    return
  }
  proGrid.innerHTML = list.map((pro) => {
    const saved = state.saved.has(pro.id)
    const venue = pro.venue === "home" ? "In home" : "At salon"
    const top = pro.services[0]
    return `
      <article class="pro-card" data-pro="${pro.id}">
        <div class="pro-media">
          ${pro.offer ? `<span class="pro-offer">${pro.offer}</span>` : ""}
          <button class="heart ${saved ? "is-on" : ""}" type="button" data-heart="${pro.id}" aria-label="${saved ? "Unsave" : "Save"} ${pro.name}">${saved ? "♥" : "♡"}</button>
          <img src="${pro.image}" alt="${pro.name}" loading="lazy" />
          <div class="pro-dots" aria-hidden="true"><i class="is-on"></i><i></i><i></i></div>
        </div>
        <div class="pro-head">
          <img src="${pro.avatar}" alt="" />
          <div>
            <strong>${pro.name}</strong>
            <span>${venue} · ${pro.city}</span>
          </div>
        </div>
        <div class="pro-actions">
          <button class="ghost" type="button" data-open-pro="${pro.id}">See all services</button>
          <button class="service-pill" type="button" data-open-pro="${pro.id}">${top.name} · ${top.mins} mins · ${money(top.price)}</button>
        </div>
      </article>
    `
  }).join("")

  if (!reduce) {
    gsap.from(".pro-card", {
      y: 24,
      opacity: 0,
      duration: 0.45,
      stagger: 0.04,
      ease: "power2.out",
      clearProps: "all",
    })
  }
}

function openBrowse(craft = "all", query = "") {
  closeMenu()
  closeSuggest()
  closeSheet()
  state.craft = craft || "all"
  state.chip = "all"
  state.query = query
  browseInput.value = query
  browse.hidden = false
  document.body.classList.add("browse-open")
  nav.classList.add("is-solid")
  nav.classList.remove("is-hidden")
  renderTabs()
  renderChips()
  renderPros()
  lenis.scrollTo(0, { immediate: true, force: true })
  ScrollTrigger.refresh()
  lenis.resize()
  history.replaceState({ view: "browse", craft: state.craft }, "", `#browse${craft !== "all" ? `/${craft}` : ""}`)
}

function closeBrowse() {
  if (browse.hidden) return
  browse.hidden = true
  document.body.classList.remove("browse-open")
  closeSheet()
  history.replaceState({}, "", "#top")
  requestAnimationFrame(() => {
    ScrollTrigger.refresh()
    lenis.resize()
  })
}

function openSheet(proId) {
  const pro = PROS.find((item) => item.id === proId)
  if (!pro) return
  state.selectedPro = pro
  state.selectedService = 0
  const saved = state.saved.has(pro.id)
  document.querySelector("#sheet-image").src = pro.image
  document.querySelector("#sheet-title").textContent = pro.name
  document.querySelector("#sheet-venue").textContent = `${pro.venue === "home" ? "In home" : "At salon"} · ${pro.city}`
  document.querySelector("#sheet-meta").textContent = `${pro.rating} ★ · ${pro.reviews} reviews · ${pro.match}% match`
  const heart = document.querySelector(".sheet-heart")
  heart.dataset.heart = pro.id
  heart.classList.toggle("is-on", saved)
  heart.textContent = saved ? "♥" : "♡"
  document.querySelector("#sheet-services").innerHTML = pro.services.map((service, i) => `
    <button type="button" data-service-index="${i}" class="${i === 0 ? "is-on" : ""}">
      <strong>${service.name}</strong>
      <span>${service.mins} mins · ${money(service.price)}</span>
    </button>
  `).join("")
  sheet.hidden = false
  lenis.stop()
}

function closeSheet() {
  if (sheet.hidden) return
  sheet.hidden = true
  if (auth.hidden && menu.hidden) lenis.start()
}

function setAuthMode(mode) {
  state.authMode = mode
  const title = document.querySelector("#auth-title")
  const kicker = document.querySelector("#auth-kicker")
  const switchBtn = document.querySelector("#auth-switch")
  const nameField = document.querySelector(".auth-name")
  const nameInput = authForm.elements.namedItem("name")
  const note = document.querySelector("#auth-note")
  note.hidden = true
  if (mode === "register") {
    title.textContent = "Create account"
    kicker.textContent = "Join Svaaya"
    switchBtn.textContent = "Already have an account? Sign in"
    nameField.hidden = false
    nameInput.required = true
  } else {
    title.textContent = "Sign in"
    kicker.textContent = "Welcome back"
    switchBtn.textContent = "Need an account? Register"
    nameField.hidden = true
    nameInput.required = false
  }
}

function openAuth(mode = "signin") {
  closeMenu()
  setAuthMode(mode)
  auth.hidden = false
  lenis.stop()
  authForm.elements.namedItem("email").focus()
}

function closeAuth() {
  if (auth.hidden) return
  auth.hidden = true
  if (sheet.hidden && menu.hidden) lenis.start()
}

function bindAuth() {
  document.querySelector("#auth-close").addEventListener("click", closeAuth)
  document.querySelector("#auth-switch").addEventListener("click", () => {
    setAuthMode(state.authMode === "signin" ? "register" : "signin")
  })
  auth.addEventListener("click", (e) => {
    if (e.target === auth) closeAuth()
  })
  authForm.addEventListener("submit", (e) => {
    e.preventDefault()
    const data = new FormData(authForm)
    const user = {
      email: String(data.get("email") || ""),
      name: String(data.get("name") || "").trim() || "Guest",
      mode: state.authMode,
    }
    state.user = user
    localStorage.setItem("svaaya-user", JSON.stringify(user))
    const note = document.querySelector("#auth-note")
    note.hidden = false
    note.textContent = state.authMode === "register"
      ? `Account ready for ${user.name}. You can book now.`
      : `Signed in as ${user.email}.`
    window.setTimeout(closeAuth, 900)
  })
}

function bindBrowse() {
  document.querySelector("#browse-back").addEventListener("click", () => {
    closeBrowse()
    lenis.scrollTo("#top", { immediate: false, force: true })
  })
  document.querySelector("#browse-search").addEventListener("submit", (e) => {
    e.preventDefault()
    state.query = browseInput.value.trim()
    renderPros()
  })
  browseInput.addEventListener("input", () => {
    state.query = browseInput.value.trim()
    renderPros()
  })
  craftTabs.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-craft]")
    if (!btn) return
    state.craft = btn.dataset.craft
    state.chip = "all"
    renderTabs()
    renderChips()
    renderPros()
  })
  chipRail.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-chip]")
    if (!btn) return
    state.chip = btn.dataset.chip
    renderChips()
    renderPros()
  })
  document.querySelector("#venue-filters").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-venue]")
    if (!btn) return
    state.venue = btn.dataset.venue
    document.querySelectorAll("#venue-filters button").forEach((el) => el.classList.toggle("is-on", el === btn))
    renderPros()
  })
  document.querySelector("#sort-by").addEventListener("change", (e) => {
    state.sort = e.target.value
    renderPros()
  })
  document.querySelector("#near-chip").addEventListener("click", (e) => {
    state.near = !state.near
    e.currentTarget.classList.toggle("is-on", state.near)
    renderPros()
  })
  const whenBtn = document.querySelector("#browse-when")
  const whenPop = document.querySelector("#browse-when-pop")
  whenBtn.addEventListener("click", () => {
    whenPop.hidden = !whenPop.hidden
    whenBtn.setAttribute("aria-expanded", String(!whenPop.hidden))
  })
  whenPop.querySelectorAll("[data-browse-when]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.when = btn.dataset.browseWhen
      whenBtn.textContent = state.when
      whenBtn.classList.add("is-on")
      whenPop.hidden = true
      renderPros()
    })
  })
  proGrid.addEventListener("click", (e) => {
    const heart = e.target.closest("[data-heart]")
    if (heart) {
      e.preventDefault()
      const id = heart.dataset.heart
      if (state.saved.has(id)) state.saved.delete(id)
      else state.saved.add(id)
      persistSaved()
      renderPros()
      return
    }
    const open = e.target.closest("[data-open-pro], .pro-card")
    if (!open) return
    openSheet(open.dataset.openPro || open.dataset.pro)
  })
  document.querySelector("#sheet-close").addEventListener("click", closeSheet)
  sheet.addEventListener("click", (e) => {
    if (e.target === sheet) closeSheet()
  })
  document.querySelector("#sheet-services").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-service-index]")
    if (!btn) return
    state.selectedService = Number(btn.dataset.serviceIndex)
    document.querySelectorAll("#sheet-services button").forEach((el) => el.classList.toggle("is-on", el === btn))
  })
  document.querySelector("#sheet-book").addEventListener("click", () => {
    const pro = state.selectedPro
    const service = pro.services[state.selectedService]
    if (!state.user) {
      closeSheet()
      openAuth("signin")
      const note = document.querySelector("#auth-note")
      note.hidden = false
      note.textContent = `Sign in to book ${service.name} with ${pro.name}.`
      return
    }
    closeSheet()
    const toast = document.createElement("div")
    toast.className = "auth-note book-toast"
    toast.textContent = `Booked ${service.name} with ${pro.name} for ${state.when === "When" ? "the next open slot" : state.when}.`
    document.body.appendChild(toast)
    window.setTimeout(() => toast.remove(), 2800)
  })
  document.querySelector(".sheet-heart").addEventListener("click", (e) => {
    const id = e.currentTarget.dataset.heart
    if (!id) return
    if (state.saved.has(id)) state.saved.delete(id)
    else state.saved.add(id)
    persistSaved()
    const saved = state.saved.has(id)
    e.currentTarget.classList.toggle("is-on", saved)
    e.currentTarget.textContent = saved ? "♥" : "♡"
    if (!browse.hidden) renderPros()
  })
}

function bindMenu() {
  toggle.addEventListener("click", () => {
    if (menu.hidden) openMenu()
    else closeMenu()
  })
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeMenu()
      closeSuggest()
      closeAuth()
      closeSheet()
      document.querySelector("#when-pop").hidden = true
      document.querySelector("#browse-when-pop").hidden = true
    }
  })
}

function bindLinks() {
  document.addEventListener("click", (e) => {
    const authBtn = e.target.closest("[data-auth]")
    if (authBtn) {
      e.preventDefault()
      openAuth(authBtn.dataset.auth)
      return
    }
    const openBrowseBtn = e.target.closest("[data-open-browse]")
    if (openBrowseBtn) {
      e.preventDefault()
      openBrowse(openBrowseBtn.dataset.openBrowse || "all")
      return
    }
    const jump = e.target.closest("[data-jump]")
    if (jump) {
      e.preventDefault()
      goToService(jump.dataset.jump)
      return
    }
  })
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      if (a.hasAttribute("data-jump") || a.hasAttribute("data-open-browse") || a.hasAttribute("data-auth")) return
      const id = a.getAttribute("href")
      if (!id || id === "#") return
      e.preventDefault()
      closeMenu()
      if (id === "#browse") {
        openBrowse("all")
        return
      }
      closeBrowse()
      lenis.scrollTo(id, { offset: id === "#top" ? 0 : -8, duration: 1.15, force: true })
    })
  })
}

function bindSearch() {
  input.addEventListener("focus", () => renderSuggest(input.value))
  input.addEventListener("input", () => renderSuggest(input.value))
  input.addEventListener("keydown", (e) => {
    if (suggest.hidden) return
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault()
      if (!matches.length) return
      activeSuggest = e.key === "ArrowDown"
        ? (activeSuggest + 1) % matches.length
        : (activeSuggest - 1 + matches.length) % matches.length
      suggest.querySelectorAll("button").forEach((btn, i) => btn.classList.toggle("is-active", i === activeSuggest))
    }
    if (e.key === "Escape") closeSuggest()
  })
  form.addEventListener("submit", (e) => {
    e.preventDefault()
    const q = input.value.trim()
    closeSuggest()
    if (!q) {
      openBrowse("all")
      return
    }
    const chosen = matches[Math.max(activeSuggest, 0)]
    openBrowse(chosen?.id || "all", q)
  })
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#search")) closeSuggest()
    if (!e.target.closest(".when")) {
      document.querySelector("#when-pop").hidden = true
      document.querySelector("#browse-when-pop").hidden = true
    }
  })
}

function bindWhen() {
  const whenToggle = document.querySelector("#when-toggle")
  const pop = document.querySelector("#when-pop")
  whenToggle.addEventListener("click", () => {
    pop.hidden = !pop.hidden
    whenToggle.setAttribute("aria-expanded", String(!pop.hidden))
  })
  pop.querySelectorAll("[data-when]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.when = btn.dataset.when
      whenToggle.textContent = btn.dataset.when
      whenToggle.classList.add("is-on")
      pop.hidden = true
      whenToggle.setAttribute("aria-expanded", "false")
    })
  })
}

function bindBusiness() {
  const rows = [...document.querySelectorAll(".biz-row")]
  rows.forEach((row) => {
    row.addEventListener("click", () => {
      const wrap = row.querySelector(".biz-body-wrap")
      const open = row.classList.contains("is-open")
      rows.forEach((other) => {
        if (other === row) return
        if (!other.classList.contains("is-open")) return
        other.classList.remove("is-open")
        other.setAttribute("aria-expanded", "false")
        gsap.to(other.querySelector(".biz-body-wrap"), { height: 0, duration: 0.4, ease: "power3.inOut" })
      })
      if (open) {
        row.classList.remove("is-open")
        row.setAttribute("aria-expanded", "false")
        gsap.to(wrap, { height: 0, duration: 0.4, ease: "power3.inOut" })
        return
      }
      row.classList.add("is-open")
      row.setAttribute("aria-expanded", "true")
      gsap.fromTo(wrap, { height: 0 }, { height: wrap.scrollHeight, duration: 0.5, ease: "power3.inOut" })
    })
  })
}

function setupScroll() {
  const progress = document.querySelector(".progress")
  gsap.to(progress, {
    scaleX: 1,
    ease: "none",
    scrollTrigger: { start: 0, end: "max", scrub: 0.2 },
  })

  ScrollTrigger.create({
    trigger: ".hero",
    start: "bottom top+=70",
    onLeave: () => {
      if (!document.body.classList.contains("browse-open")) nav.classList.add("is-solid")
    },
    onEnterBack: () => {
      if (!document.body.classList.contains("browse-open")) nav.classList.remove("is-solid")
    },
  })

  let last = 0
  lenis.on("scroll", () => {
    const y = lenis.animatedScroll
    if (nav.classList.contains("menu-open") || document.body.classList.contains("browse-open")) return
    if (y < 40) nav.classList.remove("is-hidden")
    else if (y > last + 6) nav.classList.add("is-hidden")
    else if (y < last - 6) nav.classList.remove("is-hidden")
    last = y
    if (!reduce) {
      const skew = gsap.utils.clamp(-7, 7, lenis.velocity * 0.12)
      gsap.to(".marquee:not(.slim) .marquee-track", { skewX: skew, duration: 0.4, overwrite: "auto" })
    }
  })

  if (!reduce) {
    gsap.to(".fill-solid", {
      clipPath: "inset(0 0% 0 0)",
      ease: "none",
      scrollTrigger: {
        trigger: ".fill-text",
        start: "top 75%",
        end: "bottom 55%",
        scrub: 0.6,
      },
    })
    gsap.to(".scroll-hint span", {
      x: 10,
      duration: 0.8,
      ease: "power1.inOut",
      yoyo: true,
      repeat: -1,
    })
  } else {
    gsap.set(".fill-solid", { clipPath: "inset(0 0% 0 0)" })
  }

  const mm = gsap.matchMedia()
  mm.add("(min-width: 861px) and (prefers-reduced-motion: no-preference)", () => {
    const section = document.querySelector(".services")
    const track = document.querySelector("#services-track")
    const tween = gsap.to(track, {
      x: () => -(track.scrollWidth - window.innerWidth),
      ease: "none",
      scrollTrigger: {
        id: "services-pin",
        trigger: section,
        pin: true,
        scrub: 0.45,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        end: () => "+=" + Math.max(0, track.scrollWidth - window.innerWidth),
      },
    })
    gsap.utils.toArray(".panel .shot").forEach((shot) => {
      gsap.from(shot, {
        y: 48,
        duration: 0.7,
        ease: "power2.out",
        immediateRender: false,
        scrollTrigger: {
          trigger: shot,
          containerAnimation: tween,
          start: "left 88%",
          toggleActions: "play none none reverse",
        },
      })
    })
  })

  if (!reduce) {
    const quotes = gsap.utils.toArray(".quote-inner")
    quotes.forEach((card, i) => {
      if (i === quotes.length - 1) return
      gsap.to(card, {
        scale: 0.94,
        scrollTrigger: {
          trigger: quotes[i + 1],
          start: "top 85%",
          end: "top 20%",
          scrub: true,
        },
      })
    })
  }

  document.querySelectorAll("[data-marquee]").forEach((track) => {
    if (reduce) return
    const group = track.querySelector(".marquee-group")
    const distance = group.offsetWidth
    const reverse = track.dataset.reverse === "true"
    const speed = Number(track.dataset.speed) || 30
    gsap.fromTo(track, { x: reverse ? -distance : 0 }, {
      x: reverse ? 0 : -distance,
      duration: speed,
      ease: "none",
      repeat: -1,
    })
  })
  lenis.resize()
}

function playIntro() {
  const count = document.querySelector("#count")
  const bar = document.querySelector("#bar")
  const obj = { n: 0 }

  const showPage = () => {
    if (!loader.isConnected) return
    loader.remove()
    lenis.start()
    ScrollTrigger.refresh()
    lenis.resize()
    if (location.hash.startsWith("#browse")) {
      const craft = location.hash.split("/")[1] || "all"
      openBrowse(craft)
    }
  }

  if (reduce) {
    showPage()
    window.setInterval(cycleWord, 2400)
    return
  }

  gsap.set(".line-inner", { yPercent: 110 })
  gsap.set(".kicker", { autoAlpha: 0, y: 12 })
  gsap.set(".hero-aside", { autoAlpha: 0, y: 18 })
  gsap.set(".float", { autoAlpha: 0, y: 28 })

  const tl = gsap.timeline({ onComplete: showPage })
  tl.to(obj, {
    n: 100,
    duration: 1.15,
    ease: "power1.inOut",
    onUpdate: () => {
      count.textContent = String(Math.round(obj.n)).padStart(2, "0")
    },
  }, 0)
  tl.to(bar, { scaleX: 1, duration: 1.15, ease: "power1.inOut" }, 0)
  tl.to(".loader-face", { autoAlpha: 0, y: -10, duration: 0.35, ease: "power2.in" })
  tl.to(".loader-slice-top", { yPercent: -100, duration: 0.9, ease: "power4.inOut" }, "<0.05")
  tl.to(".loader-slice-bottom", { yPercent: 100, duration: 0.9, ease: "power4.inOut" }, "<")
  tl.to(".kicker", { autoAlpha: 1, y: 0, duration: 0.5, ease: "power3.out" }, "-=0.55")
  tl.to(".line-inner", { yPercent: 0, duration: 0.9, stagger: 0.08, ease: "power4.out" }, "<0.05")
  tl.to(".hero-aside", { autoAlpha: 1, y: 0, duration: 0.7, ease: "power3.out" }, "-=0.55")
  tl.to(".float", { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.07, ease: "power3.out" }, "-=0.65")
  tl.call(() => window.setInterval(cycleWord, 2400))

  window.setTimeout(showPage, 5200)
}

async function boot() {
  stampDate()
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => window.setTimeout(resolve, 1800)),
    ])
  } catch {
    /* fonts are a progressive detail */
  }
  sizeCycle()
  cycleWordEl.style.color = cycleLabels[0].color
  window.addEventListener("resize", () => {
    sizeCycle()
    ScrollTrigger.refresh()
    lenis.resize()
  })
  setupCursor()
  collageParallax()
  document.querySelectorAll(".text-cta").forEach((el) => magnet(el, 0.25))
  bindMenu()
  bindLinks()
  bindSearch()
  bindWhen()
  bindBusiness()
  bindBrowse()
  bindAuth()
  setupScroll()
  playIntro()
}

boot()
