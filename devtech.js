
'use strict';
const byId = id => document.getElementById(id);
const menu = byId('menu');
const links = byId('links');
function showMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
  links.classList.toggle('open', open);
}
menu.addEventListener('click', () => showMenu(!links.classList.contains('open')));
document.addEventListener('click', e => { if (!menu.contains(e.target)) showMenu(false); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && links.classList.contains('open')) {
    showMenu(false);
    menu.focus();
  }
});
if (byId('reserve')) {
  const now = new Date();
  const parts = new Intl.DateTimeFormat('en-GB', {timeZone:'America/Sao_Paulo',day:'numeric',month:'numeric',year:'numeric'}).formatToParts(now);
  const val = k => Number(parts.find(p => p.type===k).value);
  const dates = [1,2,3].map(delta => new Date(Date.UTC(val('year'), val('month') - 1, val('day')+delta)));
  const days = dates.map(date => date.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit',timeZone:'UTC'}));
  function buttons(id, options) {
    const container = byId(id);
    let value = options[0];
    for (const label of options) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.setAttribute('aria-pressed', String(label === value));
      button.addEventListener('click', () => {
        value = label;
        for (const el of container.children) el.setAttribute('aria-pressed', String(el === button));
      });
      container.append(button);
    }
    return () => value;
  }
  const day = buttons('days', days);
  const hour = buttons('hours', ['16:00','17:00','18:00']);
  byId('reserve').addEventListener('click', () => {
    byId('selection').hidden = true;
    byId('result').hidden = false;
    byId('receipt').textContent = `Quadra 01 · ${day()} às ${hour()} · 60 min`;
    byId('again').focus({preventScroll:true});
  });
  byId('again').addEventListener('click', () => {
    byId('result').hidden = true;
    byId('selection').hidden = false;
    byId('days').querySelector('[aria-pressed=true]').focus({preventScroll:true});
  });
}
const form = byId('contact-form');
if (form) {
  const topic = byId('topic');
  const initial = new URLSearchParams(location.search).get('assunto');
  const prepared = byId('prepared');
  const message = byId('message');
  const wa = prepared.querySelector('a');
  if (Array.from(topic.options).some(o => o.value === initial)) topic.value = initial;
  function subject() {
    const isStartup = topic.value === 'mvp';
    byId('startup').hidden = !isStartup;
    byId('stage').disabled = !isStartup;
    byId('details-label').textContent = isStartup ? 'O que o usuário precisa fazer no app?' : 'Detalhes do projeto';
    byId('details').placeholder = isStartup ? 'Ex. Reservar uma quadra e escolher o horário pelo celular.' : 'O que você faz e de que precisa?';
  }
  subject();
  topic.addEventListener('change', subject);
  form.addEventListener('input', () => {prepared.hidden = true; byId('copy-status').textContent = '';});
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const text = [
      `Olá, Leonardo! Meu nome é ${byId('name').value.trim()}.`,
      `Quero conversar sobre ${topic.selectedOptions[0].text.toLocaleLowerCase('pt-BR').replace('mvp','MVP')}.`,
      topic.value === 'mvp' ? byId('stage').value + '.' : '',
      byId('details').value.trim()
    ].filter(Boolean).join('\n');
    const url = new URL(wa.href);
    url.searchParams.set('text', text);
    wa.href = url.href;
    message.textContent = text;
    prepared.hidden = false;
    message.focus({preventScroll:true});
    prepared.scrollIntoView({block:'center'});
  });
  byId('copy').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(message.textContent);
      byId('copy-status').textContent = 'Texto copiado.';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(message);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      byId('copy-status').textContent = 'O texto está selecionado. Use a opção Copiar do seu dispositivo.';
    }
  });
}
const rocket = document.querySelector('.hero-image-wrapper');
if (rocket) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sky = rocket.querySelector('.stars');
  const reveal = rocket.querySelector('.xray-reveal');
  const scanner = rocket.querySelector('.scanner-ring');
  for(let i=0;i<110;i++){
    const star = document.createElement('i');
    star.style.cssText = `top:${(i*79.4)%100}%;left:${(i*i*67.9)%100}%;opacity:${.22+(i%7)/10}`;
    sky.append(star);
  }
  rocket.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || reduce) return;
    const rect = rocket.getBoundingClientRect();
    const x = e.clientX-rect.left, y=e.clientY-rect.top;
    scanner.style.left = `${x}px`;
    scanner.style.top = `${y}px`;
    scanner.style.opacity = '1';
    const mask = `radial-gradient(circle 100px at ${x-reveal.offsetLeft}px ${y}px,#000 88%,transparent)`;
    reveal.style.maskImage = mask;
    reveal.style.webkitMaskImage = mask;
  });
  rocket.addEventListener('pointerleave', () => {
    reveal.style.removeProperty('mask-image');
    reveal.style.removeProperty('-webkit-mask-image');
    scanner.style.opacity = '0';
  });
  const landing = byId('moon-landing');
  if (!('IntersectionObserver' in window) || reduce) landing.classList.add('active');
  else {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {landing.classList.add('active'); observer.disconnect();}
    });
    observer.observe(landing);
  }
  const rover = byId('rover'), track = byId('rover-track');
  const wheels = rover.querySelectorAll('.wheel');
  function moveRover(){
    const rect = track.getBoundingClientRect();
    const t = reduce ? .5 : Math.min(1,Math.max(0,(innerHeight-rect.top)/(innerHeight+rect.height)));
    const x = t * (rect.width+170);
    rover.style.transform = `translateX(${x}px)`;
    for (const w of wheels) w.style.transform = `rotate(${x*4}deg)`;
  }
  moveRover();
  if (!reduce) {
    window.addEventListener('scroll',moveRover,{passive:true});
    window.addEventListener('resize',moveRover);
  }
}

