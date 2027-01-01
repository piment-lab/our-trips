/* ポイ活 見やすさ改善（2027-01-01） */
(function(){
var OWNED=[/三井住友カード（NL）/,/三井住友カード ゴールド（NL）/,/エポスカード/,/^SBI証券/,/Olive/,/三井住友銀行/,/アメックス|アメリカン・エキスプレス.*ゴールド/];
var css=document.createElement('style');
css.textContent=
'.poi-t b{font-size:17px!important;line-height:1.35}'+
'.poi-v b{font-size:20px!important;font-variant-numeric:tabular-nums}'+
'.poi-b{padding:14px 10px 14px 0!important}'+
'.poi-tags span{font-size:12px!important;padding:3px 9px!important}'+
'.poi-owned{opacity:.42}'+
'.poi-owned .poi-v b{color:#8a94a6!important}'+
'.poi-maxb{background:#e05a3a!important;color:#fff!important}'+
'.poi-ownb{background:#eef1f5!important;color:#5b6b85!important}'+
'.poi-rank{flex:none;width:26px;text-align:center;font-weight:800;color:#b9c2d0;font-size:15px}'+
'.poi-sum{display:flex;gap:8px;margin:10px 0 2px}'+
'.poi-sum div{flex:1;background:#fff;border:1px solid #e3e8f0;border-radius:14px;padding:10px 12px}'+
'.poi-sum small{display:block;font-size:11px;color:#8a94a6;font-weight:700}'+
'.poi-sum b{font-size:19px;color:#12284d;font-variant-numeric:tabular-nums}'+
'.poi-seg button{height:44px!important;font-size:15px!important}';
document.head.appendChild(css);
var DATA=null;
fetch('data.json?t='+Date.now(),{cache:'no-store'}).then(function(r){return r.json()}).then(function(d){DATA=d;enhance()}).catch(function(){});
function yen(n){return Math.round(n).toLocaleString('ja-JP')+'円'}
function itemByName(name){if(!DATA)return null;return DATA.items.filter(function(it){return (it.title+(it.variant?'（'+it.variant+'）':''))===name})[0]||null}
function enhance(){
  document.querySelectorAll('.card').forEach(function(card){
    var rows=[].slice.call(card.querySelectorAll(':scope > .poi-r'));
    if(!rows.length)return;
    card.style.display='flex';card.style.flexDirection='column';
    rows.forEach(function(row,i){
      if(row.dataset.enh)return;row.dataset.enh='1';
      var nameEl=row.querySelector('.poi-t b');if(!nameEl)return;
      var name=nameEl.textContent.trim();
      var owned=OWNED.some(function(re){return re.test(name)});
      var rank=document.createElement('span');rank.className='poi-rank';rank.textContent=(i+1);
      row.insertBefore(rank,row.firstChild);
      var tags=row.querySelector('.poi-tags');
      var it=itemByName(name);
      if(it&&it.hist&&it.hist.length>5){
        var vals=it.hist.slice(-60).map(function(x){return x[1]});
        var mx=Math.max.apply(null,vals);
        if(mx>0&&it.now>=mx*0.98){
          var b=document.createElement('span');b.className='poi-maxb';b.textContent='最高額圏';
          if(tags)tags.insertBefore(b,tags.firstChild);
        }else if(mx>it.now){
          var s=row.querySelector('.poi-t small');
          if(s)s.textContent+=' ・ 過去最高 '+yen(mx)+'（'+Math.round(it.now/mx*100)+'%）';
        }
      }
      if(owned){
        row.classList.add('poi-owned');row.style.order='99';
        var ob=document.createElement('span');ob.className='poi-ownb';ob.textContent='保有済・対象外';
        if(tags)tags.appendChild(ob);
      }
    });
  });
  // サマリー
  if(DATA&&!document.querySelector('.poi-sum')){
    var upd=document.querySelector('.poi-upd');
    if(upd){
      var avail=DATA.items.filter(function(it){return it.now>0&&!OWNED.some(function(re){return re.test(it.title+(it.variant?'（'+it.variant+'）':''))})}).sort(function(a,b){return b.now-a.now});
      var hot=avail.filter(function(it){var v=(it.hist||[]).slice(-60).map(function(x){return x[1]});return v.length>5&&it.now>=Math.max.apply(null,v)*0.98});
      var top10=avail.slice(0,10).reduce(function(s,it){return s+it.now},0);
      var div=document.createElement('div');div.className='poi-sum';
      div.innerHTML='<div><small>最高額圏の案件</small><b>'+hot.length+'件</b></div><div><small>上位10件の合計</small><b>'+yen(top10)+'</b></div>';
      upd.parentNode.insertBefore(div,upd.nextSibling);
    }
  }
}
new MutationObserver(function(){enhance()}).observe(document.body,{childList:true,subtree:true});
enhance();
})();
