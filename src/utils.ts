import { ACCESS_TOKEN, ROLE } from "./constants";
import cookies from "js-cookie";
import type { ItimeSlot, TBookingStatus, TRole } from "./types";
import { utils, writeFile } from "xlsx";
import { parseISO, format, isToday, isYesterday } from 'date-fns-jalali';
import { getProfileStatus } from "./api";
import { router } from "./routes";


export const isNumber = (value: string | null | undefined) => {
  const parsedValue = parseInt(value ?? "");
  return !isNaN(parsedValue) && isFinite(parsedValue);
}

export const isCustomer = () => {
  const role = cookies.get(ROLE) as TRole | undefined;
  return role === 'customer';
}

export const isCarwash = () => {
  const role = cookies.get(ROLE) as TRole | undefined;
  return role === 'carwash';
}

export const isLogin = () => {
  const accessToken = cookies.get(ACCESS_TOKEN);
  if (!accessToken || accessToken.length === 0) return false;
  return true;
}

export const setSearchParam = (key: keyof SearchParams, value: string) => {
  const url = new URL(window.location.href);
  url.searchParams.set(key, value);
  window.history.replaceState({}, '', url.toString());
}

type SearchParams = {
  name?: string;
  price_sort?: string;
  date?: string;
};

export const getSearchParam = (key: keyof SearchParams) => {
  const url = new URL(window.location.href);
  const params: SearchParams = {};

  for (const [k, v] of url.searchParams.entries()) {
    if (k === key) {
      params[key] = v;
    }
  }

  return params[key];
}

export const getISO8601Date = (date: number): string => {
  return new Date(date).toISOString()
}

export function getNextGregorianDateForPersianWeekday(index: number): string {
  const persianToJSWeekday = {
    1: 6, // Saturday
    2: 0, // Sunday
    3: 1, // Monday
    4: 2, // Tuesday
    5: 3, // Wednesday
    6: 4, // Thursday
    7: 5, // Friday
  };

  const targetWeekday = persianToJSWeekday[index as keyof typeof persianToJSWeekday];
  if (targetWeekday === undefined) throw new Error("Invalid Persian weekday index");

  const today = new Date();
  const currentWeekday = today.getDay(); // JS: 0=Sun .. 6=Sat
  let daysUntil = (targetWeekday - currentWeekday + 7) % 7;
  if (daysUntil === 0) daysUntil = 7; // skip today

  const targetDate = new Date(today);
  targetDate.setDate(today.getDate() + daysUntil);
  return targetDate.toISOString().split("T")[0]; // YYYY-MM-DD
}

export const createExcelFromTable = (table: HTMLElement | null) => {
  const wb = utils.table_to_book(table);
  writeFile(wb, "reservations.xlsx");
}

interface GroupedDay {
  day: string; // YYYY-MM-DD format
  dayName: string;
  times: {
    id: number;
    start_time: string; // HH:mm format
    end_time: string;   // HH:mm format
    is_reserved: boolean;
  }[];
}
export const groupTimeslotsByDay = (timeslots: ItimeSlot[]) => {
  const groupedTimeslots: { [key: string]: GroupedDay } = {};

  timeslots.forEach(slot => {
    const startDate = parseISO(slot.start_time);
    const endDate = parseISO(slot.end_time);

    const dayKey = format(startDate, 'yyyy-MM-dd');
    const dayName = format(startDate, 'EEEE');

    if (!groupedTimeslots[dayKey]) {
      groupedTimeslots[dayKey] = {
        day: dayKey,
        times: [],
        dayName: dayName,
      };
    }

    const formattedStartTime = format(startDate, 'HH:mm');
    const formattedEndTime = format(endDate, 'HH:mm');

    groupedTimeslots[dayKey].times.push({
      id: slot.id,
      start_time: formattedStartTime,
      end_time: formattedEndTime,
      is_reserved: slot.is_reserved
    });
  });

  // Convert the object to an array of its values
  return Object.values(groupedTimeslots);
}

export const relativeDayAndTime = (isoFormatDate: string) => {
  const date = parseISO(isoFormatDate);
  if (isNaN(date.getTime())) {
    return "";
  }
  const timeFormat = "HH:mm";
  if (isToday(date)) {
    return `امروز - ${format(date, timeFormat)}`;
  } else if (isYesterday(date)) {
    return `دیروز - ${format(date, timeFormat)}`;
  } else {
    const fullDateFormat = "yyyy/MM/dd";
    return `${format(date, fullDateFormat)} - ${format(date, timeFormat)}`;
  }
}

export const getBookingStatus = (status: TBookingStatus) => {
  if (status === 'cancelled') return "لفو شده";
  else if (status === 'done') return "انجام شده";
  else if (status === 'reserved') return 'رزرو شده'
  return ''
}

export const setCustomerStatus = async (currentPath: string) => {
  const pathsIgnoreAccepted = ['/user/select-carwash', '/user/select-carwash/:id', '/user/payment'];
  const pathsIgnoreRejected = ['/user/add-car'];
  const data = await getProfileStatus();
  if (data.isOk && data.data !== undefined && !('non_field_errors' in data.data)) {
    if (data.data.role === 'carwash') {
      router.navigate("/carwash/login");
    } else if (data.data.role === 'customer') {
      if (data.data.step === 'completed') {
        if (pathsIgnoreAccepted.includes(currentPath)) return;
        router.navigate("/user/select-carwash");
      } else {
        if (pathsIgnoreRejected.includes(currentPath)) return;
        router.navigate("/user/add-car");
      }
    }
  }
  return;
}
export const getPaymentMethodDisplay = (method?: string): string => {
  switch (method) {
    case "wallet":
      return "استفاده از اعتبار";
    case "in_place":
      return "پرداخت حضوری";
    default:
      return "نامشخص"
      ;
  }
};

export const setCarwashStatus = async (currentPath: string) => {
  const pathsIgnoreAccepted = ['/carwash/dashboard', '/carwash/addCustomer'];
  const pathsIgnoreRejected = ['/carwash/dashboard'];

  const data = await getProfileStatus();

  // اگر همه‌چی اوکی بود و مشکلی نبود
  if (data.isOk && data.data !== undefined && !('non_field_errors' in data.data)) {
    const urlParams = new URLSearchParams(window.location.search);
    const isEditMode = urlParams.get("edit") === "true"; // query string مثل ?edit=true

    if (data.data.role === 'carwash') {
      if (data.data.step === 'completed') {
        // ✅ اگه کاربر تو حالت ویرایشه، دیگه ریدایرکت نکن
        if (isEditMode) return;

        // اگه مسیر الان تو لیست ignorableهاست، رد شو
        if (pathsIgnoreAccepted.includes(currentPath)) return;

        // وگرنه بندازش داخل داشبورد
        router.navigate("/carwash/dashboard");
      } else {
        if (pathsIgnoreRejected.includes(currentPath)) return;
// new
        if (data.data.step === 'waiting_for_profile_data') {
          if (currentPath === '/carwash/register') return;
          router.navigate('/carwash/register');
        } else if (data.data.step === 'waiting_for_register_profile') {
          if (currentPath === '/carwash/registerProfile') return;
          router.navigate("/carwash/registerProfile");
        }  else if (data.data.step === 'waiting_for_timeslots') {
          if (currentPath === '/carwash/set-working-hours') return;
          router.navigate("/carwash/set-working-hours");
        } else if (data.data.step === 'waiting_for_services') {
          if (currentPath === '/carwash/set-services') return;
          router.navigate("/carwash/set-services");
        }
      }
    } else if (data.data.role === 'customer') {
      router.navigate("/user/login");
    }
  }
  return;

}