export function subscribe(wallets) {
  return [...new Set(wallets)].map((address, id) => {
    if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address)) throw Error('Invalid address format')
    return {jsonrpc:'2.0', id, method:'logsSubscribe', params:[{mentions:[address]}, {commitment:'confirmed'}]}
  })
}

export function monitor(requests, emit) {
  const subscriptions = new Map()
  const seen = new Set()
  return message => {
    if (message.error) throw Error('Subscription rejected, code ' + message.error.code)
    if ('id' in message) {
      subscriptions.set(message.result, requests[message.id].params[0].mentions[0])
      return
    }
    if (message.method !== 'logsNotification') return
    const {subscription, result} = message.params
    const wallet = subscriptions.get(subscription)
    const {signature, err} = result.value
    const key = wallet + '/' + signature
    if (!wallet || seen.has(key)) return
    seen.add(key)
    if (seen.size > 5000) seen.delete(seen.values().next().value)
    emit({wallet, signature, slot:result.context.slot, status:err ? 'failed' : 'success'})
  }
}
