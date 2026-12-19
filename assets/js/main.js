(function(){
  var list=document.getElementById('list'),q=document.getElementById('q'),chips=document.getElementById('chips'),strip=document.getElementById('strip');
  var all=[],cur='';
  var LABEL={live:'مباشر',upcoming:'لم تبدأ',finished:'انتهت'};
  function esc(s){var d=document.createElement('div');d.textContent=s==null?'':s;return d.innerHTML}
  function fmt(iso){return new Date(iso).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',hour12:false})}
  function crest(t){
    var i=(t.name||'').trim().split(/\s+/).map(function(w){return w[0]}).join('').slice(0,2);
    return '<span class="crest">'+(t.logo?'<img src="'+esc(t.logo)+'" alt="'+esc(t.name)+'" loading="lazy" onerror="this.parentNode.textContent=\''+esc(i)+'\'">':esc(i))+'</span>';
  }
  function score(m){return m.score?m.score.home+' - '+m.score.away:'0 - 0'}
  function row(m){
    var st=m.status==='live'?'<span class="tag">مباشر</span>':m.status==='upcoming'?'<span class="t">'+fmt(m.kickoff)+'</span>لم تبدأ':'انتهت';
    var mid=m.status==='upcoming'?'ضد':score(m);
    return '<a class="row '+m.status+'" href="'+esc(m.watchUrl||'#')+'">'+
      '<div class="st">'+st+'</div>'+
      '<div class="tm">'+crest(m.home)+esc(m.home.name)+'</div>'+
      '<div class="sc">'+mid+'</div>'+
      '<div class="tm away">'+crest(m.away)+esc(m.away.name)+'</div>'+
      '<div class="ch">'+esc(m.channel||'')+'</div></a>';
  }
  function board(){
    var lv=all.filter(function(m){return m.status==='live'});
    strip.innerHTML=lv.map(function(m){
      return '<a class="sb" href="'+esc(m.watchUrl||'#')+'"><small><span class="tag">مباشر</span><span>'+esc(m.league)+'</span></small><b>'+esc(m.home.name)+'</b><span class="num">'+score(m)+'</span><b>'+esc(m.away.name)+'</b></a>';
    }).join('');
  }
  function render(){
    var t=q.value.trim().toLowerCase(),g={},order=[];
    all.forEach(function(m){
      if(cur&&m.league!==cur)return;
      if(t&&m.home.name.toLowerCase().indexOf(t)<0&&m.away.name.toLowerCase().indexOf(t)<0)return;
      if(!g[m.league]){g[m.league]=[];order.push(m.league)}g[m.league].push(m);
    });
    list.innerHTML=order.length?order.map(function(l){return '<section class="league"><h2>'+esc(l)+'</h2><div class="rows">'+g[l].map(row).join('')+'</div></section>'}).join(''):'<p class="empty">لا توجد مباريات مطابقة. جرّب اسماً آخر أو اختر كل البطولات.</p>';
  }
  function chipsRender(leagues){
    chips.innerHTML=['كل البطولات'].concat(leagues).map(function(n,i){
      return '<button class="chip" type="button" data-l="'+(i?esc(n):'')+'" aria-pressed="'+(i===0)+'">'+esc(n)+'</button>';
    }).join('');
  }
  function schema(ms){
    var s=document.createElement('script');s.type='application/ld+json';
    s.textContent=JSON.stringify(ms.map(function(m){return{"@context":"https://schema.org","@type":"SportsEvent","name":m.home.name+' ضد '+m.away.name,"startDate":m.kickoff,"homeTeam":{"@type":"SportsTeam","name":m.home.name},"awayTeam":{"@type":"SportsTeam","name":m.away.name},"location":{"@type":"Place","name":m.league}}}));
    document.head.appendChild(s);
  }
  function init(d){
    var o={live:0,upcoming:1,finished:2};
    all=(d.matches||[]).sort(function(a,b){return o[a.status]-o[b.status]||new Date(a.kickoff)-new Date(b.kickoff)});
    var ls=[];all.forEach(function(m){if(ls.indexOf(m.league)<0)ls.push(m.league)});
    chipsRender(ls);board();render();schema(all);
  }
  chips.addEventListener('click',function(e){
    var b=e.target.closest('.chip');if(!b)return;
    cur=b.getAttribute('data-l');
    chips.querySelectorAll('.chip').forEach(function(c){c.setAttribute('aria-pressed',c===b)});
    render();
  });
  q.addEventListener('input',render);
  fetch('data/matches.json').then(function(r){return r.json()}).then(init).catch(function(){
    var el=document.getElementById('matches-data');
    if(el)init(JSON.parse(el.textContent));else list.innerHTML='<p class="empty">تعذر تحميل المباريات. حدّث الصفحة وحاول مرة أخرى.</p>';
  });
})();
