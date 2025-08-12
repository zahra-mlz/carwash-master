import { ACCESS_TOKEN, REFRESH_TOKEN, ROLE } from './constants';
import cookies from 'js-cookie';
import type { IAddCarByCustomerError, IAddCarByCustomerQuery, IAddCarByCustomerResponse, IGetAllCarsError, TGetAllCarsResponse, IGetCitiesError, IGetCitiesQuery, TGetCitiesResponse, IGetProvincesError, IGetSingleCarInfoError, IGetSingleCarInfoQuery, IGetSingleCarInfoResponse, IRegisterCarwashError, IRegisterCarwashResponse, ISendCodeError, ISendCodeQuery, ISendCodeResponse, IVerifyCodeError, IVerifyCodeQuery, IVerifyCodeResponse, TGetProvincesResponse, TRole, TGetAllCarwash, IGetAllCarwashError, IGetAllCarwashQuery, IGetSingleCarwashInfoResponse, IGetSingleCarwashInfoError, ISetWorkingHoursResponse, ISetWorkingHoursError, TSetServicesResponse, ISetServicesError, TSetServicesQuery, TSetWorkingHoursQuery, IBookCarwashResponse, IBookCarwashQuery, IBookCarwashError, TGetAllBookingsResponse, IGetAllBookingsError, TGetCarwashInfoByCarwashResponse, IGetCarwashInfoByCarwashError, TEditCarwashInfoByCarwashResponse, IEditCarwashInfoByCarwashError, TEditCarwashInfoByCarwashQuery, IGetProfileStatusResponse, IGetProfileStatusError, ICreateGuestBookingRequest , IService , ItimeSlot,TGetAllBookingsResponseGuest,IWallet,referral_code} from './types';
import topbar from 'topbar';

topbar.config({
  barThickness: 5,
  barColors: {
    '0': 'rgb(37, 99, 235, .3)',
    '.3': 'rgb(37, 99, 235, .7)',
    '1.0': 'rgb(37, 99, 235, 1)',
  },
  shadowBlur: 5,
  shadowColor: 'rgba(0, 0, 0, .5)',
})

export const superFetch = async <T, U = unknown>(
  url: string,
  options: Omit<RequestInit, 'body'> & { body?: U },
  retry: boolean = true
): Promise<{ isOk: boolean, status: number, data?: T, error?: Error }> => {
  topbar.show();
  const accessToken = cookies.get(ACCESS_TOKEN);
  const { body, method, ...rest } = options;

  const headers: Record<string, string> = {
    ...(rest.headers as Record<string, string> || {}),
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {})
  };

  let finalBody: BodyInit | undefined;

  if (body instanceof FormData) {
    // هیچ header اضافی نزن، مرورگر خودش Content-Type رو درست تنظیم می‌کنه
    finalBody = body;
  } else if (body !== undefined) {
    headers['content-type'] = 'application/json';
    finalBody = JSON.stringify(body);
  }

  try {
    const response = await fetch(`${import.meta.env.VITE_PUBLIC_API_URL}${url}`, {
      method: method || 'GET',
      headers,
      body: finalBody,
      ...rest
    });

    const contentType = response.headers.get('Content-Type');
    const isJson = contentType?.includes('application/json');
    const data = isJson ? await response.json() : await response.text();

    if (response.status === 401 && retry) {
      const refreshOk = await tryRefreshToken();
      if (refreshOk) {
        return superFetch<T, U>(url, options, false);
      } else {
        cookies.remove(ACCESS_TOKEN);
        cookies.remove(REFRESH_TOKEN);
        const role = cookies.get(ROLE);
        if (role) {
          window.location.pathname = role === 'carwash' ? '/user/login' : '/carwash/login';
        }
        cookies.remove(ROLE);
        return { isOk: false, status: 401, error: new Error('Unauthorized') };
      }
    }

    return { isOk: response.ok, status: response.status, data: data as T };
  } catch (err: unknown) {
    return { isOk: false, status: 500, error: err as Error };
  } finally {
    topbar.hide();
  }
};


