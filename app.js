const products = [
  {id:'everyday-shirt',name:'The Everyday Shirt',detail:'Organic cotton · Chalk',price:88,category:'Clothing',badge:'Bestseller',image:'photo-1598554747436-c9293d6a588f'},
  {id:'soft-structure-tote',name:'Soft Structure Tote',detail:'Recycled canvas · Olive',price:64,category:'Accessories',badge:'Just in',image:'photo-1590874103328-eac38a683ce7'},
  {id:'weekend-trouser',name:'Weekend Trouser',detail:'Linen blend · Natural',price:112,category:'Clothing',badge:'',image:'photo-1506629905607-d9dd8ed4e29a'},
  {id:'daily-knit',name:'The Daily Knit',detail:'Responsible wool · Oat',price:138,category:'Clothing',badge:'Small batch',image:'photo-1576566588028-4147f3842f27'},
  {id:'daylight-scarf',name:'Daylight Scarf',detail:'Cotton voile · Saffron',price:42,category:'Accessories',badge:'',image:'photo-1601924994987-69e26d50dc26'},
  {id:'easy-layer',name:'Easy Layer Tank',detail:'Organic cotton · Fig',price:58,category:'Clothing',badge:'Just in',image:'photo-1503342217505-b0a15ec3261c'}
];
const grid = document.querySelector('#product-grid');
const cart = new Map();
let activeFilter = 'All';
let searchTerm = '';
let toastTimer;
const money = value => value.toLocaleString('en-US', {minimumFractionDigits:2, maximumFractionDigits:2});
function visibleProducts(){
  const list = products.filter(product => (activeFilter === 'All' || product.category === activeFilter) && `${product.name} ${product.detail} ${product.category}`.toLowerCase().includes(searchTerm.toLowerCase()));
  const sort = document.querySelector('#sort-products').value;
  if(sort === 'price-low') list.sort((a,b)=>a.price-b.price);
  if(sort === 'price-high') list.sort((a,b)=>b.price-a.price);
  return list;
}
function renderProducts(){
  const list = visibleProducts();
  grid.innerHTML = list.map(product => `<article class="product-card"><div class="product-image-wrap"><img class="product-image" src="https://images.unsplash.com/${product.image}?auto=format&fit=crop&w=800&q=80" alt="${product.name}, ${product.detail}" loading="lazy">${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}<button class="quick-add" data-add="${product.id}">Add to bag — $${product.price}</button></div><div class="product-info"><div><div class="product-name">${product.name}</div><div class="product-detail">${product.detail}</div></div><div class="product-price">$${product.price}</div></div></article>`).join('');
  document.querySelector('.no-results').hidden = list.length > 0;
}
function countItems(){return [...cart.values()].reduce((sum,item)=>sum+item.quantity,0)}
function updateCart(){
  const count = countItems();
  document.querySelectorAll('.cart-count').forEach(element=>element.textContent=count);
  const items = [...cart.values()];
  document.querySelector('.cart-empty').hidden = items.length > 0;
  document.querySelector('.cart-bottom').hidden = items.length === 0;
  document.querySelector('.cart-items').innerHTML = items.map(({product,quantity})=>`<div class="cart-line"><img src="https://images.unsplash.com/${product.image}?auto=format&fit=crop&w=180&q=75" alt=""><div><h3>${product.name}</h3><p>${product.detail}</p><div class="quantity-control"><button data-quantity="${product.id}" data-change="-1" aria-label="Remove one ${product.name}">−</button><span>${quantity}</span><button data-quantity="${product.id}" data-change="1" aria-label="Add one ${product.name}">+</button></div><button class="remove-item" data-remove="${product.id}">Remove</button></div><span class="cart-line-price">$${money(product.price*quantity)}</span></div>`).join('');
  document.querySelector('.cart-subtotal strong span').textContent=money(items.reduce((sum,item)=>sum+item.product.price*item.quantity,0));
}
function announce(message){
  const toast=document.querySelector('.toast');toast.textContent=message;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2200);
}
function openCart(){const drawer=document.querySelector('.cart-drawer');drawer.classList.add('open');drawer.setAttribute('aria-hidden','false');drawer.inert=false;document.querySelector('.cart-backdrop').hidden=false;document.querySelector('.cart-close').focus()}
function closeCart(){const drawer=document.querySelector('.cart-drawer');drawer.classList.remove('open');drawer.setAttribute('aria-hidden','true');drawer.inert=true;document.querySelector('.cart-backdrop').hidden=true;document.querySelector('.cart-toggle').focus()}
function setFilter(filter){activeFilter=filter;document.querySelectorAll('.filter-chip').forEach(button=>{const selected=button.dataset.filter===filter;button.classList.toggle('active',selected);button.setAttribute('aria-pressed',String(selected))});renderProducts()}
renderProducts();updateCart();document.querySelector('#year').textContent=new Date().getFullYear();
grid.addEventListener('click',event=>{const button=event.target.closest('[data-add]');if(!button)return;const product=products.find(item=>item.id===button.dataset.add);const current=cart.get(product.id);cart.set(product.id,{product,quantity:(current?.quantity||0)+1});updateCart();announce(`${product.name} added to your bag`)});
document.querySelector('.cart-items').addEventListener('click',event=>{const change=event.target.closest('[data-quantity]');const remove=event.target.closest('[data-remove]');const id=change?.dataset.quantity||remove?.dataset.remove;if(!id)return;const current=cart.get(id);if(remove||current.quantity+Number(change.dataset.change)<=0)cart.delete(id);else cart.set(id,{...current,quantity:current.quantity+Number(change.dataset.change)});updateCart()});
document.querySelectorAll('.filter-chip').forEach(button=>button.addEventListener('click',()=>setFilter(button.dataset.filter)));
document.querySelectorAll('[data-category-link]').forEach(link=>link.addEventListener('click',()=>setFilter(link.dataset.categoryLink)));
document.querySelector('#sort-products').addEventListener('change',renderProducts);
document.querySelector('.cart-toggle').addEventListener('click',openCart);document.querySelector('.cart-close').addEventListener('click',closeCart);document.querySelector('.cart-backdrop').addEventListener('click',closeCart);document.querySelector('.continue-shopping').addEventListener('click',closeCart);document.addEventListener('keydown',event=>{if(event.key==='Escape'&&document.querySelector('.cart-drawer').classList.contains('open'))closeCart()});
const searchPanel=document.querySelector('.search-panel');document.querySelector('.search-toggle').addEventListener('click',()=>{searchPanel.classList.add('open');searchPanel.setAttribute('aria-hidden','false');document.querySelector('#search-input').focus()});document.querySelector('.search-close').addEventListener('click',()=>{searchPanel.classList.remove('open');searchPanel.setAttribute('aria-hidden','true');document.querySelector('.search-toggle').focus()});searchPanel.addEventListener('click',event=>{if(event.target===searchPanel){searchPanel.classList.remove('open');searchPanel.setAttribute('aria-hidden','true')}});document.querySelector('#search-input').addEventListener('input',event=>{searchTerm=event.target.value;renderProducts();document.querySelector('#shop').scrollIntoView({behavior:'smooth'})});
const menuToggle=document.querySelector('.menu-toggle');menuToggle.addEventListener('click',()=>{const nav=document.querySelector('.main-nav');const open=nav.classList.toggle('open');menuToggle.setAttribute('aria-expanded',String(open));menuToggle.setAttribute('aria-label',open?'Close menu':'Open menu')});document.querySelectorAll('.main-nav a').forEach(link=>link.addEventListener('click',()=>{document.querySelector('.main-nav').classList.remove('open');menuToggle.setAttribute('aria-expanded','false')}));
const dialog=document.querySelector('.demo-dialog');document.querySelector('.checkout-button').addEventListener('click',()=>dialog.showModal());document.querySelector('.newsletter-form').addEventListener('submit',event=>{event.preventDefault();dialog.showModal();event.target.reset()});document.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());document.querySelector('.dialog-ok').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close()});
