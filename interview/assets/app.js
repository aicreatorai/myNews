(function(){
  var H=document.documentElement;
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);}catch(e){return null;}}
  var t=ls('iq-theme'); if(t)H.setAttribute('data-theme',t);
  var f=ls('iq-fs'); if(f)H.setAttribute('data-fs',f);

  var tb=document.getElementById('theme');
  if(tb)tb.onclick=function(){
    var n=H.getAttribute('data-theme')==='dark'?'light':'dark';
    H.setAttribute('data-theme',n);ls('iq-theme',n);
    var mc=document.querySelector('meta[name=theme-color]');
    if(mc)mc.setAttribute('content',n==='dark'?'#0f1115':'#f6f7f9');
  };

  var FS=['s','m','l','xl'];
  var fb=document.getElementById('fs');
  if(fb)fb.onclick=function(){
    var cur=H.getAttribute('data-fs')||'m';
    var i=FS.indexOf(cur); i=(i+1)%FS.length;
    H.setAttribute('data-fs',FS[i]); ls('iq-fs',FS[i]);
  };

  var ex=document.getElementById('expand'), co=document.getElementById('collapse');
  if(ex)ex.onclick=function(){document.querySelectorAll('details.q').forEach(function(d){d.open=true;});};
  if(co)co.onclick=function(){document.querySelectorAll('details.q').forEach(function(d){d.open=false;});};

  var pr=document.getElementById('prog'), top=document.getElementById('top');
  function onScroll(){
    var st=window.scrollY||document.documentElement.scrollTop;
    var h=document.documentElement.scrollHeight-window.innerHeight;
    if(pr)pr.style.width=(h>0?Math.min(100,st/h*100):0)+'%';
    if(top)top.classList.toggle('show',st>600);
  }
  window.addEventListener('scroll',onScroll,{passive:true}); onScroll();
  if(top)top.onclick=function(){window.scrollTo({top:0,behavior:'smooth'});};

  // 点击目录后自动收起
  document.querySelectorAll('details.toc nav a').forEach(function(a){
    a.addEventListener('click',function(){var d=a.closest('details');if(d)setTimeout(function(){d.open=false;},260);});
  });

  // 定位锚点：支持完全匹配；匹配不到时按前缀兜底（源文档里的锚点常少几个字）
  if(location.hash){
    var h=decodeURIComponent(location.hash.slice(1));
    var el=document.getElementById(h);
    if(!el&&h){
      var all=document.querySelectorAll('[id]');
      for(var i=0;i<all.length;i++){
        if(all[i].id.indexOf(h)===0){el=all[i];break;}
      }
    }
    if(el){
      if(el.tagName==='DETAILS')el.open=true;
      else{var d=el.closest?el.closest('details.q'):null; if(d)d.open=true;}
      setTimeout(function(){el.scrollIntoView({block:'start'});},60);
    }
  }
})();
