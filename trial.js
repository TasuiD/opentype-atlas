'use strict';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const loaded=new Map(), pending=new Map();
const stills=new Set(['ot124','ot129','qrfont','geistauto','geistproof','mengshen','tsquare','sansanglais','biblefont','furiganamono','etymoji','teikei','veritassans','tashkeelkitab','hunch','slopsanskr','tokenizermono']);
const demos={"137": ["こんにちは", "输入拉丁字母，直接显示假名、谚文或天城文"], "141": ["♞ e4 e5", "输入空格分隔的棋谱，逐步更新棋盘"],"121": ["red panda", "输入英文提示词，字体拼出一幅小图"], "123": ["Linux", "把 Linux 内核和终端装进字体"], "128": ["Vim", "把按键历史排成可编辑的 Vim 界面"],
 2:['+5','井字棋 · 退格悔棋'],5:['M  ◕ ◑ ◔ ○','调轴改变月相'],6:['C   G   Am   F','和弦名称变成指法图'],9:['Hello, Liza','上下文替换手写字形'],18:['1234567','1,234,567'],21:['$write greeting hello;','读取文件得到 hello'],25:['const x = 42','为代码生成高亮字体'],51:['>CAFEaax','移动、旋转、落下'],70:['3, 5, 15','Fizz, Buzz, FizzBuzz'],106:['#FF5426','在色号背后显示色块']
};
const notes={139:'仅限虚构数据。遮挡不删除原文，请勿输入真实资料。',122:'用半角英文指令。退格可回看上一步。',124:'使用半角分号提交棋步。建议在电脑上体验。',129:'输入简体中文，或切换例子看另一组拼音。',130:'比较两组波斯语词尾。',131:'r 重置，d 右转，w 前进，f 攻击。',134:'仅供演示，请勿粘贴真实合同。',
 "115": "使用半角方括号和逗号，先试 1 到 9 的单个数字。", "116": "用半角 # 开头，后面输入三位或六位十六进制数。", "117": "仅用虚构数据。视觉遮挡不会删除或加密原文，复制时仍会带出原文。", "118": "直接输入按键名称，用半角加号连接。", "119": "保留英文短语进行试打。字体只匹配预设表达，无法判断整封邮件的真实语气。", "120": "使用半角竖线 ||。遮罩只改变显示，复制后仍能读到原文。",
 1:'请在方括号内输入最多 17 个可打印 ASCII 字符。',3:'试试 2024/02 与 2025/02。',7:'拖动年份，看看笔画如何随海冰数据改变。',8:'拖动滑块，观察 Tilt Neon 的水平旋转。',10:'Fontemon by coderelay.io · 仅限署名、非商业分享。已开启 dlig。',11:'只解释部分 Lua 语法，输入不会交给浏览器执行。',14:'这里只试单行标记，完整布局请到原站查看。',19:'输入一小段代码，观察关键字和字符串的颜色。',20:'标记仅表示命中常见短语，不能据此判断作者。',24:'这里使用 Tsquare Press Regular，试试 FLOW 或 CITY。',33:'用外形相似的不同字符测试，具体标记取决于浏览器的字形处理。',35:'请输入作者示例的混排串。这里只演示字体还原，普通文字不会自动编码。',37:'限 Rust 子集。所有代码仅用于排版，不会提交到服务器。',38:'用英文名和冒号开头，如 Bob: Hello! Amy: Hi!',39:'句末保留 =>，也可以试试 what a waste of time =>。',40:'输入短 SMILES 表达式。画布只负责取景，结构由字体绘制。',41:'仅支持部分 Mermaid 语法。请在一行内输入。',42:'输入 FEN 局面。网页在末尾补足排版所需的空格。',46:'预置页面模拟，不会向输入的网址发送请求。',47:'网页预填启动串。输入 w 前进，a 或 d 转向。',48:'输入 35 个点或井号组成 5×7 点阵，以等号结束。',52:'颜色只表示内置模型的倾向，不能用于事实核查。',57:'用 64 个字符表示棋盘，空格子写作点号。',61:'对比“银行”和“行走”中的“行”。',63:'用 81 个字符描述棋盘，未知格用点号。',76:'仅供排版演示，费用请以官方报价为准。',77:'仅使用测试号码，校验结果不能确认卡片有效性。',83:'九个字符代表九格，用 x、o 与点号填写。',90:'文字标记不能用于确认食物安全。',113:'已设置 wdth = 200，试试 Luke2:11。',114:'默认使用可触发的英文示例。韩文在部分浏览器中无法触发。'
};
const layouts={122:[30,370,370,370],131:[180,316,180,180],
 10:[144,344,352,192],38:[18,636,344,28],41:[22,768,200,32],42:[376,376,376,376],46:[12,646,409,15],47:[400,640,400,400],57:[42,336,336,336],62:[96,380,384,376],63:[36,324,324,324],65:[376,282,376,376],66:[70,336,336,336],81:[336,336,336,336],82:[376,364,384,376],83:[112,336,336,336]
};
const axis={138:['WEAR',0,100,75],7:['year',1979,2050,2019],8:['XROT',-45,45,22],104:['FALL',0,100,45]};
const special={139:'"RDCT" 1',10:'"dlig" 1',28:'"ss12" 1',46:'"ss02" 1'};
const saf='GestureEvent' in window;
function loadFace(f){
 if(loaded.has(f.name))return Promise.resolve(loaded.get(f.name));
 if(pending.has(f.name))return pending.get(f.name);
 const font=new FontFace('Atlas'+f.name,'url("'+f.src+'")');
 const job=font.load().then(face=>{
  document.fonts.add(face);loaded.set(f.name,face);
  if(loaded.size>12){
   const oldest=[...loaded.keys()].find(k=>k!==f.name&&!document.querySelector('[data-face="'+k+'"]'));
   if(oldest){document.fonts.delete(loaded.get(oldest));loaded.delete(oldest)}
  }
  return face
 }).finally(()=>pending.delete(f.name));
 pending.set(f.name,job);return job
}
function screen(container,label){
 const box=document.createElement('div');box.className='screen';box.dataset.label=label;
 box.innerHTML='<div class="surface"><span class="load">正在加载字体…</span></div>';
 container.append(box);return box
}
function molecule(area,face,text){
 const cv=document.createElement('canvas'),ctx=cv.getContext('2d',{willReadFrequently:true});
 cv.width=cv.height=1200;ctx.font='25px '+face.family;
 ctx.fillText(text,600,600);
 const rgba=ctx.getImageData(0,0,1200,1200).data;
 let l=1200,r=0,t=1200,b=0;
 for(let n=3;n<rgba.length;n+=4)if(rgba[n]){
  let x=(n>>2)%1200,y=(n>>2)/1200;
  l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
 }
 if(r<l){area.textContent='请检查 SMILES 表达式';return}
 const z=Math.min(6,1200/(r-l+12),750/(b-t+12));
 cv.width=(r-l+12)*z;cv.height=(b-t+12)*z;
 ctx.font=25*z+'px '+face.family;ctx.fillText(text,(606-l)*z,(606-t)*z);
 area.replaceChildren(cv)
}
function draw(box,i,f,text,face,ax){
 const area=box.firstElementChild;
 if(!text){area.textContent='输入文字查看效果';return}
 if(i===40&&face){molecule(area,face,text);return}
 const glyph=document.createElement('span');glyph.className='glyph';
 const st=glyph.style;
 glyph.dir=f.rtl?'rtl':'ltr';
 st.fontFamily=face?face.family:'ui-monospace,monospace';
 let s=text;
 if(face){
  if(i===140)st.fontVariationSettings='"wght" 400,"ROND" 30,"YELA" 0';
  if(i===136||i===135||i===139)st.paddingTop='1.25em';
  if(i===122)st.fontVariationSettings='"MODE" 1';
  if(f.keys)s=s.padEnd(f.text.length,'.').slice(0,f.text.length);
  if(saf&&f.space)s=s.replaceAll(' ','\uE000');
  if(saf&&i===49)s=s.replaceAll(' ','\u00a0');
  if(i===46&&saf)st.fontFeatureSettings='"ss01"';
  else if(special[i])st.fontFeatureSettings=special[i];
  if(i===113)st.fontVariationSettings='"wdth" 200';
  if(axis[i])st.fontVariationSettings=(i===104?'"DRIP" 100, ':'')+'"'+axis[i][0]+'" '+(ax??axis[i][3]);
  s=(f.prefix||'')+s+' '.repeat(f.pad||0)
 }
 glyph.textContent=s;area.replaceChildren(glyph);
 const layout=face&&layouts[i],w=area.clientWidth,h=area.clientHeight;
 if(layout){
  let [size,width,height,line]=layout;
  Object.assign(st,{width:width+'px',height:height+'px',fontSize:size+'px',lineHeight:line+'px',overflow:'hidden'});
  if(i===46){st.paddingTop='66px';st.whiteSpace=saf?'pre':'pre-wrap'}
  if(i===47)st.background='#282623';
  st.transform='scale('+Math.min(w/width,h/height)+')';return
 }
 if(face&&i===113){st.whiteSpace='pre';st.lineHeight='1.5';st.paddingBottom='2.5em'}
 const below=face&&[11,36,37,53].includes(i);
 st.fontSize='48px';
 if(below)st.paddingBottom=i===11?'2.3em':'1.25em';
 if(!face&&s.length>48){st.whiteSpace='pre-wrap';st.width='720px';st.overflowWrap='anywhere';st.lineHeight='1.3'}
 const width=Math.max(1,glyph.offsetWidth,glyph.scrollWidth)*(face&&i===76?1.4:1);
 const height=Math.max(1,glyph.offsetHeight,glyph.scrollHeight);
 st.transform='scale('+Math.min(w/width,h/height,face?1.65:0.65)+')'
}
let hover=null,wait,anim;
function stopPreview(){
 clearTimeout(wait);clearTimeout(anim);
 if(hover)hover.querySelector('.screen')?.remove();
 hover=null
}
function play(i,f,frame,done){
 clearTimeout(anim);
 let letters=Array.from(f.text),n=0;
 const fixed=f.keys||[1,3,35,40,42,48,81,113].includes(i);
 const count=reduced.matches?1:axis[i]?20:fixed?2:Math.min(18,letters.length);
 function step(){
  n++;
  const progress=n/count;
  let value=letters.slice(0,Math.ceil(progress*letters.length)).join('');
  if(axis[i]||fixed)value=f.text;
  frame(value,axis[i]&&count>1?axis[i][1]+(axis[i][2]-axis[i][1])*progress:undefined);
  if(n<count)anim=setTimeout(step,Math.min(125,1050/count));else if(done)done()
 }
 step()
}
function fail(box){
 box.dataset.label='原站可查看演示';
 box.firstElementChild.innerHTML='<span class="load">此浏览器未能加载字体，请打开原站</span>'
}
async function preview(card){
 if(!card.isConnected||modal.open||hover!==card)return;
 const i=+card.dataset.i,f=faces[i]?.[0],box=screen(card.querySelector('.art'),'');
 box.setAttribute('aria-hidden','true');
 if(!f){
  box.dataset.mode='external';box.dataset.label='玩法示意 · 外部项目';
  box.firstElementChild.innerHTML='<div class="fallback"><b>'+esc(demos[i][0])+'</b><span>'+esc(demos[i][1])+'</span></div>';return
 }
 box.dataset.face=f.name;
 if(stills.has(f.name)&&!loaded.has(f.name)){
  const img=new Image();img.alt='';
  img.onload=()=>{if(box.isConnected){box.firstElementChild.replaceChildren(img);box.dataset.label='字体样张 · 点击试打'}};
  img.onerror=()=>{if(box.isConnected)livePreview()};
  img.src='previews/'+f.name+'.webp';return
 }
 async function livePreview(){
  try{
   const face=await loadFace(f);if(!box.isConnected)return;
   if(f.keys||[1,3,35,40,42,48,81,113].includes(i))box.firstElementChild.classList.add('trail');
   box.dataset.label='实时演示 · 点击试打';
   play(i,f,(v,ax)=>draw(box,i,f,v,face,ax),()=>{
    if(f.alt&&!reduced.matches&&!f.keys&&i!==40)anim=setTimeout(()=>{if(box.isConnected)draw(box,i,f,f.alt,face)},1700)
   })
  }catch{fail(box)}
 }
 livePreview()
}
function startPreview(card){
 if(!card||card===hover||modal.open)return;
 stopPreview();hover=card;wait=setTimeout(()=>preview(card),280)
}
$('gallery').addEventListener('pointerover',e=>{if(e.pointerType==='mouse')startPreview(e.target.closest('article'))});
$('gallery').addEventListener('pointerout',e=>{if(hover&&!hover.contains(e.relatedTarget))stopPreview()});
$('gallery').addEventListener('focusin',e=>{if(e.target.matches('article:focus-visible'))startPreview(e.target)});
$('gallery').addEventListener('focusout',()=>stopPreview());
$('only').onchange=render;
let tidy=()=>{};
function openCard(){
 stopPreview();tidy();
 const x=data.find(o=>'#font-'+o.i===location.hash);
 if(!x){modal.close();return}
 const i=x.i,list=faces[i],urls=new Map([[x.u,x.u.includes('github.com')?'GitHub':'项目主页']]);
 for(const [k,u] of Object.entries(x.l))if(!urls.has(u))urls.set(u,k==='试打'?'外部试打':k);
 const toast=$('toast');
 modal.innerHTML='<button id="close" aria-label="关闭">✕</button><div id="top"></div><div class="info"><h2 id="project">'+esc(x.n)+'</h2><small>'+esc(x.a)+'　·　'+x.c+'</small>'+detailTags(x)+'<p>'+esc(stories[i])+'</p><div id="work"></div><div class="row">'+[...urls].map(([u,k],j)=>'<a class="'+(j?'':'dark')+'" target="_blank" rel="noopener noreferrer" href="'+esc(u)+'">'+k+'</a>').join('')+'<button id="link">复制链接</button></div><div id="license" class="credits"></div></div>';
 modal.setAttribute('aria-labelledby','project');modal.append(toast);
 $('close').onclick=()=>modal.close();$('link').onclick=()=>copy(location.href);
 if(!modal.open)modal.showModal();modal.scrollTop=0;
 if(!list){
  $('top').innerHTML=art(x);$('license').textContent='玩法示意 · '+external[i];
  if(x.s)$('work').innerHTML='<pre>'+esc(x.s)+'</pre>';
  return
 }
 const box=screen($('top'),''),label=document.createElement('span');
 label.className='sampleMode';box.appendChild(label);
 const credit={10:'Fontemon by <a href="https://coderelay.io">coderelay.io</a> · 仅供非商业分享。',20:'Powered by <a href="https://ecogpt.com">EcoGPT</a> · <a href="https://huggingface.co/ecogpt/dualdet-v3-9b">DualDet-v3-9B</a>',30:'Twemoji by Twitter and other contributors · CC BY 4.0',12:'Magic Fonts / oso · Roboto Slab · 详见署名文件。',39:'Alexey Fateev · 含 No Claude 特别条款。'}[i]||'';
 const variants=list.length>1?'<select id="variant" aria-label="选择字体版本">'+list.map((f,n)=>'<option value="'+n+'">'+f.label+'</option>').join('')+'</select>':'';
 const range=axis[i]?'<label class="slider">'+axis[i][0]+'<input type="range" min="'+axis[i][1]+'" max="'+axis[i][2]+'" value="'+axis[i][3]+'" id="axis"><output id="number">'+axis[i][3]+'</output></label>':'';
 $('work').innerHTML=range+'<div class="trialBar"><strong>自由试打</strong>'+variants+'<button id="plain" aria-pressed="false">看原文</button><button id="again">重播</button><button id="restore">重置</button></div><textarea id="editor" aria-label="试打文本" autocomplete="off" autocapitalize="off" spellcheck="false" rows="2"></textarea><div class="trialBar"><button id="alt">换个例子</button><button id="take">复制文本</button></div><small class="note">'+esc(notes[i]||([34,77,85,109,110,111,112].includes(i)?'仅用虚构数据。字体只改变显示，请勿输入真实密钥、个人资料或执行示例命令。':'直接编辑上方文本，观察排版变化。输入只在当前页面处理。'))+'</small>';
 const editor=$('editor'),plain=$('plain'),slider=$('axis'),alt=$('alt');
 let f,face,raw=false,token=0,delay,playing=false;
 const refresh=()=>{
  if(!box.isConnected)return;
  label.textContent=raw?'普通字体':face?'实验字体 · '+(f.label||x.n):'';
  plain.textContent=raw?'看字体效果':'看原文';plain.setAttribute('aria-pressed',raw);
  if(face||raw)draw(box,i,f,editor.value,raw?null:face,slider?.value)
 };
 function cancel(){clearTimeout(delay);clearTimeout(anim);playing=false}
 function resetTrial(){
  cancel();editor.value=f.text;raw=false;
  if(slider){slider.value=axis[i][3];$('number').textContent=slider.value}
  refresh()
 }
 async function choose(idx){
  cancel();let id=++token;f=list[idx];face=null;box.dataset.face=f.name;
  editor.maxLength=f.keys?f.text.length:i===40?120:[42,47,37,11,53].includes(i)?220:500;
  editor.dir=f.rtl?'rtl':'ltr';alt.hidden=!f.alt;alt.style.display=f.alt?'':'none';
  $('license').innerHTML=(credit?credit+'<br>':'')+'<a href="'+f.lic+'" target="_blank" rel="noopener">'+esc(f.grant)+' · 授权与署名</a>';
  box.firstElementChild.innerHTML='<span class="load">正在加载字体…</span>';resetTrial();
  $('again').disabled=true;
  try{const result=await loadFace(f);if(id!==token||!box.isConnected)return;face=result;$('again').disabled=false;refresh()}
  catch{if(id===token)fail(box)}
 }
 if($('variant'))$('variant').onchange=e=>choose(+e.target.value);
 if(slider)slider.oninput=()=>{cancel();$('number').textContent=slider.value;refresh()};
 plain.onclick=()=>{cancel();raw=!raw;refresh()};
 editor.oninput=()=>{cancel();delay=setTimeout(refresh,i===40?180:50)};
 $('restore').onclick=resetTrial;
 $('again').onclick=()=>{
  cancel();raw=false;refresh();playing=true;
  play(i,{...f,text:editor.value||f.text},(text,val)=>draw(box,i,f,text,face,val),()=>{playing=false;if(!editor.value)editor.value=f.text;refresh()})
 };
 alt.onclick=()=>{cancel();editor.value=editor.value===f.alt?f.text:f.alt;refresh()};
 $('take').onclick=()=>copy(editor.value);
 const resize=new ResizeObserver(()=>{if(!playing)refresh()});resize.observe(box);
 tidy=()=>{cancel();token++;resize.disconnect();tidy=()=>{}};
 choose(0)
}
modal.onclose=()=>{tidy();$('top')?.replaceChildren();if($('editor'))$('editor').value='';if(location.hash)history.replaceState(null,'',location.href.split('#')[0])};
modal.onclick=e=>{if(e.target===modal)modal.close()};
window.onhashchange=openCard;render();openCard();
