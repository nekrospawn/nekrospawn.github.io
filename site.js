const dialog = document.querySelector('dialog')
const frame = document.querySelector('dialog iframe')
const statusText = document.querySelector('#status')
const originURL = 'https://trg-arcade.userpxt.io'
const key = 'nekrospawn.arcade'
let state = {}, code, timeout
try { state = JSON.parse(localStorage.getItem(key)) || {} } catch {}
function send(data) { frame.contentWindow.postMessage(data, originURL) }
function run() {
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
    try { localStorage.setItem(key, JSON.stringify(state)) } catch {
      document.querySelector('#full').textContent = 'Fullscreen (saves temporary)'
    }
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
      const res = await fetch('game.js?v=qol-02b')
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
