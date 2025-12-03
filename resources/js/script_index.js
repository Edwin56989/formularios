// Lista de países para el select dinámico
const paises = [
    "Argentina", "Bolivia", "Brasil", "Chile", "Colombia", 
    "Costa Rica", "Cuba", "Ecuador", "El Salvador", "España",
    "Guatemala", "Honduras", "México", "Nicaragua", "Panamá",
    "Paraguay", "Perú", "Puerto Rico", "República Dominicana", 
    "Uruguay", "Venezuela", "Estados Unidos", "Canadá", "Otro"
];

// Cargar países en el select cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    const selectPais = document.getElementById('pais');
    
    paises.forEach(pais => {
        const option = document.createElement('option');
        option.value = pais.toLowerCase().replace(/\s+/g, '-');
        option.textContent = pais;
        selectPais.appendChild(option);
    });
    
    // Configurar evento de envío del formulario
    const formulario = document.getElementById('registroForm');
    formulario.addEventListener('submit', validarFormulario);
    
    // Configurar eventos de validación en tiempo real
    const campos = formulario.querySelectorAll('input, select, textarea');
    campos.forEach(campo => {
        campo.addEventListener('blur', validarCampo);
        campo.addEventListener('input', limpiarError);
    });
    
    // Evento para mostrar información del archivo
    const fileInput = document.getElementById('identificacion');
    fileInput.addEventListener('change', function() {
        const fileInfo = document.getElementById('fileInfo');
        if (this.files.length > 0) {
            const file = this.files[0];
            fileInfo.textContent = `Archivo seleccionado: ${file.name} (${(file.size / 1024 / 1024).toFixed(2)} MB)`;
        } else {
            fileInfo.textContent = 'No se ha seleccionado ningún archivo';
        }
    });
    
    // Evento para contar caracteres en el textarea
    const comentarios = document.getElementById('comentarios');
    const charCount = document.getElementById('charCount');
    comentarios.addEventListener('input', function() {
        charCount.textContent = this.value.length;
    });
    
    // Eventos para los radio buttons y checkboxes
    const radios = document.querySelectorAll('input[type="radio"]');
    radios.forEach(radio => {
        radio.addEventListener('change', function() {
            limpiarError({target: document.querySelector('input[name="tipoEntrada"]')});
        });
    });
    
    const checkboxes = document.querySelectorAll('input[type="checkbox"]');
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            limpiarError({target: document.querySelector('input[name="talleres"]')});
        });
    });
});

// Función para validar el formulario completo
function validarFormulario(evento) {
    evento.preventDefault();
    
    const formulario = evento.target;
    let esValido = true;
    
    // Validar cada campo
    const campos = formulario.querySelectorAll('input, select, textarea');
    campos.forEach(campo => {
        if (!validarCampo({ target: campo })) {
            esValido = false;
        }
    });
    
    // Validación adicional para talleres (al menos uno seleccionado)
    const talleresSeleccionados = document.querySelectorAll('input[name="talleres"]:checked');
    if (talleresSeleccionados.length === 0) {
        mostrarError(document.querySelector('input[name="talleres"]'), 'Debe seleccionar al menos un taller.');
        esValido = false;
    }
    
    if (esValido) {
        // Mostrar mensaje de éxito
        const successMessage = document.getElementById('successMessage');
        successMessage.style.display = 'block';
        
        // Ocultar formulario
        formulario.style.display = 'none';
        
        // Opcional: Aquí podrías enviar los datos a un servidor
        console.log('Datos del formulario:');
        console.log('Nombre:', document.getElementById('nombre').value);
        console.log('Email:', document.getElementById('email').value);
        console.log('Teléfono:', document.getElementById('telefono').value);
        console.log('Fecha de nacimiento:', document.getElementById('fechaNacimiento').value);
        console.log('País:', document.getElementById('pais').value);
        console.log('Tipo de entrada:', document.querySelector('input[name="tipoEntrada"]:checked').value);
        
        const talleres = [];
        document.querySelectorAll('input[name="talleres"]:checked').forEach(cb => {
            talleres.push(cb.value);
        });
        console.log('Talleres:', talleres);
        console.log('Archivo:', document.getElementById('identificacion').files[0].name);
        console.log('Comentarios:', document.getElementById('comentarios').value);
    } else {
        // Enfocar el primer campo con error
        const primerError = document.querySelector('.field-error, .group-error');
        if (primerError) {
            const input = primerError.querySelector('input') || primerError;
            input.focus();
        }
    }
}

