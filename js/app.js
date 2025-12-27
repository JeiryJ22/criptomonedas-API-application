let form = document.querySelector("#form");
let monedaSelect = document.querySelector("#moneda");
let criptomonedasSelect = document.querySelector("#criptomoneda");
let result = document.querySelector("#result");
const searchObj = {
  moneda: "",
  criptomoneda: "",
};

document.addEventListener("DOMContentLoaded", () => {
  apiData();

  form.addEventListener("submit", submitForm);
  monedaSelect.addEventListener("change", readValue);
  criptomonedasSelect.addEventListener("change", readValue);
  result.addEventListener("submit", readValue);
});

async function apiData() {
  const url = `https://min-api.cryptocompare.com/data/top/mktcapfull?limit=10&tsym=USD`;

  try {
    const response = await fetch(url);
    const apiResult = await response.json();
    const criptomonedas = await getCriptomonedas(apiResult.Data);
    selectCriptomonedas(criptomonedas);
  } catch (error) {
    showAlert("Error en la petición");
  }
}

//promise
const getCriptomonedas = (criptomonedas) =>
  new Promise((resolve) => {
    resolve(criptomonedas);
  });

function selectCriptomonedas(criptomonedasData) {
  criptomonedasData.forEach((cripto) => {
    const { FullName, Name } = cripto.CoinInfo;

    const option = document.createElement("option");
    option.value = Name;
    option.textContent = `${FullName} - ${Name}`;

    criptomonedasSelect.appendChild(option);
  });
}

function submitForm(e) {
  e.preventDefault();

  const { moneda, criptomoneda } = searchObj;

  if (moneda === "" || criptomoneda === "") {
    showAlert("Ambos campos son obligatorios");
    return;
  }

  apiConsult();
}

function readValue(e) {
  e.preventDefault();
  searchObj[e.target.name] = e.target.value;
}

function showAlert(message) {
  const alert = document.createElement("p");
  alert.classList.add("error");
  alert.textContent = message;

  setTimeout(() => {
    monedaSelect.appendChild(alert);
  }, 3000);

  cleanHtml();
  result.appendChild(alert);
}

async function apiConsult() {
  const { moneda, criptomoneda } = searchObj;

  const url = `https://min-api.cryptocompare.com/data/pricemultifull?fsyms=${criptomoneda}&tsyms=${moneda}`;
  showSpinner();

  try {
    const response = await fetch(url);
    const prices = await response.json();
    showConvertion(prices.DISPLAY[criptomoneda][moneda]);
  } catch (error) {
    showAlert("Error al consultar la API");
  }
}

function showConvertion(convertionData) {
  cleanHtml();

  const { PRICE, HIGHDAY, LOWDAY, CHANGEPCT24HOUR, LASTUPDATE } =
    convertionData;
  const precio = document.createElement("P");
  precio.classList.add("precio");
  precio.innerHTML = `
        <h2>Resultado: </h2>
        El precio es: <span>${PRICE}</span>
    `;

  const precioAlto = document.createElement("P");
  precioAlto.innerHTML = `Precio más alto del día: <span>${HIGHDAY}</span>`;

  const precioBajo = document.createElement("P");
  precioBajo.innerHTML = `Precio más bajo del día: <span>${LOWDAY}</span>`;
  const ultimasHoras = document.createElement("P");
  ultimasHoras.innerHTML = `Variación últimas 24hrs: <span>${CHANGEPCT24HOUR}%</span>`;

  const ultimaAct = document.createElement("P");
  ultimaAct.innerHTML = `Última actualización: <span>${LASTUPDATE}</span>`;

  result.appendChild(precio);
  result.appendChild(precioAlto);
  result.appendChild(precioBajo);
  result.appendChild(ultimasHoras);
  result.appendChild(ultimaAct);
}

function cleanHtml() {
  while (result.firstChild) {
    result.removeChild(result.firstChild);
  }
}

function showSpinner() {
  cleanHtml();
  const spinner = document.createElement("div");
  spinner.classList.add("spinner");
  spinner.innerHTML = `
        <div></div>
    `;

  result.appendChild(spinner);
}

//source:
// https://developers.coindesk.com/documentation/legacy/Price/SingleSymbolPriceEndpoint
