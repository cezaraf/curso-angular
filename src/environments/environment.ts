export const environment : {
  apiUrlBase: string,
  environmentName: string,
  keycloak: {
    url: string,
    realm: string,
    clientId: string
  }
} = {
  environmentName: "example",
  apiUrlBase: "/api",
  keycloak: {
    url: "http(s)://keycloak.host",
    realm: "realm-name",
    clientId: "client-id-name"
  }
};
