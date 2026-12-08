/* MOVA | Movement Everyday
   Static client preview for GitHub Pages. No backend requests, real orders, or payments.
*/
'use strict';
const ASSETS = 'assets/products/';
let PRODUCTS = MOVA_STORE.products();
const DELIVERY_FEE = 3.000;
const FREE_DELIVERY_AT = 60.000;
const COUPON_CODE = 'MOVE10';
// Local browser demo inventory; no server synchronization.
const $ = (sel,ctx=document) => ctx.querySelector(sel);
const $$ = (sel,ctx=document) => [...ctx.querySelectorAll(sel)];
const productById = id => PRODUCTS.find(p=>p.id===id);
const money = x => `${Number(x).toFixed(3)} KWD`;
const esc = x => String(x ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const icon = (name) => `<svg aria-hidden="true"><use href="#i-${name}"/></svg>`;
const imgPath = (p, color = p.colors[0][0]) => { if(p.image) return p.image; if(!['motion-tee','aero-shorts','studio-leggings','everyday-hoodie','flex-bra','urban-joggers','pace-tank','windbreaker','move-cap','essential-tee','tempo-shorts','sculpt-leggings'].includes(p.id)) return 'assets/brand/mova-wordmark-dark.png'; const suffix = color === p.colors[0][0] ? '' : `--${color.toLowerCase().replace(/\s+/g,'-')}`; return `${ASSETS}${p.id}${suffix}.svg`; };
function load(key, fallback){try{const val=JSON.parse(localStorage.getItem(key));return val??fallback}catch{return fallback}}
let cart = load('mova_cart',[]).filter(it=>productById(it.id) && Number.isInteger(it.qty) && it.qty>0);
let wishlist = load('mova_wishlist',[]).filter(id=>Boolean(productById(id)));
let coupon = load('mova_coupon',false) === true;
let activeCategory = 'all';
let activeModal = null;
let selectedProduct = null;
let selectedSize = null;
let selectedColor = null;
let toastTimer;
let lastFocused = null;

function save(){localStorage.setItem('mova_cart',JSON.stringify(cart));localStorage.setItem('mova_wishlist',JSON.stringify(wishlist));localStorage.setItem('mova_coupon',JSON.stringify(coupon));renderBadges()}
function renderBadges(){const count=cart.reduce((n,it)=>n+it.qty,0);$('#cartCount').textContent=count;$('#cartBtn').setAttribute('aria-label',`Open shopping bag, ${count} items`);$('#bagTitleCount').textContent=`(${count})`;const wish=$('#wishlistCount');wish.textContent=wishlist.length;wish.hidden=!wishlist.length}
function notify(msg){const node=$('#toast');node.textContent=msg;node.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>node.classList.remove('show'),3000)}
function productCard(p){const wish=wishlist.includes(p.id);return `<article class="product-card"><div class="product-image-wrap" role="group" aria-label="${p.name}"><img src="${imgPath(p)}" alt="Illustration of ${p.name}" loading="lazy" data-action="open" data-id="${p.id}">${p.tag?`<span class="product-tag">${esc(p.tag)}</span>`:''}${p.stock===0?'<span class="product-stock-label">SOLD OUT</span>':''}<button type="button" class="product-wish ${wish?'is-active':''}" data-action="wish" data-id="${p.id}" aria-label="${wish?'Remove':'Add'} ${p.name} ${wish?'from':'to'} wishlist" aria-pressed="${wish}">${icon('heart')}</button><button type="button" class="quick-add" data-action="open" data-id="${p.id}">VIEW DETAILS ${icon('arrow-up-right')}</button></div><div class="product-details"><p class="product-meta">${p.category.toUpperCase()} / ${p.type}</p><div class="product-name-price"><h3 class="product-name">${esc(p.name)}</h3><span class="product-price">${money(p.price)}</span></div><div class="color-dots">${p.colors.slice(0,3).map((c,i)=>`<span class="color-dot ${i===0?'active':''}" title="${c[0]}" style="background:${c[1]}"></span>`).join('')}<span>${p.colors.length} COLORS</span></div></div></article>`}
function visibleProducts(){let items=PRODUCTS.filter(p=>p.active!==false && (activeCategory==='all'||p.category===activeCategory)&&($('#sizeFilter').value==='all'||p.sizes.includes($('#sizeFilter').value)));switch($('#sortSelect').value){case'price-asc':items.sort((a,b)=>a.price-b.price);break;case'price-desc':items.sort((a,b)=>b.price-a.price);break;case'newest':items.sort((a,b)=>b.newest-a.newest);break;case'name':items.sort((a,b)=>a.name.localeCompare(b.name));break;}return items}
function renderProducts(){const items=visibleProducts();$('#productGrid').innerHTML=items.map(productCard).join('');$('#noResults').hidden=items.length!==0;$('#productCount').textContent=items.length?`SHOWING ${items.length} OF ${PRODUCTS.filter(p=>p.active!==false).length} MOVA PIECES`:'';$$('.filter-pill').forEach(b=>{const active=b.dataset.filter===activeCategory;b.classList.toggle('active',active);b.setAttribute('aria-pressed',active?'true':'false')})}
function setCategory(category){activeCategory=category;$('#sizeFilter').value='all';renderProducts()}
function toggleWishlist(id){const p=productById(id);if(!p)return;const index=wishlist.indexOf(id);if(index>=0){wishlist.splice(index,1);notify(`${p.name} removed from wishlist`)}else{wishlist.push(id);notify(`${p.name} saved to wishlist`)}save();renderProducts();if(!$('#wishlistDrawer').hidden)renderWishlist();if(!$('#productModal').hidden && selectedProduct?.id===id)refreshProductFavorite()}
function addToCart(id,size,color){const p=productById(id);if(!p)return;if(!size){notify('Please select a size');return}const already=cart.filter(it=>it.id===id).reduce((sum,it)=>sum+it.qty,0);if(already >= p.stock){notify('Sorry, this item has reached its available stock');return}const existing=cart.find(it=>it.id===id&&it.size===size&&it.color===color);if(existing)existing.qty+=1;else cart.push({id,size,color,qty:1});save();renderCart();notify(`${p.name} added to your bag`);closeDialog();openDialog('cartDrawer')}
function cartSubtotal(){return cart.reduce((sum,it)=>sum+(productById(it.id)?.price||0)*it.qty,0)}
function totals(){const subtotal=cartSubtotal();const discount=coupon?subtotal*.1:0;const afterDiscount=Math.max(0,subtotal-discount);const shipping=afterDiscount>=FREE_DELIVERY_AT||!cart.length?0:DELIVERY_FEE;return{subtotal,discount,shipping,total:afterDiscount+shipping,afterDiscount}}
function renderCart(){const list=$('#cartItems');const footer=$('#cartFooter');const meter=$('#shippingMeter');const t=totals();const need=Math.max(0,FREE_DELIVERY_AT-t.afterDiscount);meter.innerHTML=cart.length?`<p>${need===0?'<strong>You unlocked free delivery!</strong>':`Add <strong>${money(need)}</strong> more for free Kuwait delivery.`}</p><div class="meter-track"><div class="meter-progress" style="width:${Math.min(100,t.afterDiscount/FREE_DELIVERY_AT*100)}%"></div></div>`:'<p>Free Kuwait delivery on orders over 60 KWD.</p>';
  if(!cart.length){list.innerHTML=`<div class="drawer-empty">${icon('bag')}<h3>YOUR BAG IS EMPTY.</h3><p>Good things are waiting. Find your new everyday favorites.</p><button class="btn btn-dark" data-action="continue-shopping">EXPLORE THE COLLECTION ${icon('arrow-right')}</button></div>`;footer.innerHTML='';return}
  list.innerHTML=cart.map((it,index)=>{const p=productById(it.id);if(!p)return '';return `<article class="cart-row"><img src="${imgPath(p,it.color)}" alt="${p.name}"><div class="cart-row-info"><h3>${p.name}</h3><span>${it.color} / ${it.size}</span><strong>${money(p.price*it.qty)}</strong><div class="cart-row-controls"><div class="quantity-control"><button aria-label="Decrease quantity of ${p.name}" data-action="qty-minus" data-index="${index}">${icon('minus')}</button><span>${it.qty}</span><button aria-label="Increase quantity of ${p.name}" data-action="qty-plus" data-index="${index}">${icon('plus')}</button></div><button class="remove-btn" data-action="remove-cart" data-index="${index}">REMOVE</button></div></div></article>`}).join('');
  footer.innerHTML=`<div class="summary-row"><span>SUBTOTAL</span><strong>${money(t.subtotal)}</strong></div>${coupon?`<div class="summary-row"><span>MOVE10 DISCOUNT</span><strong>−${money(t.discount)}</strong></div>`:''}<div class="summary-row"><span>KUWAIT SHIPPING</span><strong>${t.shipping===0?'FREE':money(t.shipping)}</strong></div><form class="promo-form" id="promoForm"><input type="text" id="promoInput" aria-label="Promo code" placeholder="PROMO CODE" value="${coupon?'MOVE10':''}" ${coupon?'disabled':''}><button type="submit" ${coupon?'disabled':''}>${coupon?'APPLIED':'APPLY'}</button></form><p class="promo-state">${coupon?'MOVE10 applied — 10% off this order.':'Enter MOVE10 for 10% off.'}</p><div class="summary-row summary-total"><span>ESTIMATED TOTAL</span><strong>${money(t.total)}</strong></div><button class="btn btn-dark" id="checkoutBtn" data-action="checkout">TRY DEMO CHECKOUT ${icon('arrow-right')}</button><p class="small-note">Client preview only. Demo orders are saved in this browser for the admin preview; no payments or real orders.</p>`}
