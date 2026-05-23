// script.js
// Generador de claves que mezcla Fibonacci y números primos
// No usa ROT ni librerías externas

// Utilidades matemáticas
function fibonacci(n){
  if(n < 0) return 0;
  if(n === 0) return 0;
  if(n === 1) return 1;
  let a = 0, b = 1;
  for(let i=2;i<=n;i++){
    const c = a + b;
    a = b;
    b = c;
  }
  return b;
}

function isPrime(n){
  if(n < 2) return false;
  if(n % 2 === 0) return n === 2;
  const r = Math.sqrt(n);
  for(let i=3;i<=r;i+=2) if(n % i === 0) return false;
  return true;
}

function nthPrime(n){
  if(n < 1) return 2;
  let count = 0;
  let num = 1;
  while(count < n){
    num++;
    if(isPrime(num)) count++;
  }
  return num;
}

// Mezcla de bytes a partir de números
function numberToBase62(num){
  const chars = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let s = "";
  while(s.length < 6){ // fijo para dispersión
    s = chars[num % chars.length] + s;
    num = Math.floor(num / chars.length) || (num + 7);
  }
  return s;
}

// Generador principal
function generatePassword(options){
  const {seed, length, useSymbols, useUpper, useNumbers} = options;
  const now = Date.now();
  // Crear semilla numérica a partir del texto y tiempo
  let seedNum = 0;
  for(let i=0;i<seed.length;i++){
    seedNum = (seedNum * 31 + seed.charCodeAt(i)) >>> 0;
  }
  seedNum ^= (now & 0xffffffff);

  // Construir una cadena base combinando Fibonacci y primos
  let parts = [];
  // Usamos varios términos para mayor entropía
  for(let i=1;i<=12;i++){
    const idx = (seedNum + i * 13) % 200; // índice variable
    const fib = fibonacci(idx % 90 + i); // evitar overflow grande
    const p = nthPrime((idx % 100) + i);
    parts.push(numberToBase62(fib ^ p ^ (seedNum >>> (i%16))));
  }

  // Mezclar con timestamp y semilla textual
  parts.push(numberToBase62(now & 0xffffffff));
  if(seed.length) parts.push(btoa(unescape(encodeURIComponent(seed))).replace(/=+$/,''));

  let base = parts.join('').replace(/[^0-9a-zA-Z]/g,'');

  // Aplicar transformaciones según opciones
  if(useUpper){
    // Alternar mayúsculas en posiciones pseudoaleatorias
    base = base.split('').map((ch, i) => (i % 3 === (seedNum % 3) ? ch.toUpperCase() : ch)).join('');
  }
  if(useNumbers === false){
    base = base.replace(/[0-9]/g, (m) => String.fromCharCode(97 + (m.charCodeAt(0) % 26)));
  }

  // Insertar símbolos si se solicita
  const symbols = "!@#$%&*?+-_";
  if(useSymbols){
    // Insertar símbolos en posiciones derivadas de Fibonacci
    for(let i=2;i<10 && base.length < 200;i++){
      const pos = (fibonacci(i) + seedNum) % (base.length + 1);
      const sym = symbols[(seedNum + i) % symbols.length];
      base = base.slice(0,pos) + sym + base.slice(pos);
    }
  }

  // Truncar o expandir hasta longitud deseada
  let result = base;
  if(result.length > length){
    // tomar fragmentos dispersos para evitar patrones
    let out = "";
    let step = Math.max(1, Math.floor(result.length / length));
    for(let i=0;i<length;i++){
      out += result[(i * step + (seedNum % 7)) % result.length];
    }
    result = out;
  } else {
    // expandir con más términos si es corto
    while(result.length < length){
      const extra = numberToBase62(fibonacci(result.length % 50 + 5) ^ nthPrime((result.length % 50) + 3));
      result += extra;
    }
    result = result.slice(0, length);
  }

  return result;
}

// Estimación simple de entropía (bits)
function estimateEntropy(pw){
  const pool = [
    /[0-9]/.test(pw) ? 10 : 0,
    /[a-z]/.test(pw) ? 26 : 0,
    /[A-Z]/.test(pw) ? 26 : 0,
    /[!@#\$%\^&\*\(\)\-\_\+\=\?\.\,]/.test(pw) ? 20 : 0
  ].reduce((a,b)=>a+b,0);
  if(pool === 0) return 0;
  return Math.round(Math.log2(Math.pow(pool, pw.length)));
}

// DOM
document.addEventListener('DOMContentLoaded', () => {
  const seedEl = document.getElementById('seed');
  const lengthEl = document.getElementById('length');
  const useSymbolsEl = document.getElementById('useSymbols');
  const useUpperEl = document.getElementById('useUpper');
  const useNumbersEl = document.getElementById('useNumbers');
  const generateBtn = document.getElementById('generate');
  const copyBtn = document.getElementById('copy');
  const passwordEl = document.getElementById('password');
  const entropyEl = document.getElementById('entropy');

  function doGenerate(){
    const options = {
      seed: seedEl.value.trim(),
      length: Math.max(8, Math.min(64, parseInt(lengthEl.value,10) || 20)),
      useSymbols: useSymbolsEl.checked,
      useUpper: useUpperEl.checked,
      useNumbers: useNumbersEl.checked
    };
    const pw = generatePassword(options);
    passwordEl.value = pw;
    const ent = estimateEntropy(pw);
    entropyEl.textContent = `Entropía estimada ${ent} bits`;
  }

  generateBtn.addEventListener('click', doGenerate);
  copyBtn.addEventListener('click', () => {
    if(!passwordEl.value) return;
    navigator.clipboard.writeText(passwordEl.value).then(() => {
      copyBtn.textContent = 'Copiado';
      setTimeout(()=> copyBtn.textContent = 'Copiar', 1400);
    }).catch(()=> {
      copyBtn.textContent = 'Error';
      setTimeout(()=> copyBtn.textContent = 'Copiar', 1400);
    });
  });

  // Generar al cargar
  doGenerate();
});
