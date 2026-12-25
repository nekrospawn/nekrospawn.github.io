const dialog = document.querySelector('dialog')
const frame = document.querySelector('dialog iframe')
const statusText = document.querySelector('#status')
const originURL = 'https://trg-arcade.userpxt.io'
// Loaded by the three web players before MakeCode initializes its program scope.
const key = 'nekrospawn.arcade.ev2'
let state = {}, code, timeout
function evolutionSave(storage) {
  const scope = btoa('Skate of the Damned Evolution')
  const current = storage.getItem(key)
  if (current !== null) {
    const saved = JSON.parse(current)
    if (saved?.['S/#scope'] !== scope) throw Error('Unexpected Evolution save')
    return saved
  }
  const old = JSON.parse(storage.getItem('nekrospawn.arcade'))
  const next = {'S/#scope':scope}
  if (!old || !Object.keys(old).length) return next
  if (old['S/#scope'] !== btoa("NekroSpawn's Skate of the Damned")) throw Error('Unexpected V1 save')
  // Preserve Arcade's encoded buffers exactly. Never resume a test or pending restore.
  const fields = `soulsBank cryptBest clearedStage boundGates armorLevel speedStartLvl
    wheelsOff fallenWings awakened magnetOn eternalFlame ghostStep pactLevel pactOff
    vaultOwned vaultEffects vaultReveals vaultSlot0 vaultSlot1 vaultSlot2 vaultSlot3
    vaultSlot4 vaultSlot5 deathwishClear bookOfSins gauntletBest hallName hallRun
    hallRush hallWish hallFall hallRushFall hallWishFall hallKiller hallWishKiller
    lastSeal muteMusic muteEffects disableShake controlsSeen firstFallSeen`
  for (const name of fields.split(/\s+/)) {
    const value = old['S/' + name]
    if (value == null) continue
    if (typeof value !== 'string' || btoa(atob(value)) !== value) throw Error('Invalid save field')
    next['S/ev2.' + name] = value
  }
  return next
}
let temporary = false, snapshot
function warnSave() {
  if (temporary) return
  temporary = true
  const notice = document.createElement('div')
  notice.style.cssText = 'position:fixed;bottom:0;left:0;z-index:9999;background:#201028;color:white;font:14px sans-serif;padding:5px'
  notice.textContent = 'Temporary session. Save unavailable. Use Options → Soul Seal before leaving.'
  ;(document.querySelector('dialog[open]') || document.body).append(notice)
}
function loadSave() {
  if (temporary) return
  try {
    state = evolutionSave(localStorage)
    // Commit the whole snapshot before the first simulator write. Existence
    // of the V2 slot prevents importing again even after Reset Progress.
    snapshot = JSON.stringify(state)
    localStorage.setItem(key, snapshot)
  } catch { warnSave() }
}
function persistSave() {
  if (temporary) return
  try {
    // A second player tab may have saved (or reset) since this one launched.
    if (localStorage.getItem(key) !== snapshot) return warnSave()
    snapshot = JSON.stringify(state)
    localStorage.setItem(key, snapshot)
  } catch { warnSave() }
}

function send(data) { frame.contentWindow.postMessage(data, originURL) }
function run() {
  loadSave()
  send({type:'run', code, parts:[], partDefinitions:{}, cdnUrl:'https://cdn.makecode.com',
    version:'4.1.34', storedState:state, frameCounter:1, options:{theme:'green',player:''}, id:'green-'+Math.random()})
  frame.focus()
}
window.addEventListener('message', event => {
  if (event.origin !== originURL || event.source !== frame.contentWindow || !dialog.open) return
  const d = event.data
  if (d?.type === 'ready') {
    clearTimeout(timeout)
    statusText.hidden = true
    frame.style.visibility = 'visible'
    run()
  }
  if (d?.type !== 'simulator') return
  if (d.command === 'restart') { send({type:'stop'}); run() }
  if (d.command === 'setstate') {
    if (d.stateValue === null) delete state[d.stateKey]
    else state[d.stateKey] = d.stateValue
    persistSave()
  }
})
function failed() { statusText.textContent = 'Could not load MakeCode. Check your connection, close and retry.' }
document.querySelector('#play').onclick = async () => {
  // Stop the trailer before starting game audio.
  document.querySelector('.screen iframe')?.replaceWith(watch)
  dialog.showModal()
  statusText.hidden = false
  statusText.textContent = 'Loading the underworld…'
  timeout = setTimeout(failed, 18000)
  try {
    if (!code) {
      const res = await fetch('evolution.js?v=evolution2')
      if (!res.ok) throw Error()
      code = await res.text()
    }
    if (dialog.open) frame.src = originURL + '/---simulator'
  } catch { failed() }
}
document.querySelector('#close').onclick = () => dialog.close()
dialog.onclose = () => {
  clearTimeout(timeout)
  frame.style.visibility = 'hidden'
  frame.removeAttribute('src')
}
const full = document.querySelector('#full')
if (!document.fullscreenEnabled) full.hidden = true
full.onclick = () => frame.requestFullscreen().then(()=>frame.focus())
for (let i=0; i<36; i++) {
  const spark = document.createElement('i')
  spark.style.cssText = 'left:'+ Math.random()*100 +'%;animation-delay:-'+ Math.random()*6 +'s'
  document.querySelector('.embers').append(spark)
}

const watch = document.querySelector('#watch')
watch.onclick = () => {
  const video = document.createElement('iframe')
  video.title = 'Skate of the Damned official trailer'
  video.allow = 'autoplay; fullscreen; picture-in-picture'
  video.src = 'https://www.youtube.com/embed/1T-Sp8V84fc?autoplay=1&playsinline=1'
  watch.replaceWith(video)
  video.focus({preventScroll:true})
}
