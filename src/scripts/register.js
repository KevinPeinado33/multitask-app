
console.log('test');

function register() {

  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  //regex
  const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;


  //valid email
  if (!regexEmail.test(email)) {
    alert('invalide email');
    return;
  }

  if (password.length < 6) {
    alert(' The password must be at least 6 characters long, including text and numbers');
    return;
  }

  // arrangements
  let users = getUser();
  //validar si existen
  const userExist = users.find(u => u.email === email);

  if (userExist) {
    alert('user registered');
    return;
  }

  //objet
  const newUser = {
    email: email,
    password: password,
  };

  //array 
  users.push(newUser);

  //save again
  localStorage.setItem('users', JSON.stringify(users));

  alert('all good:p');
  window.location.href = 'login.html';

}

function getUser() {
  const data = localStorage.getItem('users');
  if (data === null) {
    return [];
  }
  return JSON.parse(data);
}
