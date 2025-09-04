export const truncateAddress = (address: string|undefined) => {
    if (!address) return "";
    const match = address.match(
      /^(0x[a-zA-Z0-9]{3})[a-zA-Z0-9]+([a-zA-Z0-9]{4})$/
    );
    if (!match) return address;
    return `${match[1]}…${match[2]}`;
  };

export const AJIRA_PAY_TOKEN_CONTRACT_ADDRESS = "0x7324A70d1A70Cf0E9dAb2ea8335Ced1EC100bcF3"
export const AJP_PRESALE_LINEA_CONTRACT_ADDRESS = "0x11819dEf2E9826a0da3BE2e9563a0F997F8a2419"