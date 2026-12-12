const pages = ["feed","messages","create","contacts","profile"];
const toast = document.getElementById("toast");
let toastTimer;
function notify(message){toast.textContent=message;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),2300)}
function showPage(name){
  if(!pages.includes(name)) return;
  document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===`page-${name}`));
  document.querySelectorAll("[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===name));
  window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll("[data-page]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
document.querySelectorAll(".react-btn").forEach(btn=>btn.addEventListener("click",()=>{const liked=btn.classList.toggle("liked");const count=btn.querySelector("span");count.textContent=Number(count.textContent)+(liked?1:-1)}));
document.querySelectorAll(".comment-toggle").forEach(btn=>btn.addEventListener("click",()=>btn.closest(".post-card").querySelector(".comments").classList.toggle("open")));
document.querySelectorAll(".comment-form").forEach(form=>form.addEventListener("submit",e=>{e.preventDefault();const input=form.querySelector("input");const value=input.value.trim();if(!value)return;const comment=document.createElement("div");comment.className="comment";const name=document.createElement("b");name.textContent="You";const text=document.createElement("span");text.textContent=value;comment.append(name,text);form.before(comment);input.value="";notify("Comment added in this demo.")}));
document.querySelectorAll(".share-btn").forEach(btn=>btn.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(location.href);notify("Page link copied.")}catch{notify("Copy the page link from your browser.")}}));
document.querySelectorAll(".more-btn").forEach(btn=>btn.addEventListener("click",()=>notify("Reporting and post options will be added with the backend.")));
const content=document.getElementById("post-content"), charCount=document.getElementById("char-count");
content.addEventListener("input",()=>charCount.textContent=`${content.value.length} / 1000`);
document.getElementById("post-form").addEventListener("submit",e=>{
  e.preventDefault();const value=content.value.trim();if(!value)return;
  const card=document.createElement("article");card.className="post-card";card.dataset.created=String(Date.now());
  const meta=document.createElement("div");meta.className="post-meta";meta.innerHTML='<span class="post-avatar lavender">✦</span><div><b>YourDemoIdentity</b><small>Just now · '+document.getElementById("post-category").value+'</small></div>';
  const text=document.createElement("p");text.className="post-text";text.textContent=value;
  const actions=document.createElement("div");actions.className="post-actions";actions.innerHTML='<button class="react-btn">♡ <span>0</span></button><button class="comment-toggle">▢ <span>0 comments</span></button>';
  const comments=document.createElement("div");comments.className="comments";comments.innerHTML='<form class="comment-form"><input placeholder="Add an anonymous comment…" maxlength="240"><button>Send</button></form>';
  card.append(meta,text,actions,comments);document.getElementById("posts").prepend(card);
  card.querySelector(".react-btn").addEventListener("click",()=>{const b=card.querySelector(".react-btn");const liked=b.classList.toggle("liked");b.querySelector("span").textContent=liked?"1":"0"});
  card.querySelector(".comment-toggle").addEventListener("click",()=>comments.classList.toggle("open"));
  comments.querySelector("form").addEventListener("submit",ev=>{ev.preventDefault();const input=ev.target.querySelector("input");if(!input.value.trim())return;const c=document.createElement("div");c.className="comment";c.textContent="You: "+input.value.trim();ev.target.before(c);input.value=""});
  content.value="";charCount.textContent="0 / 1000";showPage("feed");refreshDiscover();notify("Your demo post has been published.");
});
document.querySelectorAll('input[name="identity"]').forEach(input=>input.addEventListener("change",()=>{localStorage.setItem("hush_identity_mode",input.value);document.getElementById("identity-status").textContent="Preference saved on this device only. A real account will sync it securely."}));
const savedMode=localStorage.getItem("hush_identity_mode");if(savedMode){const input=document.querySelector(`input[name="identity"][value="${savedMode}"]`);if(input)input.checked=true}
// Discover feed: search, category filters, and local sorting (demo data only).
const postsContainer=document.getElementById("posts");
const searchInput=document.getElementById("feed-search");
const countLabel=document.getElementById("feed-count");
let activeCategory="all", activeSort="for-you";
function categoryOf(card){const meta=card.querySelector(".post-meta small")?.textContent.toLowerCase()||"";return meta.split("·").slice(1).join(" ").trim()}
function refreshDiscover(){
  const cards=[...postsContainer.querySelectorAll(".post-card")];
  const query=(searchInput?.value||"").trim().toLowerCase();
  cards.forEach(card=>{
    const category=categoryOf(card);
    const categoryMatch=activeCategory==="all"||category.includes(activeCategory);
    const searchMatch=!query||card.textContent.toLowerCase().includes(query);
    card.hidden=!(categoryMatch&&searchMatch);
  });
  if(activeSort==="latest"){cards.sort((a,b)=>Number(b.dataset.created||0)-Number(a.dataset.created||0));}
  else if(activeSort==="discussed"){cards.sort((a,b)=>commentScore(b)-commentScore(a));}
  else {cards.sort((a,b)=>Number(b.dataset.created||0)-Number(a.dataset.created||0));}
  cards.forEach(card=>postsContainer.appendChild(card));
  const visible=cards.filter(card=>!card.hidden).length;
  countLabel.textContent=visible?`${visible} ${visible===1?"post":"posts"} · demo community`:"No posts match your search";
  let empty=document.getElementById("no-feed-results");
  if(!empty){empty=document.createElement("div");empty.id="no-feed-results";empty.className="no-results";empty.textContent="No posts found. Try another search or category.";postsContainer.appendChild(empty);}
  empty.classList.toggle("show",visible===0);
}
function commentScore(card){return card.querySelectorAll(".comment").length+Number((card.querySelector(".comment-toggle span")?.textContent.match(/\d+/)||[0])[0]);}
[...postsContainer.querySelectorAll(".post-card")].forEach((card,index)=>{card.dataset.created=String(1000-index);});
searchInput?.addEventListener("input",refreshDiscover);
document.querySelectorAll(".tab[data-sort]").forEach(tab=>tab.addEventListener("click",()=>{document.querySelectorAll(".tab[data-sort]").forEach(t=>t.classList.remove("active"));tab.classList.add("active");activeSort=tab.dataset.sort;refreshDiscover();}));
document.querySelectorAll(".category-chip").forEach(chip=>chip.addEventListener("click",()=>{document.querySelectorAll(".category-chip").forEach(c=>c.classList.remove("active"));chip.classList.add("active");activeCategory=chip.dataset.category;refreshDiscover();}));
refreshDiscover();