export const accountsSendCode = async (phone: string, role: TRole,code:string) => {
  const data = await superFetch<ISendCodeResponse | ISendCodeError, ISendCodeQuery>('accounts/send-code/', {
    method: 'POST',
    body: {
      phone_number: phone,
      role: role,
      invited_by_code:code,
    }
  })
  return data;
}

export const accountsVerifyCode = async (phone: string, code: string) => {
  const data = await superFetch<IVerifyCodeResponse | IVerifyCodeError, IVerifyCodeQuery>('accounts/verify-code/', {
    method: 'POST',
    body: {
      phone_number: phone,
      code: code,
    }
  })
  return data;
}

export const addCarByCustomer = async (carModel: string, carType: string) => {
  const data = await superFetch<IAddCarByCustomerResponse | IAddCarByCustomerError, IAddCarByCustomerQuery>('car/cars/', {
    method: 'POST',
    body: {
      car_model: carModel,
      car_type: carType,
    }
  })
  return data;
}

const tryRefreshToken = async (): Promise<boolean> => {
  const refreshToken = cookies.get(REFRESH_TOKEN);
  if (!refreshToken || refreshToken.length === 0) return false;

  try {
    const response = await fetch(`${import.meta.env.VITE_PUBLIC_API_URL}accounts/token/refresh/`, {
      method: 'POST',
      body: JSON.stringify({ refresh: refreshToken }),
    });

    if (!response.ok) return false;

    const data = await response.json();
    cookies.set(ACCESS_TOKEN, data.access)
    return true;
  } catch (err: unknown) {
    console.log('err', err)
    return false;
  }
}

export const getProvinces = async () => {
  const data = await superFetch<TGetProvincesResponse | IGetProvincesError, unknown>('carwash/provinces/', {
    method: 'GET',
  })
  return data;
}

export const getCities = async (provinceId: number) => {
  const data = await superFetch<TGetCitiesResponse | IGetCitiesError, IGetCitiesQuery>(`carwash/cities?province_id=${provinceId}`, {
    method: 'GET',
  })
  return data;
}

export const getAllCars = async () => {
  const data = await superFetch<TGetAllCarsResponse | IGetAllCarsError, unknown>('car/cars/', {
    method: 'GET',
    // body: {
    //   car_model: carModel,
    //   car_type: carType,
    // }
  })
  return data;
}

export const registerCarwash = async ({ formData }: { formData: FormData }) => {
  const data = await superFetch<IRegisterCarwashResponse | IRegisterCarwashError, FormData>('carwash/create/', {
    method: 'POST',
    body: formData,
  });
  return data;
};


export const getSingleCarInfo = async (carId: number) => {
  const data = await superFetch<IGetSingleCarInfoResponse | IGetSingleCarInfoError, IGetSingleCarInfoQuery>(`car/cars?car_id=${carId}`, {
    method: 'GET',
  })
  return data;
}

export const getAllCarwash = async ({ price_sort, name, date, services }: IGetAllCarwashQuery) => {
  const hasQueryParams = name || date || price_sort !== undefined || services;
  const nameQueryParam = name !== undefined && name.length > 0 ? "name=" + name : "";
  const priceSortQuery = price_sort !== undefined ? "price_sort=" + price_sort : "";
  const data = await superFetch<TGetAllCarwash | IGetAllCarwashError, IGetAllCarwashQuery>(`car/carwashes/search${hasQueryParams ? "?" : ""}${nameQueryParam}${(nameQueryParam.length > 0 ? "&" : "") + priceSortQuery}`, {
    method: 'GET',
    // headers: {
    //   ...(accessToken !== undefined && {
    //     authorization: `Bearer ${accessToken}`,
    //   }),
    // },
  })
  return data;
}

export const getSingleCarwashInfo = async (carwashId: number) => {
  const data = await superFetch<IGetSingleCarwashInfoResponse | IGetSingleCarwashInfoError, unknown>(`car/carwashes/${carwashId}/details`, {
    method: 'GET',
  })
  return data;
}

