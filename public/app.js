import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { SUPABASE_URL, SUPABASE_ANON_KEY } from "./config.js";
const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("PASTE_") && !SUPABASE_ANON_KEY.includes("PASTE_");
const supabase = configured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
const grid=document.querySelector("#product-grid"), search=document.querySelector("#search"), cats=document.querySelector("#categories"), count=document.querySelector("#result-count");
let products=[], category="All";
document.querySelector("#year").textContent=new Date().getFullYear();
function toast(msg){const el=document.querySelector("#toast");el.textContent=msg;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2400)}
function escapeHTML(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function render(){
 const q=search.value.trim().toLowerCase();
 const filtered=products.filter(p=>(category==="All"||p.category===category)&&[p.name,p.brand,p.description].join(" ").toLowerCase().includes(q));
 count.textContent=`${filtered.length} product${filtered.length===1?"":"s"}`;
 grid.innerHTML=filtered.length?filtered.map(p=>`<article class="product-card"><div class="product-image">${p.image_url?`<img loading="lazy" src="${escapeHTML(p.image_url)}" alt="${escapeHTML(p.name)}">`:`<span class="image-placeholder">PG</span>`}</div><div class="product-info"><div class="product-brand">${escapeHTML(p.brand||p.category)}</div><h3 class="product-name">${escapeHTML(p.name)}</h3><div class="product-meta"><span>${p.price==null?"Price on request":"NPR "+Number(p.price).toLocaleString("en-IN")}</span></div><div class="stock ${p.stock_status==="out_of_stock"?"out":""}">${p.stock_status==="out_of_stock"?"Currently unavailable":p.stock_status==="low_stock"?"Limited stock":"Available — confirm by DM"}</div><a class="product-order" href="https://www.tiktok.com/@poteghar" target="_blank" rel="noopener" data-product="${escapeHTML(p.name)}">ENQUIRE ON TIKTOK</a></div></article>`).join(""):`<div class="empty-state">${configured?"No products found. Please check back soon.":"Website setup is not complete yet. Connect Supabase to show live products."}</div>`;
 grid.querySelectorAll(".product-order").forEach(a=>a.addEventListener("click",()=>{const p=products.find(x=>x.name===a.dataset.product);const msg=`Namaste Pote Ghar, I am interested in ${p?.name||"a product"}. Please confirm price and availability.`;if(navigator.clipboard?.writeText)navigator.clipboard.writeText(msg).then(()=>toast("Enquiry message copied. Send it in your TikTok DM."),()=>{});}));
}
function renderCategories(){const all=["All",...new Set(products.map(p=>p.category).filter(Boolean))];cats.innerHTML=all.map(c=>`<button class="category-chip ${category===c?"active":""}" data-cat="${escapeHTML(c)}">${escapeHTML(c)}</button>`).join("");cats.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{category=b.dataset.cat;renderCategories();render()}))}
async function load(){if(!supabase){products=[];render();count.textContent="Setup required";return}const {data,error}=await supabase.from("products").select("*").eq("is_active",true).order("created_at",{ascending:false});if(error){grid.innerHTML='<div class="empty-state">The product catalogue is temporarily unavailable. Please try again later.</div>';console.error(error);return}products=data||[];renderCategories();render()}
search.addEventListener("input",render);load();