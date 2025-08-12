export interface ISendCodeResponse {
  message: string;
  status_code: number;
  data: unknown;
}

export interface ISendCodeError {
  non_field_errors: string[]
}

export type TRole = "customer" | "carwash"

export interface ISendCodeQuery {
  phone_number: string;
  role: TRole;
  invited_by_code: string;
}

export interface IVerifyCodeResponse {
  message: string;
  success: boolean;
  data: {
    access: string;
    refresh: string;
    user: {
      id: number;
      phone_number: string;
      role: TRole;
    }
  }
}

export interface IVerifyCodeError {
  non_field_errors: string[]
}

export interface IVerifyCodeQuery {
  phone_number: string;
  code: string;
}

export interface IAddCarByCustomerResponse {
  message: string;
}
export interface IAddCarByCustomerQuery {
  car_type: string;
  car_model: string;
}

export interface IAddCarByCustomerError {
  non_field_errors: string[]
}

export interface IAccountsRefreshTokenResponse {
  msg: string;
}

export interface IAccountsRefreshTokenError {
  non_field_errors: string[]
}

export interface IAccountsRefreshTokenQuery {
  refresh: string;
}

export interface IGetProvincesError {
  non_field_errors: string[]
}

export type TGetProvincesResponse = { id: number, name: string }[];

export type TGetCitiesResponse = { id: number, name, string, province, number }[];

export interface IGetCitiesError {
  non_field_errors: string[]
}

export interface IGetCitiesQuery {
  id: number;
}

export type TGetAllCarsResponse = { id: number; created_at: number; car_type: string; car_model: string }[]

export interface IGetAllCarsError {
  non_field_errors: string;
}

export interface IRegisterCarwashResponse {
  message: string;
}

export interface IRegisterCarwashError {
  non_field_errors: string[];
}

export interface IRegisterCarwashQuery {
  name: string;
  phone_number: string;
  license_number: string;
  province: number;
  city: number;
  address: string;
}

export interface IGetSingleCarInfoResponse {
  message: string;
}

export interface IGetSingleCarInfoError {
  non_field_errors: string;
}
export interface IGetSingleCarInfoQuery {
  id: number;
}

export type TGetAllCarwash = {
  user: number;
  province: number;
  city: number;
  phone_number: string;
  name: string;
  license_number: string;
  id: number;
  address: string;
  average_rating: null | number;
}[];

export interface IGetAllCarwashError {
  non_field_errors: string[];
}

export interface IGetAllCarwashQuery {
  name?: string;
  services?: number;
  price_sort?: 0 | 1;
  // available time
  date?: number;
}

export interface ICarInfo {
  id: number;
  car_type: string;
  car_model: string;
  created_at: `${string}T${string}`
}

export interface IGetSingleCarwashInfoResponse {
  carwash: { name: string };
  customer_cars: ICarInfo[];
  services: {
    id: number;
    name: string;
    price: number;
  }[];
  available_timeslots: ItimeSlot[];
}

export interface ItimeSlot {
  id: number; start_time: string; end_time: string; is_reserved: boolean
}

export interface IGetSingleCarwashInfoError {
  non_field_errors: string[];
}

export interface ISetWorkingHoursResponse {
  message: string;
}

export interface ISetWorkingHoursError {
  non_field_errors: string[];
}

export type TSetWorkingHoursQuery = {
  start_datetime: `${string}T${string}`;
  end_datetime: `${string}T${string}`;
}[]

export type TSetServicesResponse = { id: number, name: string; price: number }[]

export interface ISetServicesError {
  non_field_errors: string[];
}

export type TSetServicesQuery = { name: string; price: number; }[]

export interface IReserveInfo {
  'carwash': { id: number, name: string };
  'serv': { id: number, price: number; name: string }[]
  'times': { id: number; startTime: string, date: string }[]
  'info': ICarInfo[]
  payment_method?: "wallet" | "in_place"; /// new
}

export interface IBookCarwashResponse {
  car: number;
  carwash: number;
  time_slot: number;
  tracking_code: string;
}

export interface IBookCarwashError {
  non_field_errors: string[];
}
export interface IBookCarwashQuery {
  car: number;
  carwash: number;
  time_slot: number;
  service_ids: number[];
  payment_method?: "wallet" | "in_place"; ///new
}

export interface IBooking {

  id: number;
  car: {
    id: 0;
    car_type: string;
    car_model: string;
    created_at: `${string}T${string}`;
  }
  carwash: {
    id: number;
    user: number;
    name: string;
    phone_number: string;
    license_number: string;
    province: number;
    city: number;
    address: string;
    average_rating: number;
  };
  time_slot: {
    id: 0,
    start_time: `${string}T${string}`;
    end_time: `${string}T${string}`
    is_reserved: boolean;
  }
  services: {
    id: number;
    name: string;
    price: number;
  }[]
  tracking_code: string;
  status: TBookingStatus;
  created_at: `${string}T${string}`;

  payment_method?: string; // <--- اضافه کن اینو

}

export type TBookingStatus = "reserved" | "cancelled" | "done";

export type TGetAllBookingsResponse = IBooking[]

export type TGetAllBookingsResponseGuest = IBookingGuest[]

export interface IGetAllBookingsError {
  non_field_errors: string[];
}

export type TGetCarwashInfoByCarwashResponse = ICarwashProfile;

interface ICarwashProfile {
  id: number
  user: number;
  name: string;
  phone_number: string;
  license_number: string;
  province: number;
  city: number;
  address: string;
  average_rating: number;
}

export interface IGetCarwashInfoByCarwashError {
  non_field_errors: string[];
}

export type TEditCarwashInfoByCarwashResponse = ICarwashProfile;

export interface IEditCarwashInfoByCarwashError {
  non_field_errors: string[];
}

export type TEditCarwashInfoByCarwashQuery = Partial<ICarwashProfile>;

export interface IGetProfileStatusResponse {
  role: TRole;
  step: "completed" | "waiting_for_role" | "waiting_for_car" | "waiting_for_profile_data" | "waiting_for_services" | "waiting_for_timeslots" | "waiting_for_register_profile";
  completed: boolean;
}

export interface IGetProfileStatusError {
  non_field_errors: string[];
}
/// new




export interface ICreateGuestBookingRequest {
  customer_name: string;
  customer_phone: string;
  car_model: string;
  time_slot: number;
  service_ids: number[];
}



export interface IService {
  id: number;
  name: string;
  price: number;
}

// new2
export interface registerProfile {
  first_name: string;
  last_name: string;
  national_code: string;
  national_card_image: string;
  phone_landline: string;
  home_address: string;
}


export interface IBookingGuest {

  id: number;
  customer_name: string;
  customer_phone: string;
  car: {
    id: 0;
    car_type: string;
    car_model: string;
    created_at: `${string}T${string}`;
  }
  carwash: {
    id: number;
    user: number;
    name: string;
    phone_number: string;
    license_number: string;
    province: number;
    city: number;
    address: string;
    average_rating: number;
  };
  time_slot: {
    id: 0,
    start_time: `${string}T${string}`;
    end_time: `${string}T${string}`
    is_reserved: boolean;
  }
  services: {
    id: number;
    name: string;
    price: number;
  }[]
  tracking_code: string;
  status: TBookingStatus;
  created_at: `${string}T${string}`;
}

export interface IWalletTransaction {
  id: number;
  amount: number;
  transaction_type: string;
  description: string;
  created_at: string;
}

export interface IWallet {
  id: number;
  balance: number;
  transactions: IWalletTransaction[];
}

export interface referral_code {
  referral_code: string;
}