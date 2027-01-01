class Mikro extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(Math.round(sampleRate/8));this.n=0;this.m=0}
process(e){const c=e[0][0];if(c)for(let i=0;i<c.length;i++){const a=Math.abs(c[i]);if(a>this.m)this.m=a;this.b[this.n++]=c[i]*32768;if(this.n===this.b.length){this.port.postMessage({d:this.b,m:this.m},[this.b.buffer]);this.b=new Float32Array(Math.round(sampleRate/8));this.n=0;this.m=0}}return true}}
registerProcessor('mikro',Mikro);
