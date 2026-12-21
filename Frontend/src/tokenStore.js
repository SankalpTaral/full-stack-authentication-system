
let accessToken = null;

let refreshToken = null;


export const setTokens = (access , refresh) =>{
    accessToken = access,
    refreshToken = refresh
}

export const getAccessToken = () => accessToken;
export const getRefreshToken = () => refreshToken;

export const setNewAccessToken = (newAccessToken) =>{
    accessToken = newAccessToken;
}

export const clearTokens = () =>{
    accessToken = null;
    refreshToken = null;
}