function renderWishlist(){const container=$('#wishlistItems');if(!wishlist.length){container.innerHTML=`<div class="drawer-empty">${icon('heart')}<h3>NOTHING SAVED YET.</h3><p>Tap the heart on pieces you love and find them here later.</p><button class="btn btn-dark" data-action="continue-shopping">DISCOVER MOVA ${icon('arrow-right')}</button></div>`;return}container.innerHTML=wishlist.map(id=>{const p=productById(id);return `<article class="wishlist-row"><img src="${imgPath(p)}" alt="${p.name}"><div class="wishlist-row-info"><h3>${p.name}</h3><span>${money(p.price)}</span><button data-action="open" data-id="${p.id}">CHOOSE SIZE & ADD</button><button class="wishlist-remove" data-action="wish" data-id="${p.id}">REMOVE FROM WISHLIST</button></div></article>`}).join('')}
function refreshProductFavorite(){const button=$('#productFavorite');if(!button||!selectedProduct)return;const active=wishlist.includes(selectedProduct.id);button.setAttribute('aria-pressed',String(active));button.setAttribute('aria-label',`${active?'Remove from':'Add to'} wishlist`);button.style.color=active?'#a43b42':'';const svg=button.querySelector('svg');if(svg)svg.style.fill=active?'currentColor':'none'}
function renderProductModal(id){const p=productById(id);if(!p)return;selectedProduct=p;selectedSize=p.sizes.includes('M')?'M':p.sizes[0];selectedColor=p.colors[0][0];$('#productModalContent').innerHTML=`<div class="product-modal-layout"><div class="modal-product-image"><img src="${imgPath(p)}" alt="Illustration of ${p.name}"></div><div class="modal-product-info"><p class="eyebrow muted">${p.category.toUpperCase()} / ${p.type} ${p.tag?`/ ${p.tag}`:''}</p><h2 id="productModalName">${p.name}</h2><p class="modal-price">${money(p.price)}</p><p class="modal-description">${esc(p.description)}</p><p class="stock-meta">${p.stock===0?'Currently sold out':p.stock<6?`Only ${p.stock} left in stock`:'Available to order'}</p><div class="option-label"><span>COLOR: <strong id="selectedColorText">${selectedColor.toUpperCase()}</strong></span></div><div class="modal-swatches">${p.colors.map(([name,hex])=>`<button class="swatch-btn ${name===selectedColor?'selected':''}" style="background:${hex}" data-action="modal-color" data-color="${name}" aria-label="Choose ${name}" aria-pressed="${name===selectedColor}"></button>`).join('')}</div><div class="option-label"><span>SELECT SIZE</span><button type="button" data-info="size">SIZE GUIDE ↗</button></div><div class="size-options">${p.sizes.map(size=>`<button class="size-option ${selectedSize===size?'selected':''}" data-action="modal-size" data-size="${size}" aria-pressed="${selectedSize===size}">${size}</button>`).join('')}</div><div class="modal-atc-row"><button class="btn btn-dark" data-action="add-cart" data-id="${p.id}" ${p.stock===0?'disabled':''}>${p.stock===0?'SOLD OUT':'ADD TO BAG — '+money(p.price)} ${icon('arrow-right')}</button><button class="icon-btn" id="productFavorite" data-action="wish" data-id="${p.id}" aria-label="Add to wishlist">${icon('heart')}</button></div><div class="modal-product-footnote">${icon('truck')} Free Kuwait delivery on orders over 60 KWD</div></div></div>`;refreshProductFavorite()}
function renderSearch(){const query=$('#searchInput').value.trim().toLowerCase();const matches=PRODUCTS.filter(p=>p.active!==false && `${p.name} ${p.type} ${p.category} ${p.description}`.toLowerCase().includes(query));$('#searchResults').innerHTML=matches.length?matches.slice(0,8).map(p=>`<button type="button" class="search-result" data-action="open" data-id="${p.id}"><img src="${imgPath(p)}" alt=""><span><strong>${p.name}</strong><small>${p.category.toUpperCase()} / ${p.type}</small></span><span class="result-price">${money(p.price)}</span></button>`).join(''):`<p class="search-empty">No results for “${query.replace(/[<>&"']/g,'')}”. Try shorts, leggings or hoodie.</p>`}
function openDialog(id){closeDialog(false);lastFocused=document.activeElement;const node=$('#'+id);if(!node)return;node.hidden=false;$('#screenScrim').hidden=false;document.body.classList.add('locked');activeModal=id;const focusTarget=node.querySelector('input:not([disabled]),button:not([disabled])');focusTarget?.focus()}
function closeDialog(restoreFocus=true){$$('.side-drawer,.modal-wrapper').forEach(el=>el.hidden=true);$('#screenScrim').hidden=true;document.body.classList.remove('locked');activeModal=null;if(restoreFocus)lastFocused?.focus?.()}
function openProduct(id){renderProductModal(id);openDialog('productModal')}
function renderCheckout(){
 const t=totals();
 $('#checkoutContent').innerHTML=`<div class="checkout-layout"><form class="checkout-form" id="checkoutForm"><div class="small-note" style="background:#e6edf0;padding:14px;margin:0 0 20px;font-weight:600">CLIENT DEMO: Use fictional contact details only. Product selections (never contact details) will be saved in this browser to preview the admin dashboard. No real order will be placed.</div>
 <h3>CONTACT INFORMATION</h3>
 <div class="field wide"><label for="checkoutEmail">EMAIL ADDRESS *</label><input id="checkoutEmail" type="email" autocomplete="email" required maxlength="180" placeholder="you@example.com"></div>
 <div class="field"><label for="checkoutFirst">FIRST NAME *</label><input id="checkoutFirst" autocomplete="given-name" required maxlength="80"></div>
 <div class="field"><label for="checkoutLast">LAST NAME *</label><input id="checkoutLast" autocomplete="family-name" required maxlength="80"></div>
 <div class="field wide"><label for="checkoutPhone">PHONE NUMBER *</label><input id="checkoutPhone" type="tel" autocomplete="tel" required minlength="6" maxlength="30" placeholder="+965 0000 0000"></div>
 <h3>DELIVERY DETAILS / KUWAIT</h3>
 <div class="field wide"><label for="checkoutAddress">ADDRESS / BLOCK / STREET *</label><input id="checkoutAddress" autocomplete="street-address" required maxlength="250"></div>
 <div class="field"><label for="checkoutArea">AREA *</label><input id="checkoutArea" required maxlength="100" placeholder="e.g. Salmiya"></div>
 <div class="field"><label for="checkoutRegion">GOVERNORATE *</label><select id="checkoutRegion" required><option value="">SELECT</option><option>Al Asimah</option><option>Hawalli</option><option>Farwaniya</option><option>Ahmadi</option><option>Jahra</option><option>Mubarak Al-Kabeer</option></select></div>
 <div class="field wide"><label for="checkoutNotes">DELIVERY NOTES (OPTIONAL)</label><input id="checkoutNotes" maxlength="300" placeholder="Building / apartment / delivery instructions"></div>
 <h3>PAYMENT METHOD</h3><div class="field wide"><label class="pay-option"><input type="radio" name="payment" checked required> PAY ON DELIVERY <span>No online payment is collected.</span></label></div>
 <div class="checkout-actions"><p>Client demo only. Contact details are not stored. A fictional order with product selections only is saved in this browser for the admin demo. No payment is taken.</p>
 <p class="checkout-error" id="checkoutError" role="alert" hidden></p>
 <button class="btn btn-dark" id="submitOrder" type="submit">SIMULATE CHECKOUT — ${money(t.total)} ${icon('arrow-right')}</button></div></form>
 <aside class="checkout-summary"><h3>ORDER SUMMARY</h3>${cart.map(it=>{const p=productById(it.id);return `<div class="checkout-line"><img src="${imgPath(p,it.color)}" alt=""><div class="desc"><strong>${esc(p.name)}</strong>${esc(it.size)} / ${esc(it.color)} · Qty ${it.qty}</div><span class="price">${money(p.price*it.qty)}</span></div>`}).join('')}<hr>
 <div class="summary-row"><span>Subtotal</span><strong>${money(t.subtotal)}</strong></div>${coupon?`<div class="summary-row"><span>Discount</span><strong>−${money(t.discount)}</strong></div>`:''}
 <div class="summary-row"><span>Shipping</span><strong>${t.shipping===0?'FREE':money(t.shipping)}</strong></div><div class="summary-row summary-total"><span>Estimated total</span><strong>${money(t.total)}</strong></div></aside></div>`;
}
function sendOrder(event){
 event.preventDefault();
 const form=event.target;
 if(!form.reportValidity()||!cart.length)return;
 const fresh=MOVA_STORE.products();
 for(const it of cart){const p=fresh.find(product=>product.id===it.id);if(!p||p.active===false || cart.filter(x=>x.id===it.id).reduce((sum,x)=>sum+x.qty,0)>p.stock){notify('Demo inventory has changed. Please update your bag.');return;}}
 const t=totals();
 const demoRef='DEMO-'+Date.now().toString(36).toUpperCase();
 const items=cart.map(it=>{const p=productById(it.id);return {id:it.id,name:p.name,size:it.size,color:it.color,qty:it.qty,price:p.price}});
 const order={id:demoRef,placed:new Date().toISOString(),status:'pending',items,total:Number(t.total.toFixed(3)),sample:false};
 try{
   for(const it of cart){const p=fresh.find(product=>product.id===it.id);p.stock-=it.qty;}
   MOVA_STORE.saveOrders([order,...MOVA_STORE.orders()]);
   MOVA_STORE.saveProducts(fresh);
 }catch(err){notify(err.message||'Unable to save demo order');return;}
 PRODUCTS=fresh;
 $('#checkoutContent').innerHTML=`<div class="order-success"><div class="order-success-icon">${icon('check')}</div><p class="eyebrow muted" style="justify-content:center">CLIENT DEMO — LOCAL ORDER</p><h3>KEEP MOVING.</h3><p>Your <strong>fictional demo order</strong> <strong>${demoRef}</strong> has been added to the demo admin dashboard in <strong>this browser only</strong>. Contact details were not saved or transmitted. No real order was placed or payment taken.</p><p><strong>Example order total:</strong> ${money(t.total)}</p><a class="btn btn-outline" href="admin.html">VIEW IN ADMIN DEMO ↗</a> <button class="btn btn-dark" data-action="continue-shopping">EXPLORE MORE ${icon('arrow-right')}</button></div>`;
 cart=[];coupon=false;save();renderCart();renderProducts();
}
function showInfo(which){const details={
  size:{title:'SIZE GUIDE',html:`<p>This is a sample size chart for the MOVA prototype. Confirm measurements and product-specific sizing before accepting real orders.</p><table><thead><tr><th>Size</th><th>Chest (cm)</th><th>Waist (cm)</th></tr></thead><tbody><tr><td>XS</td><td>81–86</td><td>65–71</td></tr><tr><td>S</td><td>87–93</td><td>72–78</td></tr><tr><td>M</td><td>94–101</td><td>79–86</td></tr><tr><td>L</td><td>102–109</td><td>87–95</td></tr><tr><td>XL</td><td>110–118</td><td>96–104</td></tr></tbody></table><p>Between sizes? Choose based on your preferred fit. These are illustrative measurements only.</p>`},
  shipping:{title:'SHIPPING & RETURNS',html:`<p><strong>Illustrative shipping estimate:</strong> 3.000 KWD within Kuwait, or free when the example order reaches 60.000 KWD after discounts.</p><p>These are demonstration prices and terms; the MOVA client must confirm shipping and returns policies before launch.</p><p>Checkout is simulated. No actual orders or payments are accepted here.</p>`},
  faq:{title:'FREQUENTLY ASKED QUESTIONS',html:`<p><strong>Is this a live shop?</strong><br>No. This is a client preview on GitHub Pages. It saves fictional order line items in this browser only and does not process payments.</p><p><strong>Can I save my bag?</strong><br>Yes. Your bag and wishlist are saved locally in this browser.</p><p><strong>Can MOVA change the catalog?</strong><br>Yes. Open the <a href="admin.html">public admin demo</a> to edit products in this browser.</p><p><strong>What about launch?</strong><br>A hosted backend, secure inventory management, final business terms and a payment provider would be added separately for live sales.</p>`}
};const info=details[which];if(!info)return;$('#infoTitle').textContent=info.title;$('#infoContent').innerHTML=info.html;openDialog('infoModal')}
function cartAction(action,index){if(!Number.isInteger(index)||index<0||index>=cart.length)return;const it=cart[index];if(action==='qty-plus'){if(cart.filter(row=>row.id===it.id).reduce((a,b)=>a+b.qty,0)>=productById(it.id).stock){notify('No more stock is available');return}it.qty+=1;}else if(action==='qty-minus'){it.qty-=1;if(it.qty===0)cart.splice(index,1)}else if(action==='remove-cart')cart.splice(index,1);save();renderCart()}
function navigateToShop(filter){closeDialog();setCategory(filter);$('#shop').scrollIntoView({behavior:'smooth'});$('#mobileNav').hidden=true;$('#mobileMenuBtn').setAttribute('aria-expanded','false')}

