let resultChart = null;
let currentChartType = 'bar';
let calculoData = {};

document.addEventListener('DOMContentLoaded', function() {
    inicializarMenu();
    inicializarEventListeners();
    configurarValoresPorDefecto();
});

function inicializarMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const mainNav = document.getElementById('mainNav');
    const overlay = document.getElementById('overlay');
    
    if (menuToggle && mainNav && overlay) {
        menuToggle.addEventListener('click', function() {
            mainNav.classList.toggle('active');
            overlay.classList.toggle('active');
            menuToggle.classList.toggle('active');
        });
        
        overlay.addEventListener('click', function() {
            mainNav.classList.remove('active');
            overlay.classList.remove('active');
            menuToggle.classList.remove('active');
        });
        
        const navLinks = document.querySelectorAll('nav a');
        navLinks.forEach(link => {
            link.addEventListener('click', function() {
                if (window.innerWidth <= 768) {
                    mainNav.classList.remove('active');
                    overlay.classList.remove('active');
                    menuToggle.classList.remove('active');
                }
            });
        });
    }
}

function inicializarEventListeners() {
    document.getElementById('btnCalcular').addEventListener('click', calcularArea);
    document.getElementById('btnReiniciar').addEventListener('click', reiniciar);
    
    document.querySelectorAll('.btn-chart').forEach(btn => {
        btn.addEventListener('click', function() {
            cambiarTipoGrafica(this.dataset.type);
        });
    });
    
    document.getElementById('btnDescargar').addEventListener('click', descargarGrafica);
    
    document.querySelectorAll('.btn-share').forEach(btn => {
        if (btn.id !== 'btnCopiar') {
            btn.addEventListener('click', function() {
                compartirResultados(this.dataset.platform);
            });
        }
    });
    
    document.getElementById('btnCopiar').addEventListener('click', copiarEnlace);
}

function configurarValoresPorDefecto() {
    const precipitacionInput = document.getElementById('precipitacion');
    precipitacionInput.placeholder = 'mm/año (Zinacantepec: ~800 mm)';
    
    precipitacionInput.addEventListener('click', function() {
        if (!this.value) {
            this.value = '800';
        }
    });
}

function calcularArea() {
    const areaCaptacion = parseFloat(document.getElementById('areaCaptacion').value);
    const precipitacion = parseFloat(document.getElementById('precipitacion').value);
    const material = document.getElementById('material').value;
    const consumo = document.getElementById('consumo').value ? parseFloat(document.getElementById('consumo').value) : 0;
    
    if (!areaCaptacion || !precipitacion || !material) {
        mostrarMensaje('Por favor, complete todos los campos obligatorios', 'error');
        return false;
    }
    
    if (areaCaptacion <= 0 || precipitacion <= 0) {
        mostrarMensaje('Los valores deben ser mayores a cero', 'error');
        return false;
    }
    
    const eficiencia = parseFloat(material);
    
    const aguaCaptableAnual = (areaCaptacion * precipitacion * eficiencia) / 1000;
    const aguaCaptableMensual = aguaCaptableAnual / 12;
    
    const costoPorMetroCubico = 15;
    const potencialAhorro = aguaCaptableAnual * costoPorMetroCubico;
    
    let porcentajeAhorro = 0;
    if (consumo > 0) {
        const consumoAnual = consumo * 12;
        porcentajeAhorro = (aguaCaptableAnual / consumoAnual) * 100;
    }
    
    calculoData = {
        areaCaptacion: areaCaptacion,
        precipitacion: precipitacion,
        eficiencia: eficiencia * 100,
        aguaCaptableAnual: Math.round(aguaCaptableAnual * 100) / 100,
        aguaCaptableMensual: Math.round(aguaCaptableMensual * 100) / 100,
        potencialAhorro: Math.round(potencialAhorro * 100) / 100,
        porcentajeAhorro: Math.round(porcentajeAhorro * 100) / 100,
        consumo: consumo
    };
    
    mostrarResultados();
    
    setTimeout(() => {
        inicializarGrafica();
    }, 300);
    
    return false;
}

