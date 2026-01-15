// Simple auth utility
export function setToken(token) {
  localStorage.setItem('jwt', token);
}
export function getToken() {
  return localStorage.getItem('jwt');
}
export function clearToken() {
  localStorage.removeItem('jwt');
}