// Función para validar un campo individual
function validarCampo(evento) {
    const campo = evento.target;
    const valor = campo.value.trim();
    const nombreCampo = campo.name;
    let esValido = true;
    let mensajeError = '';
    
    // Limpiar error previo
    limpiarError(campo);
    
    // Validaciones específicas por tipo de campo
    switch(nombreCampo) {
        case 'nombre':
            if (campo.required && valor === '') {
                mensajeError = 'El nombre es obligatorio.';
                esValido = false;
            } else if (valor.length < 2) {
                mensajeError = 'El nombre debe tener al menos 2 caracteres.';
                esValido = false;
            }
            break;
            
        case 'email':
            if (campo.required && valor === '') {
                mensajeError = 'El email es obligatorio.';
                esValido = false;
            } else if (valor !== '' && !validarEmail(valor)) {
                mensajeError = 'Por favor, introduce un email válido.';
                esValido = false;
            }
            break;
            
        case 'telefono':
            if (valor !== '' && !validarTelefono(valor)) {
                mensajeError = 'El teléfono debe tener exactamente 10 dígitos.';
                esValido = false;
            }
            break;
            
        case 'tipoEntrada':
            const seleccionado = document.querySelector('input[name="tipoEntrada"]:checked');
            if (campo.required && !seleccionado) {
                mensajeError = 'Debes seleccionar un tipo de entrada.';
                esValido = false;
            }
            break;
            
        case 'identificacion':
            if (campo.required && campo.files.length === 0) {
                mensajeError = 'Debes subir un archivo de identificación.';
                esValido = false;
            } else if (campo.files.length > 0 && !validarArchivo(campo.files[0])) {
                mensajeError = 'El archivo debe ser PDF, JPG, JPEG o PNG y no superar los 5MB.';
                esValido = false;
            }
            break;
    }
    
    // Mostrar mensaje de error si es necesario
    if (!esValido) {
        mostrarError(campo, mensajeError);
    }
    
    return esValido;
}

// Función para validar email
function validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

// Función para validar teléfono (10 dígitos)
function validarTelefono(telefono) {
    const regex = /^\d{10}$/;
    return regex.test(telefono.replace(/\D/g, ''));
}

// Función para validar archivo
function validarArchivo(archivo) {
    const tiposPermitidos = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
    const tamanoMaximo = 5 * 1024 * 1024; // 5MB
    
    return tiposPermitidos.includes(archivo.type) && archivo.size <= tamanoMaximo;
}

// Función para mostrar mensaje de error
function mostrarError(campo, mensaje) {
    // Para radios y checkboxes, usar el contenedor del grupo
    let elementoError;
    let elementoPadre;
    
    if (campo.type === 'radio') {
        elementoError = document.getElementById('tipoEntradaError');
        elementoPadre = document.getElementById('tipoEntradaGroup');
        elementoPadre.classList.add('group-error');
    } else if (campo.type === 'checkbox') {
        elementoError = document.getElementById('talleresError');
        elementoPadre = campo.closest('.form-group');
        elementoPadre.classList.add('group-error');
    } else {
        elementoError = document.getElementById(campo.id + 'Error');
        campo.classList.add('field-error');
    }
    
    if (elementoError) {
        elementoError.textContent = mensaje;
    }
}

// Función para limpiar mensaje de error
function limpiarError(evento) {
    const campo = evento.target || evento;
    let elementoError;
    let elementoPadre;
    
    if (campo.type === 'radio') {
        elementoError = document.getElementById('tipoEntradaError');
        elementoPadre = document.getElementById('tipoEntradaGroup');
        if (elementoPadre) elementoPadre.classList.remove('group-error');
    } else if (campo.type === 'checkbox') {
        elementoError = document.getElementById('talleresError');
        elementoPadre = campo.closest('.form-group');
        if (elementoPadre) elementoPadre.classList.remove('group-error');
    } else {
        elementoError = document.getElementById(campo.id + 'Error');
        campo.classList.remove('field-error');
    }
    
    if (elementoError) {
        elementoError.textContent = '';
    }
}