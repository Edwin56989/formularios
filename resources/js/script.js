

    (function () {
            const form = document.getElementById('formulario');
    const pwd = document.getElementById('password');
    const error = document.getElementById('error');

    function check() {
                if (!/\d/.test(pwd.value)) {
                    const msg = 'La contraseña debe incluir al menos un número';
    pwd.setCustomValidity(msg);
    error.textContent = msg;
    return false;
                }
                if (pwd.value.length > 0 && pwd.value.length < 8) {
                    const msg = 'La contraseña debe tener al menos 8 caracteres';
    pwd.setCustomValidity(msg);
    error.textContent = msg;
    return false;
                }
    pwd.setCustomValidity('');
    error.textContent = '';
    return true;
            }

    pwd.addEventListener('input', check);

    form.addEventListener('submit', function (e) {
                if (!check()) {
                     e.preventDefault();
                     pwd.focus();
                } else {
        // aquí podrías enviar con fetch o permitir envío normal
        // e.preventDefault(); // descomenta para evitar envío real en pruebas
        // alert('Envío simulado');
    }
            });
        })();
