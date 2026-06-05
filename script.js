const IVA_VALOR = 0.16;

let datosCredito = {
    totalFinanciar: 0,
    plazoMeses: 0,
    tasaMensual: 0,
    amortizacionCapitalBase: 0,
    pagoFijoMensual: 0
};

const clienteInput = document.getElementById('cliente');
const plazoSelect = document.getElementById('plazo');
const tasaSelect = document.getElementById('tasa');
const montoInput = document.getElementById('monto');
const comisionPorcentajeSelect = document.getElementById('comisionPorcentaje');
const comisionCantidadInput = document.getElementById('comisionCantidad');
const totalFinanciarInput = document.getElementById('totalFinanciar');
const catInput = document.getElementById('cat');
const pagoPorMilInput = document.getElementById('pagoPorMil');
const tablaBody = document.getElementById('tabla-body');
const tablaContainer = document.getElementById('tabla-container');
const fechaSpan = document.getElementById('fecha');
const fechaGeneracionInput = document.getElementById('fechaGeneracion');
const fechaTablaSpan = document.getElementById('fecha-tabla');

function mostrarFecha() {
    const hoy = new Date();
    const opciones = { year: 'numeric', month: 'long', day: 'numeric' };
    const fechaFormateada = hoy.toLocaleDateString('es-ES', opciones);
    
    fechaSpan.textContent = 'Fecha de elaboración: ' + fechaFormateada;
    fechaGeneracionInput.value = fechaFormateada;
}

function calcularComision(monto, porcentaje) {
    const comisionSinIVA = monto * (porcentaje / 100);
    const comisionConIVA = comisionSinIVA * (1 + IVA_VALOR);
    return comisionConIVA;
}

function calcularTotales() {
    const monto = parseFloat(montoInput.value) || 0;
    const comisionPorcentaje = parseFloat(comisionPorcentajeSelect.value) || 0;
    
    if (monto <= 0 || comisionPorcentaje <= 0) {
        comisionCantidadInput.value = '';
        totalFinanciarInput.value = '';
        return { monto: 0, comisionConIVA: 0, totalFinanciar: 0 };
    }
    
    const comisionConIVA = calcularComision(monto, comisionPorcentaje);
    const totalFinanciar = monto + comisionConIVA;
    
    comisionCantidadInput.value = comisionConIVA.toFixed(2);
    totalFinanciarInput.value = totalFinanciar.toFixed(2);
    
    return { monto, comisionConIVA, totalFinanciar };
}

function calcularCAT(tasaAnual, plazoMeses, comisionPorcentaje) {
    if (!tasaAnual || !plazoMeses || !comisionPorcentaje) {
        return '';
    }
    const comisionAnualizada = (comisionPorcentaje / plazoMeses) * 12;
    const cat = (tasaAnual * 1) + comisionAnualizada + (IVA_VALOR * 100 * (tasaAnual / 100));
    return cat.toFixed(1);
}

function calcularPagoPorMil(totalFinanciar, plazoMeses, tasaAnual) {
    if (!totalFinanciar || !plazoMeses || !tasaAnual) {
        return '';
    }
    const tasaMensual = (tasaAnual / 100) / 12;
    const amortizacionCapital = totalFinanciar / plazoMeses;
    const primerInteres = totalFinanciar * tasaMensual;
    const primerPago = amortizacionCapital + primerInteres;
    const pagoPorMil = (primerPago / totalFinanciar) * 1000;
    return pagoPorMil.toFixed(2);
}

function actualizarIndicadores() {
    const plazoMeses = parseInt(plazoSelect.value);
    const tasaAnual = parseFloat(tasaSelect.value);
    const monto = parseFloat(montoInput.value);
    const comisionPorcentaje = parseFloat(comisionPorcentajeSelect.value);
    
    if (plazoMeses && tasaAnual && monto && monto > 0 && comisionPorcentaje && comisionPorcentaje > 0) {
        const comisionConIVA = calcularComision(monto, comisionPorcentaje);
        const totalFinanciar = monto + comisionConIVA;
        
        const cat = calcularCAT(tasaAnual, plazoMeses, comisionPorcentaje);
        catInput.value = cat;
        
        const pagoPorMil = calcularPagoPorMil(totalFinanciar, plazoMeses, tasaAnual);
        pagoPorMilInput.value = pagoPorMil;
    } else {
        catInput.value = '';
        pagoPorMilInput.value = '';
    }
}

