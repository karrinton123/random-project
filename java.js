const apiURL ="https://api.exchangerate-api.com/v4/latest/USD";
const fromcurrency = document.getElementById("fromcurrency");
const tocurrency = document.getElementById("tocurrency");
let rates = {};
//load currencies
fetch(apiURL)
.then(res => res.json())
.then(data => {
    rates = data.rates;
    for(let currency in rates)  {
let option1 = document.createElement(*Option*);
let option2 = document.createElement(*Option*);
option1.value = option2.value = currency;
option1.text = option2.text = currency;
fromcurrency.appendChild(option1)
    
})
function convertcurrency(){
    const amount = document.getElementById("amount").value;
    const from = fromcurrency.value;
    const to = tocurrency.value;
    const result = (amount / rates[from]) *rates[to];
    document.getElementById("result").innerText ='${amount} ${from} = ${result.tofixed(2)} ${to}';
}