function getUser() {
  const data = localStorage.getItem('users');
  if (!data) return [];
  return JSON.parse(data);
}

function recover() {
  const email = document.getElementById("email").value;

  // Validade format basic
  if (!email.includes('@')) {
    alert("Enter a valid email");
    return;
  }

  // search user
  const users = getUser();
  const userFound = users.find(u => u.email === email);

  if (!userFound) {
    alert("This email is not registered");
    return;
  }

  // Prototipo: solo mostrar mensaje
  alert("We sent a code to your email");
}