function actualizarTodo() {
    calcularTotales();
    actualizarIndicadores();
}

function recalcularConPrepagos() {
    const totalPeriodos = datosCredito.plazoMeses;
    const tasaMensual = datosCredito.tasaMensual;
    const amortizacionBase = datosCredito.amortizacionCapitalBase;
    let saldoInsoluto = datosCredito.totalFinanciar;
    
    const prepagos = [];
    for (let i = 0; i < totalPeriodos; i++) {
        const inputPrepago = document.getElementById('prepago_' + i);
        if (inputPrepago) {
            let val = parseFloat(inputPrepago.value);
            prepagos.push(isNaN(val) ? 0 : val);
        } else {
            prepagos.push(0);
        }
    }
    
    for (let mes = 0; mes < totalPeriodos; mes++) {
        const prepago = prepagos[mes];
        const amortizacionReal = amortizacionBase + prepago;
        const interesOrdinario = saldoInsoluto * tasaMensual;
        const ivaInteres = interesOrdinario * IVA_VALOR;
        const pagoMensualTotal = amortizacionReal + interesOrdinario + ivaInteres;
        const nuevoSaldo = saldoInsoluto - amortizacionReal;
        
        const fila = tablaBody.rows[mes];
        if (fila) {
            fila.cells[1].textContent = '$' + Math.max(0, saldoInsoluto).toFixed(0);
            fila.cells[2].textContent = '$' + amortizacionReal.toFixed(0);
            fila.cells[3].textContent = '$' + interesOrdinario.toFixed(0);
            fila.cells[5].textContent = '$' + ivaInteres.toFixed(0);
            fila.cells[6].textContent = '$' + pagoMensualTotal.toFixed(0);
        }
        
        saldoInsoluto = nuevoSaldo;
        
        if (saldoInsoluto <= 0) {
            for (let j = mes + 1; j < totalPeriodos; j++) {
                if (tablaBody.rows[j]) {
                    tablaBody.rows[j].cells[1].textContent = '$0';
                    tablaBody.rows[j].cells[2].textContent = '$0';
                    tablaBody.rows[j].cells[3].textContent = '$0';
                    tablaBody.rows[j].cells[4].textContent = '$0';
                    tablaBody.rows[j].cells[5].textContent = '$0';
                    tablaBody.rows[j].cells[6].textContent = '$0';
                    const inputPrepago = document.getElementById('prepago_' + j);
                    if (inputPrepago) inputPrepago.disabled = true;
                }
            }
            break;
        }
    }
}

