//login of email and password 
console.log('Js conect');
//check console

//valid
function validate() {

  const email = document.getElementById('email').value;
  const password = document.getElementById('password').value;

  if (!email.includes('@')) {
    alert('Invalide email');
    return;
  }

  if (password.length < 6) {
    alert('The passowrd most be at least 6 characters long');
    return;
  }



  //Simulation of the username
  const users = getUser();
  // users search
  const userFound = users.find(u => u.email === email);

  if (!userFound) {
    alert('User noy found');
    return;
  }

  // validade users
  if (userFound.password !== password) {
    alert('Incorrect password');
    return;
  }

localStorage.setItem('currentUser', JSON.stringify(userFound));

  //login 
alert('Login:)');
window.location.href= "../pages/homepage.html";

}

function getUser() {
  const data = localStorage.getItem('users');
  if (data === null) {
    return [];
  }
  return JSON.parse(data);

}