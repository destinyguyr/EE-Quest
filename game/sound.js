// Short, non-musical impact sounds generated on demand.
export function sound(){
  const Audio = window.AudioContext || window.webkitAudioContext
  let ctx, enabled = true
  try { enabled = localStorage.getItem('quest.fx') !== 'off' } catch {}
  function effect(name){
    if (!enabled || !Audio || document.hidden) return
    ctx ??= new Audio()
    if(ctx.state==='suspended') ctx.resume().catch(()=>{})
    const t=ctx.currentTime, osc=ctx.createOscillator(), gain=ctx.createGain()
    const [start,end] = ({hit:[270,54],miss:[140,38],kill:[180,26],shield:[440,850]})[name] || [160,70]
    osc.type = name==='miss'?'sawtooth':'triangle'
    osc.frequency.setValueAtTime(start,t)
    osc.frequency.exponentialRampToValueAtTime(end,t+0.1)
    gain.gain.setValueAtTime(0.09,t)
    gain.gain.exponentialRampToValueAtTime(0.0001,t+0.15)
    osc.connect(gain).connect(ctx.destination)
    osc.start(t); osc.stop(t+0.16)
  }
  return {effect, bind(button){
    function render(){
      button.disabled=!Audio
      button.title=Audio?(enabled?'關閉':'開啟')+'戰鬥音效':'無法播放音效'
      button.setAttribute('aria-pressed',String(enabled))
      button.setAttribute('aria-label',button.title)
    }
    button.onclick=()=>{
      enabled=!enabled
      try { localStorage.setItem('quest.fx',enabled?'on':'off') } catch {}
      render();effect('hit')
    }
    render()
  }}
}