function generarTabla() {
    const cliente = clienteInput.value.trim();
    const plazoMeses = parseInt(plazoSelect.value);
    const tasaAnual = parseFloat(tasaSelect.value);
    const montoOriginal = parseFloat(montoInput.value);
    const comisionPorcentaje = parseFloat(comisionPorcentajeSelect.value);
    
    if (!cliente) {
        alert('Por favor, ingrese el nombre del cliente');
        clienteInput.focus();
        return;
    }
    
    if (!plazoSelect.value || isNaN(plazoMeses) || plazoMeses <= 0) {
        alert('Por favor, seleccione un plazo');
        plazoSelect.focus();
        return;
    }
    
    if (!tasaSelect.value || isNaN(tasaAnual) || tasaAnual <= 0) {
        alert('Por favor, seleccione una tasa de interés');
        tasaSelect.focus();
        return;
    }
    
    if (isNaN(montoOriginal) || montoOriginal <= 0) {
        alert('Por favor, ingrese un monto válido');
        montoInput.focus();
        return;
    }
    
    if (!comisionPorcentajeSelect.value || isNaN(comisionPorcentaje) || comisionPorcentaje <= 0) {
        alert('Por favor, seleccione un porcentaje de comisión');
        comisionPorcentajeSelect.focus();
        return;
    }
    
    const { totalFinanciar } = calcularTotales();
    
    const amortizacionCapitalBase = totalFinanciar / plazoMeses;
    const tasaMensual = (tasaAnual / 100) / 12;
    let saldoInsoluto = totalFinanciar;
    
    const primerInteres = totalFinanciar * tasaMensual;
    const pagoFijoMensual = amortizacionCapitalBase + primerInteres;
    
    datosCredito = {
        totalFinanciar: totalFinanciar,
        plazoMeses: plazoMeses,
        tasaMensual: tasaMensual,
        amortizacionCapitalBase: amortizacionCapitalBase,
        pagoFijoMensual: pagoFijoMensual
    };
    
    tablaBody.innerHTML = '';
    
    for (let mes = 1; mes <= plazoMeses; mes++) {
        const interesOrdinario = saldoInsoluto * tasaMensual;
        const ivaInteres = interesOrdinario * IVA_VALOR;
        const pagoSinPrepago = amortizacionCapitalBase + interesOrdinario + ivaInteres;
        
        const fila = tablaBody.insertRow();
        fila.insertCell(0).textContent = mes;
        fila.insertCell(1).textContent = '$' + saldoInsoluto.toFixed(0);
        fila.insertCell(2).textContent = '$' + amortizacionCapitalBase.toFixed(0);
        fila.insertCell(3).textContent = '$' + interesOrdinario.toFixed(0);
        fila.insertCell(4).textContent = '$' + pagoFijoMensual.toFixed(0);
        fila.insertCell(5).textContent = '$' + ivaInteres.toFixed(0);
        fila.insertCell(6).textContent = '$' + pagoSinPrepago.toFixed(0);
        
        const celdaPrepago = fila.insertCell(7);
        const inputPrepago = document.createElement('input');
        inputPrepago.type = 'number';
        inputPrepago.step = '100';
        inputPrepago.value = '0';
        inputPrepago.placeholder = '0';
        inputPrepago.className = 'prepago-input';
        inputPrepago.id = 'prepago_' + (mes - 1);
        inputPrepago.addEventListener('input', function() {
            recalcularConPrepagos();
        });
        celdaPrepago.appendChild(inputPrepago);
        celdaPrepago.style.textAlign = 'center';
        
        saldoInsoluto = saldoInsoluto - amortizacionCapitalBase;
    }
    
    tablaContainer.style.display = 'block';
    fechaTablaSpan.textContent = 'Generado el: ' + fechaGeneracionInput.value;
    tablaContainer.scrollIntoView({ behavior: 'smooth' });
}

function limpiarTodo() {
    clienteInput.value = '';
    plazoSelect.value = '';
    tasaSelect.value = '';
    montoInput.value = '';
    comisionPorcentajeSelect.value = '';
    
    comisionCantidadInput.value = '';
    totalFinanciarInput.value = '';
    catInput.value = '';
    pagoPorMilInput.value = '';
    
    tablaContainer.style.display = 'none';
    tablaBody.innerHTML = '';
    
    datosCredito = {
        totalFinanciar: 0,
        plazoMeses: 0,
        tasaMensual: 0,
        amortizacionCapitalBase: 0,
        pagoFijoMensual: 0
    };
}

document.getElementById('btn-calcular').addEventListener('click', generarTabla);
document.getElementById('btn-limpiar').addEventListener('click', limpiarTodo);
montoInput.addEventListener('input', actualizarTodo);
comisionPorcentajeSelect.addEventListener('change', actualizarTodo);
plazoSelect.addEventListener('change', actualizarTodo);
tasaSelect.addEventListener('change', actualizarTodo);

document.addEventListener('DOMContentLoaded', function() {
    mostrarFecha();
});