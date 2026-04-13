// 1. guardad todo el local storage

let txtName = document.getElementById('txtNombre');
let txtPresident = document.getElementById('txtPresidente');

function onValidate() {

    let listUsers = getLocalStorageUsers();

    if (listUsers) {

        const userFound = searchUser(listUsers, txtName.value);

        /**
         * mostramos un alert en caso exista y 
         * no hacemos mas nada, simplement cortamos todo
         * el codigo de la función registrar usuaro 
         * "onValidate()"
         */
        if (userFound === txtName.value) {
            alert('ya te has registrado');
            return;
        }
    }

    /**
     * ahora que creamos y validamos que exista vamos a
     * registrar a la persona que le dió click
     */
    listUsers.push(txtName.value);

    saveLocalStorageUsers(listUsers);

    alert('Te has registrado correctamente')

}

function onVote() {

    console.log('vamos a votar', txtPresident.value);
}

function getLocalStorageUsers() {
    let listUsers = [];

    const bbddUsers = localStorage.getItem('list_users');

    /**
     * si no existe vamos a darle
     * un arreglo vacios
     */
    if (bbddUsers === null) {
        listUsers = [];
    }

    /**
     * en caso exista la base de datos vamos traerla
     * y buscar la persona que estamos registrando
     * para no registrar 2 veces
     */
    if (bbddUsers !== null) {
        listUsers = JSON.parse(bbddUsers);
    }

    return listUsers;
}

function saveLocalStorageUsers(value) {
    localStorage.setItem('list_users', JSON.stringify(value));
}

function searchUser(users, user) {
    const userFound = users.find(x => x === user);
    return userFound;
}
