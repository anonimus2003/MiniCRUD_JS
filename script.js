// Elementos
const input = document.getElementById('WriteProduct');
const addBtn = document.getElementById('AddBtn');
const ul = document.getElementById('lisProducts');
const openAdd = document.getElementById('openAdd');
const exportBtn = document.getElementById('exportBtn');
const totalStat = document.getElementById('totalStat');

const STORAGE_KEY = 'ninja_products_v1';

// Cargar desde localStorage
function load(){
  const raw = localStorage.getItem(STORAGE_KEY);
  if(!raw) return;
  try{
    const arr = JSON.parse(raw);
    arr.forEach(item => createListItem(item.text, item.completed));
    updateStats();
  }catch(e){console.warn('no se pudo cargar la lista', e)}
}

// Guardar
function save(){
  const arr = [];
  document.querySelectorAll('#lisProducts li').forEach(li=>{
    const text = li.querySelector('.text').textContent;
    const completed = li.classList.contains('completed');
    arr.push({text,completed});
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
  updateStats();
}

// Crear li
function createListItem(text, completed=false){
  const li = document.createElement('li');
  if(completed) li.classList.add('completed');

  const span = document.createElement('span');
  span.className = 'text';
  span.textContent = text;
  li.appendChild(span);

  // Click en tarjeta para completar (ignorando botones e inputs)
  li.addEventListener('click', (e)=>{
    if(e.target.tagName.toLowerCase() === 'button' || e.target.tagName.toLowerCase() === 'input') return;
    li.classList.toggle('completed');
    save();
  });

  // Delete
  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'delete';
  deleteBtn.textContent = 'Eliminar';
  deleteBtn.addEventListener('click', (e)=>{ e.stopPropagation(); li.remove(); save(); });
  li.appendChild(deleteBtn);

  // Edit
  const editBtn = document.createElement('button');
  editBtn.className = 'edit';
  editBtn.textContent = 'Editar';
  editBtn.addEventListener('click', (e)=>{
    e.stopPropagation();
    if(li.querySelector('input')) return;
    const current = span.textContent;
    const ed = document.createElement('input'); ed.type = 'text'; ed.value = current;
    const saveBtn = document.createElement('button'); saveBtn.className = 'save'; saveBtn.textContent = 'Guardar';

    span.style.display = 'none';
    editBtn.style.display = 'none';
    deleteBtn.style.display = 'none';

    li.insertBefore(ed, deleteBtn);
    li.insertBefore(saveBtn, deleteBtn);

    saveBtn.addEventListener('click', (ev)=>{
      ev.stopPropagation();
      const nv = ed.value.trim();
      if(nv !== '') span.textContent = nv;
      li.removeChild(ed);
      li.removeChild(saveBtn);
      span.style.display = '';
      editBtn.style.display = '';
      deleteBtn.style.display = '';
      save();
    });
    ed.focus();
  });
  li.appendChild(editBtn);

  ul.appendChild(li);
  save();
}

// Agregar producto desde input
function AddProduct(){
  const text = input.value.trim();
  if(text === '') return;
  createListItem(text);
  input.value = '';
  input.focus();
  updateStats();
}

// Exportar .txt
function exportList(){
  let txt = '';
  document.querySelectorAll('#lisProducts .text').forEach((el,i)=> txt += (i+1) + '. ' + el.textContent + '\n');
  const blob = new Blob([txt], {type:'text/plain'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = 'productos_ninja.txt'; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
}

// Actualizar estadísticas (ej. contador visible)
function updateStats(){
  const total = document.querySelectorAll('#lisProducts li').length;
  const completed = document.querySelectorAll('#lisProducts li.completed').length;
  const statBox = totalStat.querySelector('.item');
  if(statBox) statBox.textContent = total + '+';
}

// Listeners
addBtn.addEventListener('click', AddProduct);
input.addEventListener('keydown', (e)=>{ if(e.key === 'Enter') AddProduct(); });
openAdd.addEventListener('click', ()=>{ input.focus(); input.scrollIntoView({behavior:'smooth',block:'center'}); });
exportBtn.addEventListener('click', exportList);

// Inicializar
load();
