(function (root) {
  'use strict';
  if (!root) return;
  class ResourceScope {
    constructor(manager,label){this.manager=manager;this.label=String(label||'resources');this.entries=new Map();this.disposed=false;this.disposePromise=null;}
    track(resource,disposer){
      if(resource===null||resource===undefined)return resource;
      const fn=typeof disposer==='function'?disposer:function(){};
      if(this.disposed){try{fn(resource);}catch(_){}return resource;}
      if(!this.entries.has(resource))this.entries.set(resource,{resource,disposer:fn});
      return resource;
    }
    release(resource){const e=this.entries.get(resource);if(!e)return false;this.entries.delete(resource);try{return e.disposer(e.resource);}catch(_){return false;}}
    trackEvent(target,name,handler,options){if(!target||!target.addEventListener)return null;const token={};target.addEventListener(name,handler,options);this.track(token,()=>target.removeEventListener(name,handler,options));return token;}
    trackObserver(observer){return this.track(observer,x=>{if(x&&x.disconnect)x.disconnect();});}
    trackObjectUrl(url){if(url&&URL&&URL.revokeObjectURL)this.track(url,x=>URL.revokeObjectURL(x));return url;}
    trackCanvas(canvas){return this.track(canvas,x=>{if(x&&!x.isConnected){x.width=0;x.height=0;}});}
    trackAbortController(controller){return this.track(controller,x=>{if(x&&x.signal&&!x.signal.aborted)x.abort();});}
    trackTimeout(callback,delay){let id=null;id=setTimeout(()=>{this.release(id);callback();},delay);this.track(id,x=>clearTimeout(x));return id;}
    trackFrame(callback){if(typeof requestAnimationFrame!=='function')return this.trackTimeout(callback,0);let id=null;id=requestAnimationFrame(()=>{this.release(id);callback();});this.track(id,x=>cancelAnimationFrame(x));return id;}
    async dispose(){
      if(this.disposePromise)return this.disposePromise;
      this.disposed=true;const entries=Array.from(this.entries.values()).reverse();this.entries.clear();const pending=[];
      for(const e of entries){try{const x=e.disposer(e.resource);if(x&&x.then)pending.push(Promise.resolve(x).catch(()=>{}));}catch(_){}}
      this.manager.drop(this);this.disposePromise=Promise.all(pending);return this.disposePromise;
    }
    get size(){return this.entries.size;}
  }
  class ResourceManager{
    constructor(){this.scopes=new Set();}
    createScope(label){const s=new ResourceScope(this,label);this.scopes.add(s);return s;}
    drop(s){this.scopes.delete(s);}
    async disposeAll(){await Promise.all(Array.from(this.scopes,s=>s.dispose()));}
    snapshot(){let resourceCount=0;const scopes=[];for(const s of this.scopes){resourceCount+=s.size;scopes.push({label:s.label,resources:s.size});}return{scopeCount:scopes.length,resourceCount,scopes};}
  }
  root.BookletResourceManager=new ResourceManager();
})(window);
