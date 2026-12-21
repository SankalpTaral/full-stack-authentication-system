
let navigation;
export const setNavigate = (navigate) => {
  navigation = navigate;
};

export const redirectToLogin = () => {
  if (navigation) {
    navigation("/login");
  }
};
