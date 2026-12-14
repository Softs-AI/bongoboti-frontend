import Cookies from "js-cookie";

export const readCookie = () => {
  const cookieValue = Cookies.get("GMK");
  return cookieValue || false;
};