export const setWorkingHours = async ({ data: times }: {
  data: TSetWorkingHoursQuery
}) => {
  const data = await superFetch<ISetWorkingHoursResponse | ISetWorkingHoursError, TSetWorkingHoursQuery>(`carwash/working-sessions/create/`, {
    method: 'POST',
    body: times
  })
  return data;
}

export const setServices = async ({ data: services }: { data: TSetServicesQuery }) => {
  const data = await superFetch<TSetServicesResponse | ISetServicesError, TSetServicesQuery>(`carwash/carwash/services/`, {
    method: 'POST',
    body: services
  })
  return data;
}

export const bookCarwash = async ({ data: bookInfo }: { data: IBookCarwashQuery }) => {
  const data = await superFetch<IBookCarwashResponse | IBookCarwashError, IBookCarwashQuery>(`booking/book/`, {
    method: 'POST',
    body: bookInfo
  })
  return data;
}

export const getAllBookings = async () => {
  const data = await superFetch<TGetAllBookingsResponse | IGetAllBookingsError, unknown>(`carwash/bookings/`, {
    method: 'GET',
  })
  return data;
}

export const getCarwashInfoByCarwash = async () => {
  const data = await superFetch<TGetCarwashInfoByCarwashResponse | IGetCarwashInfoByCarwashError, unknown>(`carwash/profile`, {
    method: 'GET',
  })
  return data;
}

export const editCarwashInfoByCarwash = async (carwashInfo: TEditCarwashInfoByCarwashQuery) => {
  const data = await superFetch<TEditCarwashInfoByCarwashResponse | IEditCarwashInfoByCarwashError, TEditCarwashInfoByCarwashQuery>(`carwash/profile/`, {
    method: 'PUT',
    // headers: {
    //   "content-type": "application/json",
    // },
    body: carwashInfo
  })
  return data;
}

export const getProfileStatus = async () => {
  const data = await superFetch<IGetProfileStatusResponse | IGetProfileStatusError, unknown>(`status/profile-status/`, {
    method: 'GET',
    // headers: {
    // "content-type": "application/json",
    // },
  })
  return data;
}

/// new 
// api.ts

export const createGuestBooking = async ({
  data,
}: {
  data: ICreateGuestBookingRequest;
}) => {
  return await superFetch<any>('carwash/carwash/guest-booking/create/', {
    method: 'POST',
    body: data,
  });
};



// export const fetchCarwashInfo = async () => {
//   const data = await superFetch<IGetSingleCarwashInfoResponse>('carwash/carwash/guest-bookings', {
//     method: "GET",
//   });

//   return data;
// };



export const fetchCarwashInfo = async () => {
  const data = await superFetch<{ services: IService[] }>('carwash/carwash/services/', {
    method: 'GET',
  });

  return data;
};

// api.ts


export const fetchCarwashServices = async () => {
  const data = await superFetch<IService[] >('carwash/carwash/services/', {
    method: 'GET',
  });

  return data;
};


export const fetchAvailableTimeslots = async () => {
  return await superFetch<ItimeSlot[]>('carwash/time-slots/', {
    method: 'GET'
  });
};


export const registerProfileApi = async ({ data }: { data: FormData }) => {
  const result = await superFetch<any>('carwash/carwash/owner/profile/create/', {
    method: 'POST',
    body: data,
  });

  return result;
};

export const getAllBookingsGuest = async () => {
  const data = await superFetch<TGetAllBookingsResponseGuest, unknown>(`carwash/carwash/guest-bookings/`, {
    method: 'GET',
  })
  return data;
}



export const getWalletInfo = async () => {
  const data = await superFetch<IWallet, unknown>(`wallet/wallet/`, {
    method: 'GET',
  });
  return data;
}


export const getreferralcode = async () => {
  const data = await superFetch<referral_code,unknown>('wallet/wallet/referral-code/',{
    method: 'GET',
  });
  return data;
}