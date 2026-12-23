import WebSocket from 'ws'
import {monitor, subscribe} from './monitor.js'

const {NLN_API_KEY, WS_URL, TELEGRAM_BOT_TOKEN:token, TELEGRAM_CHAT_ID:chat, DISCORD_WEBHOOK_URL:hook} = process.env
const args = process.argv.slice(2)
const demo = args[0] === '--demo'
const requests = subscribe(demo ? ['11111111111111111111111111111111'] : args)
if (!requests.length) throw Error('Pass wallet addresses as arguments')
if (demo) {
  const receive = monitor(requests, console.log)
  receive({id:0, result:7})
  receive({method:'logsNotification', params:{subscription:7,result:{
    context:{slot:123}, value:{signature:'demo-signature',err:null}
  }}})
} else {
  if (!WS_URL && !NLN_API_KEY) throw Error('Set NLN_API_KEY or WS_URL')
  if (!!token !== !!chat) throw Error('Set both Telegram variables')
  connect()
}

async function send(service, url, body) {
  try {
    const res = await fetch(url, {method:'POST', headers:{'content-type':'application/json'},
      body:JSON.stringify(body), signal:AbortSignal.timeout(8000), redirect:'error'})
    if (!res.ok) throw Error()
  } catch { console.error(service + ' delivery failed') }
}

function alert(event) {
  console.log(JSON.stringify(event))
  const text = [event.wallet, event.status + ' at slot ' + event.slot,
    'https://solscan.io/tx/' + event.signature].join('\n')
  if (hook) send('Discord',hook,{content:text})
  if (token) send('Telegram','https://api.telegram.org/bot'+token+'/sendMessage',{chat_id:chat,text})
}

let delay
function connect() {
  const socket = new WebSocket(WS_URL || 'wss://ws.mainnet.solana.nolimitnodes.com', {
    headers: WS_URL ? {} : {'x-api-key':NLN_API_KEY}, handshakeTimeout:15000
  })
  const receive = monitor(requests, alert)
  let alive = true
  const timer = setInterval(() => {
    if (!alive) return socket.terminate()
    alive = false
    socket.ping()
  },30000)
  socket.on('pong', () => { alive = true })
  socket.on('open', () => requests.forEach(r => socket.send(JSON.stringify(r))))
  socket.on('message', data => {
    try {
      const msg = JSON.parse(data.toString())
      receive(msg)
      if ('id' in msg) {
        delay = 1000
        console.error('Watching',requests[msg.id].params[0].mentions[0])
      }
    } catch (error) {
      console.error(error.message.startsWith('Subscription rejected') ? error.message : 'Invalid response')
      process.exit(1)
    }
  })
  socket.on('error', () => console.error('WebSocket error'))
  socket.on('close', () => {
    clearInterval(timer)
    delay = Math.min(30000,(delay || 500)*2)
    console.error('Reconnecting in',delay,'ms')
    setTimeout(connect, delay)
  })
}