function mostrarResultados() {
    const resultadoDiv = document.getElementById('resultado');
    
    let contenidoHTML = `
        <h2 class="result-title">Resultados de Captación</h2>
        <div class="result-grid">
            <div class="result-item">
                <div class="result-label">Agua Captable Anual</div>
                <div class="result-value">${calculoData.aguaCaptableAnual} m³</div>
            </div>
            <div class="result-item">
                <div class="result-label">Agua Captable Mensual</div>
                <div class="result-value">${calculoData.aguaCaptableMensual} m³</div>
            </div>
            <div class="result-item">
                <div class="result-label">Potencial Ahorro Anual</div>
                <div class="result-value">$${calculoData.potencialAhorro}</div>
            </div>
    `;
    
    if (calculoData.consumo > 0) {
        contenidoHTML += `
            <div class="result-item">
                <div class="result-label">Porcentaje de Ahorro</div>
                <div class="result-value">${calculoData.porcentajeAhorro}%</div>
            </div>
        `;
    }
    
    contenidoHTML += `
        </div>
        <div class="tip">
            <h3>💡 Recomendación</h3>
            <p>Con ${calculoData.aguaCaptableAnual} m³ de agua anuales puedes satisfacer necesidades como riego de jardines, limpieza de exteriores y uso en sanitarios. ¡Es un excelente comienzo para tu autonomía hídrica!</p>
        </div>
    `;
    
    resultadoDiv.innerHTML = contenidoHTML;
    resultadoDiv.classList.add('active');
    
    document.getElementById('graficaSection').classList.add('active');
    document.getElementById('shareSection').classList.add('active');
}

function inicializarGrafica() {
    const ctx = document.getElementById('resultChart').getContext('2d');
    
    if (resultChart) {
        resultChart.destroy();
    }
    
    const config = {
        type: currentChartType,
        data: obtenerDatosGrafica(),
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        font: {
                            size: 14,
                            family: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
                        },
                        color: '#333'
                    }
                },
                title: {
                    display: true,
                    text: 'Resumen de Captación de Agua',
                    font: {
                        size: 16,
                        weight: 'bold',
                        family: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif"
                    },
                    color: '#1a5f7a'
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleFont: {
                        size: 14
                    },
                    bodyFont: {
                        size: 13
                    },
                    padding: 12,
                    cornerRadius: 8,
                    callbacks: {
                        label: function(context) {
                            return `${context.label}: ${context.parsed} m³`;
                        }
                    }
                }
            },
            animation: {
                duration: 1000,
                easing: 'easeOutQuart'
            }
        }
    };
    
    if (currentChartType === 'bar') {
        config.options.scales = {
            y: {
                beginAtZero: true,
                ticks: {
                    font: {
                        size: 12
                    },
                    callback: function(value) {
                        return value + ' m³';
                    }
                },
                grid: {
                    color: 'rgba(0, 0, 0, 0.1)'
                }
            },
            x: {
                ticks: {
                    font: {
                        size: 12
                    }
                },
                grid: {
                    display: false
                }
            }
        };
    }
    
    resultChart = new Chart(ctx, config);
}

function obtenerDatosGrafica() {
    const labels = ['Agua Captable Anual', 'Agua Captable Mensual'];
    const datos = [calculoData.aguaCaptableAnual, calculoData.aguaCaptableMensual];
    const colores = ['rgba(26, 95, 122, 0.8)', 'rgba(21, 152, 149, 0.8)'];
    const bordes = ['rgba(26, 95, 122, 1)', 'rgba(21, 152, 149, 1)'];
    
    if (calculoData.potencialAhorro > 0) {
        labels.push('Potencial Ahorro ($)');
        datos.push(calculoData.potencialAhorro);
        colores.push('rgba(87, 197, 182, 0.8)');
        bordes.push('rgba(87, 197, 182, 1)');
    }
    
    if (calculoData.porcentajeAhorro > 0) {
        labels.push('Porcentaje Ahorro (%)');
        datos.push(calculoData.porcentajeAhorro);
        colores.push('rgba(44, 62, 80, 0.8)');
        bordes.push('rgba(44, 62, 80, 1)');
    }
    
    return {
        labels: labels,
        datasets: [{
            label: 'Resultados',
            data: datos,
            backgroundColor: colores,
            borderColor: bordes,
            borderWidth: 2,
            borderRadius: currentChartType === 'bar' ? 8 : 0,
            borderSkipped: false,
        }]
    };
}