document.addEventListener('click',event=>{
  const nav=event.target.closest('[data-nav-filter]');if(nav){event.preventDefault();navigateToShop(nav.dataset.navFilter);return}
  const info=event.target.closest('[data-info]');if(info){event.preventDefault();showInfo(info.dataset.info);return}
  const target=event.target.closest('[data-action]');if(!target)return;
  const {action,id,index}=target.dataset;
  if(action==='open')openProduct(id);
  else if(action==='wish')toggleWishlist(id);
  else if(action==='add-cart')addToCart(id,selectedSize,selectedColor);
  else if(action==='modal-size'){selectedSize=target.dataset.size;$$('.size-option').forEach(b=>{const selected=b.dataset.size===selectedSize;b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',String(selected))})}
  else if(action==='modal-color'){selectedColor=target.dataset.color;$('#selectedColorText').textContent=selectedColor.toUpperCase();$('.modal-product-image img').src=imgPath(selectedProduct,selectedColor);$$('.swatch-btn').forEach(b=>{const selected=b.dataset.color===selectedColor;b.classList.toggle('selected',selected);b.setAttribute('aria-pressed',String(selected))})}
  else if(['qty-plus','qty-minus','remove-cart'].includes(action))cartAction(action,Number(index));
  else if(action==='continue-shopping')navigateToShop('all');
  else if(action==='checkout'){renderCheckout();openDialog('checkoutModal')}
});
$$('[data-close]').forEach(el=>el.addEventListener('click',()=>closeDialog()));
$('#screenScrim').addEventListener('click',()=>closeDialog());
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&activeModal)closeDialog();if(event.key==='Escape'&&!$('#mobileNav').hidden){$('#mobileNav').hidden=true;$('#mobileMenuBtn').setAttribute('aria-expanded','false')}if(event.key==='Tab'&&activeModal){const node=$('#'+activeModal);const focusables=$$('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled])',node).filter(el=>el.offsetParent!==null);if(focusables.length){const first=focusables[0],last=focusables[focusables.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}}}});
$('#cartBtn').addEventListener('click',()=>{renderCart();openDialog('cartDrawer')});
$('#favoritesBtn').addEventListener('click',()=>{renderWishlist();openDialog('wishlistDrawer')});
$('#searchBtn').addEventListener('click',()=>{renderSearch();openDialog('searchModal');$('#searchInput').focus()});
$('#searchInput').addEventListener('input',renderSearch);
$('#mobileMenuBtn').addEventListener('click',()=>{const nav=$('#mobileNav');nav.hidden=!nav.hidden;$('#mobileMenuBtn').setAttribute('aria-expanded',String(!nav.hidden))});
$$('.filter-pill').forEach(b=>b.addEventListener('click',()=>setCategory(b.dataset.filter)));
$('#sizeFilter').addEventListener('change',renderProducts);
$('#sortSelect').addEventListener('change',renderProducts);
$('#clearFilters').addEventListener('click',()=>{setCategory('all');$('#sortSelect').value='featured'});
$('#cartDrawer').addEventListener('submit',event=>{if(event.target.id!=='promoForm')return;event.preventDefault();const input=$('#promoInput').value.trim().toUpperCase();if(input===COUPON_CODE){coupon=true;save();renderCart();notify('MOVE10 discount applied!')}else notify('That promo code is not valid. Try MOVE10.')});
$('#checkoutModal').addEventListener('submit',event=>{if(event.target.id==='checkoutForm')sendOrder(event)});
$('#newsletterForm').addEventListener('submit',event=>{
 event.preventDefault();
 const input=$('#newsletterEmail');
 if(!input.reportValidity())return;
 $('#newsletterMessage').textContent='Demo preview only — no subscription was saved or sent.';
 $('#newsletterMessage').classList.add('success');
 input.value='';
 notify('Newsletter signup preview only — no email sent.');
});
$('#year').textContent=String(new Date().getFullYear());
renderBadges();renderProducts();renderCart();renderWishlist();

// Static sample products are included above. No server API calls.

// Changes from the public demo dashboard are reflected when this shop tab is active.
window.addEventListener('storage',event=>{if(event.key===MOVA_STORE.productKey){PRODUCTS=MOVA_STORE.products();cart=cart.filter(it=>productById(it.id));wishlist=wishlist.filter(id=>productById(id));save();renderProducts();renderCart();renderWishlist()}});
window.addEventListener('pageshow',()=>{PRODUCTS=MOVA_STORE.products();cart=cart.filter(it=>productById(it.id));wishlist=wishlist.filter(id=>productById(id));save();renderProducts();renderCart();renderWishlist()});
