/** Per-visit opt-in. Visual completion is independent of browser audio support. */
export function createSeriesAlert() {
  let enabled=false;
  let audio:AudioContext|undefined;
  return {
    get enabled(){return enabled;},
    toggle(){
      enabled=!enabled;
      if(enabled){try{audio??=new AudioContext();void audio.resume().catch(()=>{});}catch{/* visual notice remains available */}}
      return enabled;
    },
    signal(){
      if(!enabled)return;
      try{navigator.vibrate?.([180,100,180]);}catch{/* optional hardware */}
      try{if(audio?.state==='running'){const oscillator=audio.createOscillator();const gain=audio.createGain();gain.gain.value=.06;oscillator.connect(gain);gain.connect(audio.destination);oscillator.frequency.value=880;oscillator.onended=()=>{oscillator.disconnect();gain.disconnect();};oscillator.start();oscillator.stop(audio.currentTime+.25);}}catch{/* no retry or queued sound */}
    },
  };
}
