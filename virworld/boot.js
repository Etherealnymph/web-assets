// Keep the module graph debuggable on HTTP. A single local IIFE serves both
// pages on file: where importing an adjacent module is normally blocked.
;(() => {
  const page = document.currentScript.dataset.page
  const fail = (error) => {
    console.error(error)
    document.querySelector('#fatal').hidden = false
  }
  if (location.protocol === 'file:') {
    const script = document.createElement('script')
    script.src = './offline.js'
    script.dataset.page = page
    script.onerror = () => fail('缺少 offline.js，请检查 virworld 目录')
    document.body.append(script)
  } else {
    ;(page === 'city' ? import('./main.js') : import('./paintings.js')).catch(fail)
  }
})()
