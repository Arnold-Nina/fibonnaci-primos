function mostrarIntervalo() {
  const ejemplos = [
    "Octava (2:1) → Do y Do más agudo",
    "Quinta justa (3:2) → Do y Sol",
    "Tercera mayor (5:4) → Do y Mi"
  ];
  const div = document.getElementById("intervalo");
  div.innerHTML = "";
  ejemplos.forEach((ej, i) => {
    setTimeout(() => {
      div.innerHTML += "<p>" + ej + "</p>";
    }, i * 1000);
  });
}

function mostrarRitmo() {
  const div = document.getElementById("ritmo");
  div.innerHTML = "";
  let total = 15; // ciclo completo
  for (let i = 1; i <= total; i++) {
    setTimeout(() => {
      let golpe = "";
      if (i % 3 === 0) golpe += "3";
      if (i % 5 === 0) golpe += "5";
      if (golpe === "") golpe = "-";
      div.innerHTML += "<span class='golpe'>" + golpe + "</span>";
    }, i * 500);
  }
}
