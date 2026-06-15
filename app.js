const API_KEY = "sk-ws-H.IRHEPY.hSui.MEYCIQDiK2-tuF51VD1_O2uN6WudTu_AQK85sXR7Hqo6TVHzJgIhAKJ-3OhGD1TxKyXKjaMhSXSAT5hc629TbFfJul1MHimf";
const API_URL = "https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions";

let chat = document.getElementById("chat");

let currentChat = Date.now().toString();
let chats = JSON.parse(localStorage.getItem("clowai")) || {};

/* INIT */
window.onload = () => {
if(!chats[currentChat]){
chats[currentChat] = {title:"New Chat",messages:[]};
}
load();
renderList();
autoGrow();
};

/* MENU */
function toggleMenu(){
document.getElementById("sideMenu").classList.toggle("active");
}

/* NEW */
function newChat(){
currentChat = Date.now().toString();
chats[currentChat] = {title:"New Chat",messages:[]};
save();
load();
renderList();
}

/* CLEAR */
function clearChat(){
chats[currentChat].messages = [];
save();
load();
}

/* SAVE */
function save(){
localStorage.setItem("clowai",JSON.stringify(chats));
}

/* LOAD */
function load(){
chat.innerHTML="";
(chats[currentChat].messages||[]).forEach(m=>{
addMsg(m.role,m.text,false);
});
}

/* ADD MESSAGE (FIXED USER DISPLAY) */
function addMsg(role,text,saveMsg=true){

let div = document.createElement("div");
div.className = role;

div.innerHTML = text;

/* COPY BUTTON FIX */
let btn = document.createElement("button");
btn.className="copyBtn";
btn.innerText="Copy";

btn.onclick=()=>{
navigator.clipboard.writeText(div.innerText);
btn.innerText="Copied ✔";
setTimeout(()=>btn.innerText="Copy",1500);
};

div.appendChild(btn);

chat.appendChild(div);
chat.scrollTop = chat.scrollHeight;

if(saveMsg){
chats[currentChat].messages.push({role,text});
save();
}
}

/* TITLE */
function setTitle(text){
if(chats[currentChat].messages.length===0){
chats[currentChat].title = text.slice(0,25);
}
}

/* TYPE FAST */
async function type(el,text){
el.innerHTML="";
for(let i=0;i<text.length;i++){
el.innerHTML += text[i];
await new Promise(r=>setTimeout(r,3));
}
}

/* FILE HANDLING */
document.getElementById("fileInput").addEventListener("change",e=>{
let file = e.target.files[0];
if(!file) return;

addMsg("user","📎 "+file.name);
sendToAI("User uploaded file: "+file.name);
});

/* IMAGE HANDLING */
document.getElementById("imgInput").addEventListener("change",e=>{
let file = e.target.files[0];
if(!file) return;

let reader = new FileReader();
reader.onload = function(ev){

let img = `<div class="preview"><img src="${ev.target.result}"></div>`;
addMsg("user",img);

sendToAI("User sent an image.");
};

reader.readAsDataURL(file);
});

/* SEND */
async function sendMessage(){

let input = document.getElementById("message");
let text = input.value.trim();
if(!text) return;

setTitle(text);

addMsg("user",text);

input.value="";
autoGrow();

sendToAI(text);
}

/* AI CORE */
async function sendToAI(text){

let ai = document.createElement("div");
ai.className="ai";
ai.innerText="Thinking...";
chat.appendChild(ai);

try{

let res = await fetch(API_URL,{
method:"POST",
headers:{
"Content-Type":"application/json",
"Authorization":"Bearer "+API_KEY
},
body:JSON.stringify({
model:"qwen-plus",
messages:[
{role:"system",content:"You are ClowAi. Reply in Pashto and English mix."},
{role:"user",content:text}
]
})
});

let data = await res.json();

let answer = data.choices[0].message.content;

await type(ai,answer);

chats[currentChat].messages.push({role:"ai",text:answer});
save();

}catch(e){
ai.innerText = e.message;
}

}

/* AUTO GROW */
function autoGrow(){
let t = document.getElementById("message");
t.style.height="auto";
t.style.height=t.scrollHeight+"px";
}

document.getElementById("message").addEventListener("input",autoGrow);

/* ENTER */
document.getElementById("message").addEventListener("keypress",e=>{
if(e.key==="Enter" && !e.shiftKey){
e.preventDefault();
sendMessage();
}
});
