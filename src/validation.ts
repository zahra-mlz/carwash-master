import { isNumber } from "./utils";

export const isPhoneValid = (phone: string): boolean => {
  return phone.length === 11 && /^09\d{9}$/.test(phone);
}

export const isVerificationCodeValid = (code: string) => {
  return code.length === 6;
}

export const isCityValid = (cityId: string) => {
  return cityId.length > 0 && isNumber(cityId);
}

export const isProvinceValid = (provinceId: string) => {
  return provinceId.length > 0 && isNumber(provinceId);
}
