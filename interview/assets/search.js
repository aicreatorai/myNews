(function(){
  var input=document.getElementById('kw'), box=document.getElementById('res'), hint=document.getElementById('hint');
  var SETS=['基础','机制','实战','源码','跨端','设计'];
  var buckets=[], loaded=0, q='', total=0;
  function esc(s){return s.replace(/[&<>]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c];});}
  function norm(s){return s.toLowerCase().replace(/\s+/g,'');}
  function mark(s,k){
    var i=s.toLowerCase().indexOf(k.toLowerCase());
    if(i<0)return esc(s);
    return esc(s.slice(0,i))+'<em>'+esc(s.slice(i,i+k.length))+'</em>'+esc(s.slice(i+k.length));
  }
  function render(){
    if(!q){box.innerHTML='';total=0;
      hint.textContent=loaded<6?('载入中 '+loaded+'/6…'):'输入关键词，如 内存管理 / 冷启动 / 组件化';return;}
    var nq=norm(q), out=[], LIM=60;
    for(var s=0;s<buckets.length;s++){
      var b=buckets[s]; if(!b)continue;
      for(var i=0;i<b.length && out.length<LIM;i++){
        if(norm(b[i][0]).indexOf(nq)>=0) out.push(b[i]);
      }
    }
    total=out.length;
    if(!out.length){
      hint.textContent = loaded<6 ? ('搜索中 '+loaded+'/6…') : '没有匹配的题目';
      box.innerHTML=''; return;
    }
    hint.textContent='找到 '+out.length+(out.length>=LIM?'+':'')+' 条'+(loaded<6?'（仍在搜索）':'');
    box.innerHTML=out.map(function(it){
      return '<a href="'+it[1]+'"><div class="rt">'+mark(it[0],q)+'</div><div class="rm">'+esc(it[2])+'</div></a>';
    }).join('');
  }
  for(var n=1;n<=6;n++){
    (function(n){
      fetch('assets/s'+n+'.json').then(function(r){return r.json();}).then(function(j){
        buckets[n-1]=j;loaded++;render();
      }).catch(function(){loaded++;render();});
    })(n);
  }
  var t;
  input.addEventListener('input',function(){
    clearTimeout(t); t=setTimeout(function(){q=input.value.trim();render();},160);
  });
  input.addEventListener('search',function(){q=input.value.trim();render();});
})();