function cambiarTipoGrafica(tipo) {
    currentChartType = tipo;
    
    document.querySelectorAll('.btn-chart').forEach(btn => {
        btn.classList.remove('active');
    });
    
    event.target.classList.add('active');
    
    inicializarGrafica();
}

function descargarGrafica() {
    if (resultChart) {
        const link = document.createElement('a');
        link.download = 'captacion-agua-resultados.png';
        link.href = document.getElementById('resultChart').toDataURL('image/png');
        link.click();
        
        mostrarMensaje('¡Gráfica descargada correctamente!', 'success');
    }
}

function compartirResultados(plataforma) {
    const texto = `¡Mira mis resultados de captación de agua! 🌧️💧\n\n` +
                 `• Agua captable anual: ${calculoData.aguaCaptableAnual} m³\n` +
                 `• Ahorro potencial: $${calculoData.potencialAhorro}\n` +
                 `• Porcentaje de ahorro: ${calculoData.porcentajeAhorro}%\n\n` +
                 `Calculado con la herramienta de Captación de Agua Zinacantepec`;
    
    let url = '';
    
    switch(plataforma) {
        case 'whatsapp':
            url = `https://wa.me/?text=${encodeURIComponent(texto)}`;
            break;
        case 'facebook':
            url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}&quote=${encodeURIComponent(texto)}`;
            break;
    }
    
    if (url) {
        window.open(url, '_blank', 'width=600,height=400');
    }
}

function copiarEnlace() {
    const texto = `Mis resultados de captación de agua:\n\n` +
                 `• Área de captación: ${calculoData.areaCaptacion} m²\n` +
                 `• Precipitación: ${calculoData.precipitacion} mm/año\n` +
                 `• Eficiencia: ${calculoData.eficiencia}%\n` +
                 `• Agua captable anual: ${calculoData.aguaCaptableAnual} m³\n` +
                 `• Ahorro potencial: $${calculoData.potencialAhorro}\n\n` +
                 `Calculado con: ${window.location.href}`;
    
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(texto).then(() => {
            mostrarMensaje('¡Resultados copiados al portapapeles!', 'success');
        }).catch(() => {
            copiarFallback(texto);
        });
    } else {
        copiarFallback(texto);
    }
}

function copiarFallback(texto) {
    const textArea = document.createElement('textarea');
    textArea.value = texto;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
        document.execCommand('copy');
        mostrarMensaje('¡Resultados copiados al portapapeles!', 'success');
    } catch (err) {
        mostrarMensaje('Error al copiar al portapapeles', 'error');
    }
    
    document.body.removeChild(textArea);
}

function reiniciar() {
    document.getElementById('formAreaCaptacion').reset();
    
    document.getElementById('resultado').classList.remove('active');
    document.getElementById('graficaSection').classList.remove('active');
    document.getElementById('shareSection').classList.remove('active');
    
    if (resultChart) {
        resultChart.destroy();
        resultChart = null;
    }

    calculoData = {};
    
    mostrarMensaje('Calculadora reiniciada', 'info');
}

function mostrarMensaje(mensaje, tipo = 'info') {
    document.querySelectorAll('.mensaje-alerta').forEach(msg => msg.remove());
    
    const mensajeDiv = document.createElement('div');
    mensajeDiv.className = 'mensaje-alerta';
    
    let backgroundColor = '#2196F3'; 
    if (tipo === 'success') backgroundColor = '#4CAF50'; 
    if (tipo === 'error') backgroundColor = '#f44336'; 
    
    mensajeDiv.style.backgroundColor = backgroundColor;
    mensajeDiv.innerHTML = `
        <span>${mensaje}</span>
        <button onclick="this.parentElement.remove()">&times;</button>
    `;
    
    document.body.appendChild(mensajeDiv);
    
    setTimeout(() => {
        if (mensajeDiv.parentElement) {
            mensajeDiv.remove();
        }
    }, 5000);
}